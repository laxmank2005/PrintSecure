-- Add ban/suspension system to profiles table
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS account_status TEXT DEFAULT 'active' CHECK (account_status IN ('active', 'suspended', 'banned', 'under_review')),
ADD COLUMN IF NOT EXISTS ban_reason TEXT,
ADD COLUMN IF NOT EXISTS banned_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS banned_by UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS suspension_ends_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS warning_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_warning_at TIMESTAMPTZ;

-- Add GST verification fields
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS gst_number TEXT,
ADD COLUMN IF NOT EXISTS gst_certificate_url TEXT,
ADD COLUMN IF NOT EXISTS shop_address TEXT,
ADD COLUMN IF NOT EXISTS phone_number TEXT;

-- Create customer reports table
CREATE TABLE IF NOT EXISTS customer_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    customer_name TEXT,
    customer_email TEXT,
    report_reason TEXT NOT NULL CHECK (report_reason IN ('inappropriate_behavior', 'document_theft', 'poor_service', 'fraud', 'other')),
    report_details TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'investigating', 'resolved', 'dismissed')),
    resolved_by UUID REFERENCES auth.users(id),
    resolved_at TIMESTAMPTZ,
    resolution_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create shopkeeper activity log table
CREATE TABLE IF NOT EXISTS shopkeeper_activity_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    action_type TEXT NOT NULL CHECK (action_type IN ('login', 'document_viewed', 'document_printed', 'profile_updated', 'warning_issued', 'suspended', 'banned', 'unbanned')),
    action_details JSONB,
    ip_address TEXT,
    user_agent TEXT,
    performed_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_account_status ON profiles(account_status);
CREATE INDEX IF NOT EXISTS idx_customer_reports_shop_id ON customer_reports(shop_id);
CREATE INDEX IF NOT EXISTS idx_customer_reports_status ON customer_reports(status);
CREATE INDEX IF NOT EXISTS idx_activity_log_shop_id ON shopkeeper_activity_log(shop_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_created_at ON shopkeeper_activity_log(created_at DESC);

-- Add RLS policies for customer_reports
ALTER TABLE customer_reports ENABLE ROW LEVEL SECURITY;

-- Allow anyone to create reports (customers don't need accounts)
CREATE POLICY "Anyone can create reports" ON customer_reports
    FOR INSERT WITH CHECK (true);

-- Only admins can view reports
CREATE POLICY "Admins can view all reports" ON customer_reports
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- Only admins can update reports
CREATE POLICY "Admins can update reports" ON customer_reports
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- Add RLS policies for activity log
ALTER TABLE shopkeeper_activity_log ENABLE ROW LEVEL SECURITY;

-- Shopkeepers can view their own activity
CREATE POLICY "Shopkeepers can view own activity" ON shopkeeper_activity_log
    FOR SELECT USING (shop_id = auth.uid());

-- Admins can view all activity
CREATE POLICY "Admins can view all activity" ON shopkeeper_activity_log
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- System can insert activity logs
CREATE POLICY "System can insert activity logs" ON shopkeeper_activity_log
    FOR INSERT WITH CHECK (true);

COMMENT ON COLUMN profiles.account_status IS 'Account status: active, suspended, banned, under_review';
COMMENT ON COLUMN profiles.ban_reason IS 'Reason for ban or suspension';
COMMENT ON COLUMN profiles.warning_count IS 'Number of warnings issued (3 warnings = ban)';
COMMENT ON TABLE customer_reports IS 'Customer complaints and reports about shopkeepers';
COMMENT ON TABLE shopkeeper_activity_log IS 'Audit log of all shopkeeper actions';
