const express = require('express');
const router = express.Router();
const multer = require('multer');
const supabase = require('../utils/supabase');
const authMiddleware = require('../middleware/authMiddleware');
const verifiedMiddleware = require('../middleware/verifiedMiddleware');

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB per file
    files: 25                    // Max 25 files
  },
});

// ─────────────────────────────────────────────────────────
// GET /api/documents/stats - Public: platform-wide stats
// Note: This MUST be above /:id routes to avoid conflict
// ─────────────────────────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const { data: stats, error } = await supabase
      .from('stats')
      .select('*')
      .single();

    if (error) throw error;

    res.json({
      success: true,
      stats: {
        totalFilesProtected: stats.total_files_protected,
        totalBytesProtected: stats.total_bytes_protected,
        lastUpdated: stats.last_updated
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
      error: error.message
    });
  }
});

// ─────────────────────────────────────────────────────────
// POST /api/documents/upload - Public: customer upload
// ─────────────────────────────────────────────────────────
router.post('/upload', upload.array('files', 10), async (req, res) => {
  try {
    const { customerName, shopId, sessionId, settings, notes } = req.body;
    const files = req.files;

    // Validation
    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }

    if (!shopId || !sessionId || !customerName) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: shopId, sessionId, customerName'
      });
    }

    // Parse settings and notes (sent as JSON strings)
    let parsedSettings = [];
    let parsedNotes = [];

    try {
      parsedSettings = settings ? JSON.parse(settings) : [];
      parsedNotes = notes ? JSON.parse(notes) : [];
    } catch (e) {
      // If parsing fails, use defaults
    }

    const uploadedDocuments = [];

    // Upload each file
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const timestamp = Date.now();
      const safeFileName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
      const fileName = `${timestamp}-${safeFileName}`;
      const filePath = `${shopId}/${fileName}`;

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, file.buffer, {
          contentType: file.mimetype,
          upsert: false
        });

      if (uploadError) {
        console.error('Storage upload error:', uploadError);
        throw new Error(`Failed to upload file: ${file.originalname}`);
      }

      // Insert document metadata
      const { data: document, error: dbError } = await supabase
        .from('documents')
        .insert({
          shop_id: shopId,
          session_id: sessionId,
          customer_name: customerName,
          original_file_name: file.originalname,
          file_url: filePath,
          file_size: file.size,
          status: 'pending',
          print_settings: parsedSettings[i] || {
            copies: 1,
            isColor: false,
            isDoubleSided: false
          },
          instruction_note: parsedNotes[i] || '',
          has_been_viewed: false
        })
        .select()
        .single();

      if (dbError) {
        console.error('Database insert error:', dbError);
        // Cleanup: remove already uploaded file
        await supabase.storage.from('documents').remove([filePath]);
        throw new Error('Failed to save document metadata');
      }

      uploadedDocuments.push(document);
    }

    res.status(201).json({
      message: 'Files uploaded successfully',
      documents: uploadedDocuments
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to upload files',
      error: error.message
    });
  }
});

// ─────────────────────────────────────────────────────────
// GET /api/documents - Auth + Verified: list shop docs
// ─────────────────────────────────────────────────────────
router.get('/', authMiddleware, verifiedMiddleware, async (req, res) => {
  try {
    const shopId = req.user.id;
    const { status } = req.query;

    let query = supabase
      .from('documents')
      .select('*')
      .eq('shop_id', shopId)
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data: documents, error } = await query;

    if (error) throw error;

    // Convert snake_case to camelCase for frontend compatibility
    const formattedDocs = documents.map(doc => ({
      _id: doc.id,
      shopId: doc.shop_id,
      sessionId: doc.session_id,
      customerName: doc.customer_name,
      originalFileName: doc.original_file_name,
      fileUrl: doc.file_url,
      fileSize: doc.file_size,
      status: doc.status,
      printSettings: doc.print_settings,
      instructionNote: doc.instruction_note,
      hasBeenViewed: doc.has_been_viewed,
      createdAt: doc.created_at
    }));

    res.json({
      success: true,
      count: formattedDocs.length,
      documents: formattedDocs
    });

  } catch (error) {
    console.error('Fetch documents error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch documents',
      error: error.message
    });
  }
});

