const express = require('express');
const router = express.Router();
const supabase = require('../utils/supabase');

// GET /api/shops/:shopId - Public: get shop details for upload page
router.get('/:shopId', async (req, res) => {
  try {
    const { shopId } = req.params;

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(shopId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid shop ID format'
      });
    }

    const { data: shop, error } = await supabase
      .from('profiles')
      .select('id, shop_name, avatar_url, is_verified, account_status')
      .eq('id', shopId)
      .single();

    if (error || !shop) {
      console.log('Shop not found:', shopId, error);
      return res.status(404).json({
        success: false,
        message: 'Shop not found. Please check the QR code or contact the shop owner.'
      });
    }

    if (shop.account_status === 'banned' || shop.account_status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'This shop is currently unavailable.'
      });
    }

    if (!shop.is_verified) {
      return res.status(403).json({
        success: false,
        message: 'This shop is pending verification. Please try again later or contact the shop owner.'
      });
    }

    res.json({
      success: true,
      shop: {
        id: shop.id,
        shopName: shop.shop_name,
        avatarUrl: shop.avatar_url,
        isVerified: shop.is_verified
      }
    });

  } catch (error) {
    console.error('Get shop error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch shop details. Please try again.',
      error: error.message
    });
  }
});

module.exports = router;
