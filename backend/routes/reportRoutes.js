const express = require('express');
const router = express.Router();
const supabase = require('../utils/supabase');

// ─────────────────────────────────────────────────────────
// POST /api/reports - Submit customer report (No auth required)
// ─────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { shopId, customerName, customerEmail, reportReason, reportDetails } = req.body;

    // Validation
    if (!shopId || !reportReason || !reportDetails) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Verify shop exists
    const { data: shop, error: shopError } = await supabase
      .from('profiles')
      .select('id, shop_name')
      .eq('id', shopId)
      .single();

    if (shopError || !shop) {
      return res.status(404).json({
        success: false,
        message: 'Shop not found'
      });
    }

    // Create report
    const { data: report, error } = await supabase
      .from('customer_reports')
      .insert({
        shop_id: shopId,
        customer_name: customerName || 'Anonymous',
        customer_email: customerEmail,
        report_reason: reportReason,
        report_details: reportDetails,
        status: 'pending'
      })
      .select()
      .single();

    if (error) throw error;

    // Log activity
    await supabase
      .from('shopkeeper_activity_log')
      .insert({
        shop_id: shopId,
        action_type: 'report_received',
        action_details: {
          report_id: report.id,
          reason: reportReason
        }
      });

    res.status(201).json({
      success: true,
      message: 'Report submitted successfully. We will investigate and take appropriate action.',
      reportId: report.id
    });

  } catch (error) {
    console.error('Submit report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit report'
    });
  }
});

module.exports = router;