// ─────────────────────────────────────────────────────────
// GET /api/documents/:id/view - One-time view (Security Lock)
// ─────────────────────────────────────────────────────────
router.get('/:id/view', authMiddleware, verifiedMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const shopId = req.user.id;

    console.log(`[VIEW REQUEST] Document ID: ${id}, Shop ID: ${shopId}`);

    // Fetch document (service key bypasses RLS, but we still verify shop_id)
    const { data: document, error: fetchError } = await supabase
      .from('documents')
      .select('*')
      .eq('id', id)
      .eq('shop_id', shopId)
      .single();

    if (fetchError || !document) {
      console.log(`[VIEW ERROR] Document not found:`, fetchError);
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    console.log(`[VIEW CHECK] Document: ${document.original_file_name}, has_been_viewed: ${document.has_been_viewed}, status: ${document.status}`);

    // Check if already printed
    if (document.status === 'printed') {
      console.log(`[VIEW BLOCKED] Document already printed`);
      return res.status(403).json({
        success: false,
        message: 'This document has already been printed and deleted.'
      });
    }

    // SECURITY LOCK: Check if already viewed
    if (document.has_been_viewed) {
      console.log(`[VIEW BLOCKED] Document already viewed - SECURITY LOCK`);
      return res.status(403).json({
        success: false,
        message: 'SECURITY LOCK: This document has already been viewed and cannot be accessed again.'
      });
    }

    console.log(`[VIEW ALLOWED] Setting has_been_viewed = true`);

    // CRITICAL: Set has_been_viewed = true BEFORE downloading (prevents race conditions)
    const { error: updateError } = await supabase
      .from('documents')
      .update({ has_been_viewed: true })
      .eq('id', id);

    if (updateError) {
      console.log(`[VIEW ERROR] Failed to update has_been_viewed:`, updateError);
      throw updateError;
    }

    console.log(`[VIEW SUCCESS] Downloading file from storage`);

    // Download file from Supabase Storage
    const { data: fileBlob, error: downloadError } = await supabase.storage
      .from('documents')
      .download(document.file_url);

    if (downloadError) {
      console.error('Storage download error:', downloadError);
      return res.status(500).json({
        success: false,
        message: 'Failed to download file from storage',
        error: downloadError.message
      });
    }

    // Determine content type
    const ext = document.original_file_name.split('.').pop().toLowerCase();
    const mimeTypes = {
      pdf: 'application/pdf',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    };
    const contentType = mimeTypes[ext] || 'application/octet-stream';

    // Stream file to client
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `inline; filename="${document.original_file_name}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');

    const buffer = Buffer.from(await fileBlob.arrayBuffer());
    res.send(buffer);

  } catch (error) {
    console.error('View document error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to view document',
      error: error.message
    });
  }
});

// ─────────────────────────────────────────────────────────
// PATCH /api/documents/:id/complete - Mark printed + delete
// ─────────────────────────────────────────────────────────
router.patch('/:id/complete', authMiddleware, verifiedMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const shopId = req.user.id;

    // Fetch document
    const { data: document, error: fetchError } = await supabase
      .from('documents')
      .select('*')
      .eq('id', id)
      .eq('shop_id', shopId)
      .single();

    if (fetchError || !document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Update privacy statistics
    const { data: currentStats, error: statsError } = await supabase
      .from('stats')
      .select('*')
      .single();

    if (!statsError && currentStats) {
      await supabase
        .from('stats')
        .update({
          total_files_protected: currentStats.total_files_protected + 1,
          total_bytes_protected: currentStats.total_bytes_protected + (document.file_size || 0),
          last_updated: new Date().toISOString()
        })
        .eq('id', currentStats.id);
    }

    // Delete file from storage
    const { error: storageError } = await supabase.storage
      .from('documents')
      .remove([document.file_url]);

    if (storageError) {
      console.error('Storage delete error (continuing):', storageError);
    }

    // Delete document record from DB
    const { error: deleteError } = await supabase
      .from('documents')
      .delete()
      .eq('id', id);

    if (deleteError) throw deleteError;

    res.json({
      success: true,
      message: 'Document marked as printed and deleted',
      document: {
        _id: document.id,
        originalFileName: document.original_file_name
      }
    });

  } catch (error) {
    console.error('Complete document error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete document',
      error: error.message
    });
  }
});

module.exports = router;
