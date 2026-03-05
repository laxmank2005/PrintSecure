import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import customToast from '../utils/toast';
import { QRCodeSVG } from 'qrcode.react';
import { QrCode, Download, User, Camera, ArrowLeft, Copy, Printer, FileText, LogOut, CheckCircle, Clock } from 'lucide-react';

export default function ShopkeeperProfile() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editName, setEditName] = useState(false);
    const [newName, setNewName] = useState('');
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);
    const qrRef = useRef(null);

    useEffect(() => {
        loadProfile();
    }, []);

    async function loadProfile() {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) { navigate('/auth'); return; }
        setUser(session.user);
        const { data: p } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
        setProfile(p);
        setNewName(p?.shop_name || '');
        setLoading(false);
    }

    const shopUrl = user ? `${window.location.origin}/scan/${user.id}` : '';

    async function handleUpdateName() {
        if (!newName.trim()) return customToast.error('Name cannot be empty');
        setSaving(true);
        try {
            const { error } = await supabase.from('profiles').update({ shop_name: newName.trim() }).eq('id', user.id);
            if (error) throw error;
            setProfile(p => ({ ...p, shop_name: newName.trim() }));
            setEditName(false);
            customToast.success('Name updated');
        } catch (e) { customToast.error('Failed to update name'); }
        finally { setSaving(false); }
    }

    async function handleAvatarUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) return customToast.error('Image must be under 5MB');

        setUploading(true);
        try {
            const path = `${user.id}/avatar.png`;
            // Delete old avatar first
            await supabase.storage.from('avatars').remove([path]);
            // Upload new
            const { error: uploadErr } = await supabase.storage.from('avatars').upload(path, file, { contentType: file.type, upsert: true });
            if (uploadErr) throw uploadErr;

            const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path);
            await supabase.from('profiles').update({ avatar_url: publicUrl + '?t=' + Date.now() }).eq('id', user.id);
            setProfile(p => ({ ...p, avatar_url: publicUrl + '?t=' + Date.now() }));
            customToast.success('Profile photo updated');
        } catch (e) { customToast.error('Failed to upload photo'); }
        finally { setUploading(false); }
    }

    function copyUrl() {
        navigator.clipboard.writeText(shopUrl);
        customToast.success('URL copied');
    }

    function downloadQR() {
        // Create a temporary canvas to render the QR code with branding
        const canvas = document.createElement('canvas');
        const size = 600;
        canvas.width = size;
        canvas.height = size + 160;
        const ctx = canvas.getContext('2d');

        // Background
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Border
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 3;
        ctx.roundRect(10, 10, canvas.width - 20, canvas.height - 20, 20);
        ctx.stroke();

        // Top title
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 32px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(profile?.shop_name || 'My Print Shop', canvas.width / 2, 70);

        // QR code (get SVG, convert to image)
        const svgElement = document.querySelector('#shop-qr-code svg');
        if (svgElement) {
            const svgData = new XMLSerializer().serializeToString(svgElement);
            const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
            const svgUrl = URL.createObjectURL(svgBlob);
            const img = new Image();
            img.onload = () => {
                ctx.drawImage(img, 60, 90, size - 120, size - 120);
                // Bottom tag
                ctx.fillStyle = '#22d3ee';
                ctx.font = 'bold 22px Arial';
                ctx.fillText('Scan to Print Securely', canvas.width / 2, size + 70);
                ctx.fillStyle = '#64748b';
                ctx.font = '16px Arial';
                ctx.fillText('PrintSecure · Privacy-First Printing', canvas.width / 2, size + 110);
                // Download
                const link = document.createElement('a');
                link.download = `${(profile?.shop_name || 'shop').replace(/\s+/g, '-')}-qr.png`;
                link.href = canvas.toDataURL('image/png');
                link.click();
                URL.revokeObjectURL(svgUrl);
            };
            img.src = svgUrl;
        }
    }

    if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="spinner" /></div>;

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Top bar */}
            <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm">
                <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                    <span className="font-medium">Dashboard</span>
                </button>
                <button onClick={() => { supabase.auth.signOut(); navigate('/auth'); }} className="flex items-center gap-2 text-slate-600 hover:text-red-600 transition-colors text-sm">
                    <LogOut className="w-4 h-4" />
                    <span className="font-medium">Sign Out</span>
                </button>
            </div>

            <div className="max-w-4xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Profile Card */}
                <div className="card">
                    <h2 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
                        <User className="w-5 h-5 text-blue-600" />
                        Shop Profile
                    </h2>

                    {/* Avatar */}
                    <div className="flex flex-col items-center mb-6">
                        <div className="relative w-24 h-24 mb-3 group">
                            <div className="w-24 h-24 bg-slate-100 rounded-xl overflow-hidden border-2 border-slate-200">
                                {profile?.avatar_url ? (
                                    <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <User className="w-12 h-12 text-slate-600" />
                                    </div>
                                )}
                            </div>
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploading}
                                className="absolute inset-0 bg-black/60 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <Camera className="w-6 h-6 text-slate-900" />
                            </button>
                            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                        </div>
                        {uploading && <p className="text-blue-600 text-sm">Uploading...</p>}
                        <button onClick={() => fileInputRef.current?.click()} className="text-blue-600 text-sm hover:underline font-medium">
                            {profile?.avatar_url ? 'Change Photo' : 'Upload Photo'}
                        </button>
                    </div>

                    {/* Info rows */}
                    <div className="space-y-4">
                        <div>
                            <label className="text-slate-500 text-xs uppercase tracking-wider font-semibold">Shop Name</label>
                            {editName ? (
                                <div className="flex gap-2 mt-2">
                                    <input value={newName} onChange={e => setNewName(e.target.value)} className="input-field text-sm" />
                                    <button onClick={handleUpdateName} disabled={saving} className="btn-primary text-sm px-4 flex-shrink-0">{saving ? '...' : 'Save'}</button>
                                    <button onClick={() => setEditName(false)} className="btn-secondary text-sm px-3 flex-shrink-0">Cancel</button>
                                </div>
                            ) : (
                                <div className="flex items-center justify-between mt-2">
                                    <span className="text-slate-900 font-semibold text-lg">{profile?.shop_name || '—'}</span>
                                    <button onClick={() => setEditName(true)} className="text-blue-600 text-sm hover:underline font-medium">Edit</button>
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="text-slate-500 text-xs uppercase tracking-wider font-semibold">Email</label>
                            <div className="text-slate-900 text-sm mt-2">{user?.email}</div>
                        </div>

                        <div>
                            <label className="text-slate-500 text-xs uppercase tracking-wider font-semibold">Business License</label>
                            <div className="text-slate-900 text-sm mt-2">{profile?.business_license || '—'}</div>
                        </div>

                        <div>
                            <label className="text-slate-500 text-xs uppercase tracking-wider font-semibold">Status</label>
                            <div className="mt-2">
                                {profile?.is_verified ? (
                                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold">
                                        <CheckCircle className="w-3 h-3" />
                                        Verified
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-3 py-1 rounded-full text-xs font-semibold">
                                        <Clock className="w-3 h-3" />
                                        Pending
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* QR Code Card */}
                <div className="card">
                    <h2 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
                        <QrCode className="w-5 h-5 text-blue-600" />
                        Your Permanent QR Code
                    </h2>

                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 mb-6 flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                        <p className="text-emerald-700 text-sm">This QR never expires. Like GPay — permanent and unique to your shop.</p>
                    </div>

                    {/* QR Display */}
                    <div id="shop-qr-code" className="flex items-center justify-center bg-white rounded-lg p-6 mb-6 border border-slate-200">
                        {user && (
                            <QRCodeSVG
                                value={shopUrl}
                                size={200}
                                level="H"
                                includeMargin={false}
                            />
                        )}
                    </div>

                    {/* Shop URL */}
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 mb-6">
                        <p className="text-slate-500 text-xs mb-2 font-semibold uppercase tracking-wider">Customer Upload URL</p>
                        <div className="flex items-center gap-2">
                            <p className="text-slate-700 text-xs font-mono truncate flex-1 bg-white px-2 py-1 rounded border border-slate-200">{shopUrl}</p>
                            <button onClick={copyUrl} className="text-blue-600 hover:text-blue-700 flex-shrink-0 p-2 hover:bg-blue-50 rounded transition-colors">
                                <Copy className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Download button */}
                    <button onClick={downloadQR} className="btn-primary w-full flex items-center justify-center gap-2">
                        <Download className="w-4 h-4" />
                        Download QR Standee
                    </button>

                    <p className="text-slate-500 text-xs text-center mt-3">
                        Print and display at your counter. Customers scan to upload.
                    </p>
                </div>
            </div>
        </div>
    );
}
