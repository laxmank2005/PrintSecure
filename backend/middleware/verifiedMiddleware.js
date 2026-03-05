const supabase = require('../utils/supabase');

async function verifiedMiddleware(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Fetch profile using service key (bypasses RLS)
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('is_verified, shop_name, business_license, account_status, ban_reason, suspension_ends_at')
      .eq('id', req.user.id)
      .single();

    if (error) {
      throw error;
    }

    if (!profile) {
      return res.status(403).json({
        success: false,
        message: 'Profile not found'
      });
    }

    // Check if account is banned
    if (profile.account_status === 'banned') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been permanently banned.',
        reason: profile.ban_reason || 'Violation of terms of service',
        banned: true
      });
    }

    // Check if account is suspended
    if (profile.account_status === 'suspended') {
      const now = new Date();
      const suspensionEnds = profile.suspension_ends_at ? new Date(profile.suspension_ends_at) : null;
      
      // Check if suspension has expired
      if (suspensionEnds && now > suspensionEnds) {
        // Auto-restore account
        await supabase
          .from('profiles')
          .update({ 
            account_status: 'active',
            suspension_ends_at: null 
          })
          .eq('id', req.user.id);
        
        profile.account_status = 'active';
      } else {
        return res.status(403).json({
          success: false,
          message: 'Your account is temporarily suspended.',
          reason: profile.ban_reason || 'Under review',
          suspended: true,
          suspension_ends_at: profile.suspension_ends_at
        });
      }
    }

    // Check if account is under review
    if (profile.account_status === 'under_review') {
      return res.status(403).json({
        success: false,
        message: 'Your account is under review. Please contact support.',
        under_review: true
      });
    }

    // Check if profile is complete
    if (!profile.shop_name || !profile.business_license) {
      return res.status(403).json({
        success: false,
        message: 'Please complete your profile first'
      });
    }

    // Check if verified
    if (!profile.is_verified) {
      return res.status(403).json({
        success: false,
        message: 'Shop not verified. Please wait for admin approval.'
      });
    }

    req.profile = profile;
    next();
  } catch (error) {
    console.error('Verified middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify shop status'
    });
  }
}

module.exports = verifiedMiddleware;
