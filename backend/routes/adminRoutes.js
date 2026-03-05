const express = require('express');
const router = express.Router();
const supabase = require('../utils/supabase');
const authMiddleware = require('../middleware/authMiddleware');

// Admin-only middleware
async function adminMiddleware(req, res, next) {
  try {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', req.user.id)
      .single();

    if (!profile || profile.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to verify admin status'
    });
  }
}

// ─────────────────────────────────────────────────────────
// GET /api/admin/reports - Get all customer reports
// ─────────────────────────────────────────────────────────
router.get('/reports', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { status } = req.query;

    let query = supabase
      .from('customer_reports')
      .select(`
        *,
        shop:profiles!shop_id(id, shop_name, email, account_status)
      `)
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data: reports, error } = await query;

    if (error) throw error;

    res.json({
      success: true,
      reports
    });

  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reports'
    });
  }
});

// ─────────────────────────────────────────────────────────
// PATCH /api/admin/reports/:id - Update report status
// ─────────────────────────────────────────────────────────
router.patch('/reports/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, resolutionNotes } = req.body;

    const { data: report, error } = await supabase
      .from('customer_reports')
      .update({
        status,
        resolution_notes: resolutionNotes,
        resolved_by: req.user.id,
        resolved_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      success: true,
      report
    });

  } catch (error) {
    console.error('Update report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update report'
    });
  }
});

// ─────────────────────────────────────────────────────────
// POST /api/admin/shopkeepers/:id/warn - Issue warning
// ─────────────────────────────────────────────────────────
router.post('/shopkeepers/:id/warn', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    // Get current warning count
    const { data: profile } = await supabase
      .from('profiles')
      .select('warning_count, shop_name')
      .eq('id', id)
      .single();

    const newWarningCount = (profile.warning_count || 0) + 1;
    let newStatus = 'active';

    // Auto-ban after 3 warnings
    if (newWarningCount >= 3) {
      newStatus = 'banned';
    }

    // Update profile
    const { error } = await supabase
      .from('profiles')
      .update({
        warning_count: newWarningCount,
        last_warning_at: new Date().toISOString(),
        account_status: newStatus,
        ...(newStatus === 'banned' && {
          ban_reason: `Banned after 3 warnings. Last warning: ${reason}`,
          banned_at: new Date().toISOString(),
          banned_by: req.user.id
        })
      })
      .eq('id', id);

    if (error) throw error;

    // Log activity
    await supabase
      .from('shopkeeper_activity_log')
      .insert({
        shop_id: id,
        action_type: newStatus === 'banned' ? 'banned' : 'warning_issued',
        action_details: {
          reason,
          warning_count: newWarningCount,
          auto_banned: newStatus === 'banned'
        },
        performed_by: req.user.id
      });

    res.json({
      success: true,
      message: newStatus === 'banned' 
        ? `Shopkeeper banned after ${newWarningCount} warnings`
        : `Warning ${newWarningCount}/3 issued`,
      warningCount: newWarningCount,
      banned: newStatus === 'banned'
    });

  } catch (error) {
    console.error('Warn shopkeeper error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to issue warning'
    });
  }
});

// ─────────────────────────────────────────────────────────
// POST /api/admin/shopkeepers/:id/suspend - Suspend account
// ─────────────────────────────────────────────────────────
router.post('/shopkeepers/:id/suspend', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { reason, days } = req.body;

    const suspensionEnds = new Date();
    suspensionEnds.setDate(suspensionEnds.getDate() + (days || 7));

    const { error } = await supabase
      .from('profiles')
      .update({
        account_status: 'suspended',
        ban_reason: reason,
        banned_at: new Date().toISOString(),
        banned_by: req.user.id,
        suspension_ends_at: suspensionEnds.toISOString()
      })
      .eq('id', id);

    if (error) throw error;

    // Log activity
    await supabase
      .from('shopkeeper_activity_log')
      .insert({
        shop_id: id,
        action_type: 'suspended',
        action_details: {
          reason,
          days,
          suspension_ends_at: suspensionEnds.toISOString()
        },
        performed_by: req.user.id
      });

    res.json({
      success: true,
      message: `Account suspended for ${days} days`,
      suspensionEndsAt: suspensionEnds
    });

  } catch (error) {
    console.error('Suspend shopkeeper error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to suspend account'
    });
  }
});

// ─────────────────────────────────────────────────────────
// POST /api/admin/shopkeepers/:id/ban - Permanently ban
// ─────────────────────────────────────────────────────────
router.post('/shopkeepers/:id/ban', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const { error } = await supabase
      .from('profiles')
      .update({
        account_status: 'banned',
        ban_reason: reason,
        banned_at: new Date().toISOString(),
        banned_by: req.user.id,
        suspension_ends_at: null
      })
      .eq('id', id);

    if (error) throw error;

    // Delete all pending documents
    await supabase
      .from('documents')
      .delete()
      .eq('shop_id', id)
      .eq('status', 'pending');

    // Log activity
    await supabase
      .from('shopkeeper_activity_log')
      .insert({
        shop_id: id,
        action_type: 'banned',
        action_details: { reason },
        performed_by: req.user.id
      });

    res.json({
      success: true,
      message: 'Account permanently banned'
    });

  } catch (error) {
    console.error('Ban shopkeeper error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to ban account'
    });
  }
});

// ─────────────────────────────────────────────────────────
// POST /api/admin/shopkeepers/:id/unban - Restore account
// ─────────────────────────────────────────────────────────
router.post('/shopkeepers/:id/unban', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('profiles')
      .update({
        account_status: 'active',
        ban_reason: null,
        banned_at: null,
        banned_by: null,
        suspension_ends_at: null
      })
      .eq('id', id);

    if (error) throw error;

    // Log activity
    await supabase
      .from('shopkeeper_activity_log')
      .insert({
        shop_id: id,
        action_type: 'unbanned',
        performed_by: req.user.id
      });

    res.json({
      success: true,
      message: 'Account restored successfully'
    });

  } catch (error) {
    console.error('Unban shopkeeper error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to restore account'
    });
  }
});

// ─────────────────────────────────────────────────────────
// GET /api/admin/shopkeepers/:id/activity - Get activity log
// ─────────────────────────────────────────────────────────
router.get('/shopkeepers/:id/activity', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const { data: activity, error } = await supabase
      .from('shopkeeper_activity_log')
      .select('*')
      .eq('shop_id', id)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) throw error;

    res.json({
      success: true,
      activity
    });

  } catch (error) {
    console.error('Get activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch activity log'
    });
  }
});

module.exports = router;
