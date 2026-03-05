const cron = require('node-cron');
const supabase = require('../utils/supabase');

// Run every 5 minutes
cron.schedule('*/5 * * * *', async () => {
  console.log('🗑️  Running auto-delete job...');

  try {
    // Calculate expiry time (25 minutes ago)
    const expiryTime = new Date(Date.now() - 25 * 60 * 1000).toISOString();

    // Find expired (unprinted) documents older than 25 minutes
    const { data: expiredDocs, error: fetchError } = await supabase
      .from('documents')
      .select('*')
      .lt('created_at', expiryTime)
      .eq('status', 'pending');

    if (fetchError) {
      console.error('Error fetching expired documents:', fetchError);
      return;
    }

    if (!expiredDocs || expiredDocs.length === 0) {
      console.log('✅ No expired documents to delete');
      return;
    }

    console.log(`Found ${expiredDocs.length} expired document(s) to delete`);

    let deletedCount = 0;
    let totalBytes = 0;

    // Delete each document
    for (const doc of expiredDocs) {
      try {
        // Delete from storage first
        const { error: storageError } = await supabase.storage
          .from('documents')
          .remove([doc.file_url]);

        if (storageError) {
          console.error(`Storage delete error for ${doc.id}:`, storageError.message);
          // Continue anyway - record should still be deleted
        }

        // Delete from database
        const { error: dbError } = await supabase
          .from('documents')
          .delete()
          .eq('id', doc.id);

        if (dbError) {
          console.error(`DB delete error for ${doc.id}:`, dbError.message);
          continue;
        }

        deletedCount++;
        totalBytes += doc.file_size || 0;

      } catch (error) {
        console.error(`Error deleting document ${doc.id}:`, error.message);
      }
    }

    // Update privacy statistics
    if (deletedCount > 0) {
      const { data: currentStats, error: statsError } = await supabase
        .from('stats')
        .select('*')
        .single();

      if (!statsError && currentStats) {
        await supabase
          .from('stats')
          .update({
            total_files_protected: currentStats.total_files_protected + deletedCount,
            total_bytes_protected: currentStats.total_bytes_protected + totalBytes,
            last_updated: new Date().toISOString()
          })
          .eq('id', currentStats.id);
      }

      console.log(`✅ Auto-deleted ${deletedCount} expired document(s) (${(totalBytes / 1024 / 1024).toFixed(2)} MB freed)`);
    }

  } catch (error) {
    console.error('❌ Cron job error:', error.message);
  }
});

console.log('📅 Cron job scheduled: Auto-delete expired docs every 5 minutes');
