import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import toast from 'react-hot-toast';
import { Store, FileText, Clock, CheckCircle, Printer, LogOut, Upload, X } from 'lucide-react';

export default function CompleteProfile() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [formData, setFormData] = useState({
        shopName: '',
        businessLicense: '',
        gstNumber: '',
        shopAddress: '',
        phoneNumber: ''
    });
    const [gstFile, setGstFile] = useState(null);
    const [gstFileUrl, setGstFileUrl] = useState(null);

    useEffect(() => {
        loadProfile();
    }, []);

    async function loadProfile() {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) { navigate('/auth'); return; }
            setUser(session.user);

            const { data: p } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .single();

            setProfile(p);
            if (p?.shop_name) {
                setFormData({ 
                    shopName: p.shop_name, 
                    businessLicense: p.business_license || '',
                    gstNumber: p.gst_number || '',
                    shopAddress: p.shop_address || '',
                    phoneNumber: p.phone_number || ''
                });
                setGstFileUrl(p.gst_certificate_url || null);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }

    async function handleFileUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        // Allowed file types
        const allowedTypes = [
            'application/pdf',
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/webp'
        ];

        // Validate file type
        if (!allowedTypes.includes(file.type)) {
            toast.error('Please upload PDF, JPG, PNG, or WEBP file');
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('File size must be less than 5MB');
            return;
        }

        setGstFile(file);
        toast.success('GST certificate selected');
    }

    function removeFile() {
        setGstFile(null);
        setGstFileUrl(null);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (!formData.shopName.trim()) return toast.error('Please enter your shop name');
        if (!formData.gstNumber.trim()) return toast.error('Please enter your GST number');
        if (!formData.shopAddress.trim()) return toast.error('Please enter your shop address');
        if (!formData.phoneNumber.trim()) return toast.error('Please enter your phone number');
        if (!gstFile && !gstFileUrl) return toast.error('Please upload your GST certificate');

        setSaving(true);
        setUploading(true);
        
        try {
            let certificateUrl = gstFileUrl;

            // Upload GST certificate if new file selected
            if (gstFile) {
                // Get file extension
                const fileExt = gstFile.name.split('.').pop().toLowerCase();
                const fileName = `${user.id}/gst-certificate-${Date.now()}.${fileExt}`;
                
                const { data: uploadData, error: uploadError } = await supabase.storage
                    .from('gst-certificates')
                    .upload(fileName, gstFile, {
                        contentType: gstFile.type
                    });

                if (uploadError) throw uploadError;

                const { data: { publicUrl } } = supabase.storage
                    .from('gst-certificates')
                    .getPublicUrl(fileName);

                certificateUrl = publicUrl;
            }

            // Update profile
            const { error } = await supabase
                .from('profiles')
                .update({
                    shop_name: formData.shopName.trim(),
                    business_license: formData.businessLicense.trim(),
                    gst_number: formData.gstNumber.trim(),
                    shop_address: formData.shopAddress.trim(),
                    phone_number: formData.phoneNumber.trim(),
                    gst_certificate_url: certificateUrl
                })
                .eq('id', user.id);

            if (error) throw error;

            toast.success('Profile saved! Waiting for admin approval.');
            await loadProfile();
        } catch (error) {
            console.error('Submit error:', error);
            toast.error(error.message || 'Failed to save profile');
        } finally {
            setSaving(false);
            setUploading(false);
        }
    }

    async function handleLogout() {
        await supabase.auth.signOut();
        navigate('/auth');
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="spinner" />
            </div>
        );
    }

    // Profile exists but not verified → show pending screen
    if (profile?.shop_name && profile?.gst_number && !profile?.is_verified) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center p-4">
                <div className="glass-card max-w-md w-full text-center">
                    <div className="w-20 h-20 bg-yellow-500/10 border border-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Clock className="w-10 h-10 text-yellow-400" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 mb-3">Verification Pending</h1>
                    <p className="text-slate-600 mb-6">
                        Your shop <strong className="text-slate-900">{profile.shop_name}</strong> is under review.
                        Our admin team will verify your GST certificate and approve within 24-48 hours.
                    </p>
                    <div className="bg-slate-50/50 rounded-xl p-4 mb-6 text-left space-y-3">
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Shop Name</span>
                            <span className="text-slate-900 font-medium">{profile.shop_name}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-600">GST Number</span>
                            <span className="text-slate-900 font-medium font-mono text-xs">{profile.gst_number}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Phone</span>
                            <span className="text-slate-900 font-medium">{profile.phone_number}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Status</span>
                            <span className="badge-pending">Pending Review</span>
                        </div>
                    </div>
                    <div className="bg-blue-600/10 border border-cyan-500/20 rounded-lg p-3 mb-4 text-left">
                        <p className="text-blue-600 text-xs">
                            <strong>What happens next?</strong><br/>
                            Admin will verify your GST certificate on the official GST portal and approve your account.
                        </p>
                    </div>
                    <button onClick={handleLogout} className="btn-secondary w-full flex items-center justify-center gap-2">
                        <LogOut className="w-4 h-4" />
                        Sign Out &amp; Come Back Later
                    </button>
                </div>
            </div>
        );
    }

    // Show profile form
    return (
        <div className="min-h-screen bg-white flex items-center justify-center p-4">
            <div className="glass-card max-w-md w-full">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-xl flex items-center justify-center">
                        <Printer className="w-5 h-5 text-slate-900" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Complete Your Profile</h1>
                        <p className="text-slate-600 text-sm">One-time setup to get started</p>
                    </div>
                </div>

                <div className="bg-blue-600/10 border border-cyan-500/20 rounded-xl p-4 mb-6">
                    <p className="text-blue-600 text-sm">
                        👋 Welcome, <strong>{user?.user_metadata?.full_name || user?.email}</strong>!
                        Please complete your shop profile. An admin will verify and approve your account.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            <Store className="inline w-4 h-4 mr-1" /> Shop Name *
                        </label>
                        <input
                            type="text"
                            value={formData.shopName}
                            onChange={e => setFormData({ ...formData, shopName: e.target.value })}
                            placeholder="e.g. Quick Print Shop"
                            required
                            className="input-field"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            <FileText className="inline w-4 h-4 mr-1" /> GST Number *
                        </label>
                        <input
                            type="text"
                            value={formData.gstNumber}
                            onChange={e => setFormData({ ...formData, gstNumber: e.target.value.toUpperCase() })}
                            placeholder="e.g. 27AAPFU0939F1ZV"
                            required
                            maxLength={15}
                            className="input-field font-mono"
                        />
                        <p className="text-slate-500 text-xs mt-2">Enter your 15-digit GST identification number</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            <Upload className="inline w-4 h-4 mr-1" /> GST Certificate *
                        </label>
                        <p className="text-slate-600 text-xs mb-3">
                            Upload your GST registration certificate or GST certificate image
                        </p>
                        
                        {!gstFile && !gstFileUrl ? (
                            <label className="block">
                                <input
                                    type="file"
                                    accept="application/pdf,image/jpeg,image/jpg,image/png,image/webp"
                                    onChange={handleFileUpload}
                                    className="hidden"
                                />
                                <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center cursor-pointer hover:border-cyan-500 hover:bg-slate-50/30 transition-all">
                                    <Upload className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                                    <p className="text-slate-700 text-sm font-medium">Click to upload GST certificate</p>
                                    <p className="text-slate-500 text-xs mt-1">PDF, JPG, PNG, or WEBP • Max 5MB</p>
                                    <div className="flex items-center justify-center gap-2 mt-3">
                                        <span className="text-xs bg-slate-50/50 px-2 py-1 rounded">📄 PDF</span>
                                        <span className="text-xs bg-slate-50/50 px-2 py-1 rounded">🖼️ JPG</span>
                                        <span className="text-xs bg-slate-50/50 px-2 py-1 rounded">🖼️ PNG</span>
                                        <span className="text-xs bg-slate-50/50 px-2 py-1 rounded">🖼️ WEBP</span>
                                    </div>
                                </div>
                            </label>
                        ) : (
                            <div className="bg-slate-50/50 border border-slate-300 rounded-xl p-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    {gstFile?.type?.startsWith('image/') ? (
                                        <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center">
                                            <span className="text-2xl">🖼️</span>
                                        </div>
                                    ) : (
                                        <FileText className="w-5 h-5 text-blue-600" />
                                    )}
                                    <div>
                                        <p className="text-slate-900 text-sm font-medium">
                                            {gstFile ? gstFile.name : 'GST Certificate Uploaded'}
                                        </p>
                                        <p className="text-slate-600 text-xs">
                                            {gstFile ? `${(gstFile.size / 1024).toFixed(1)} KB` : 'Previously uploaded'}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={removeFile}
                                    className="text-red-400 hover:text-red-300 transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Shop Address *
                        </label>
                        <textarea
                            value={formData.shopAddress}
                            onChange={e => setFormData({ ...formData, shopAddress: e.target.value })}
                            placeholder="Enter complete shop address with pincode"
                            required
                            rows={3}
                            className="input-field resize-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Phone Number *
                        </label>
                        <input
                            type="tel"
                            value={formData.phoneNumber}
                            onChange={e => setFormData({ ...formData, phoneNumber: e.target.value })}
                            placeholder="e.g. 9876543210"
                            required
                            pattern="[0-9]{10}"
                            maxLength={10}
                            className="input-field"
                        />
                        <p className="text-slate-500 text-xs mt-2">10-digit mobile number for verification</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Business License Number (Optional)
                        </label>
                        <input
                            type="text"
                            value={formData.businessLicense}
                            onChange={e => setFormData({ ...formData, businessLicense: e.target.value })}
                            placeholder="e.g. Trade license or Shop Act number"
                            className="input-field"
                        />
                    </div>

                    <button type="submit" disabled={saving || uploading} className="btn-primary w-full">
                        {uploading ? 'Uploading...' : saving ? 'Saving...' : 'Submit for Approval'}
                    </button>
                </form>

                <div className="mt-6 pt-6 border-t border-slate-200">
                    <div className="flex items-start gap-3 text-sm text-slate-600">
                        <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                        <span>After admin approval, you'll get a permanent QR code and access to the print queue dashboard.</span>
                    </div>
                </div>

                <button onClick={handleLogout} className="w-full mt-4 text-slate-500 hover:text-slate-700 text-sm flex items-center justify-center gap-2 py-2 transition-colors">
                    <LogOut className="w-4 h-4" />
                    Sign out
                </button>
            </div>
        </div>
    );
}
