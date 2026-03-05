import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Upload, FileText, X, Plus, Minus, CheckCircle, Printer, Shield, Loader2 } from 'lucide-react';
import PricingDisplay from '../components/PricingDisplay';
import { calculatePrintCost } from '../utils/pricing';

function generateSessionId(shopId) {
    return `${shopId}-${Date.now()}`;
}

export default function CustomerUpload() {
    const { shopId } = useParams();
    const [shop, setShop] = useState(null);
    const [shopError, setShopError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [customerName, setCustomerName] = useState('');
    const [files, setFiles] = useState([]);
    const [dragging, setDragging] = useState(false);
    const [sessionId, setSessionId] = useState(null);
    const fileInputRef = useRef(null);

    // Generate or retrieve session ID (persists for 30 minutes)
    useEffect(() => {
        const storageKey = `session_${shopId}`;
        const stored = localStorage.getItem(storageKey);
        
        if (stored) {
            const { id, timestamp } = JSON.parse(stored);
            const age = Date.now() - timestamp;
            // Session expires after 30 minutes
            if (age < 30 * 60 * 1000) {
                setSessionId(id);
                return;
            }
        }
        
        // Create new session
        const newSessionId = generateSessionId(shopId);
        setSessionId(newSessionId);
        localStorage.setItem(storageKey, JSON.stringify({
            id: newSessionId,
            timestamp: Date.now()
        }));
    }, [shopId]);

    useEffect(() => {
        fetchShop();
    }, [shopId]);

    async function fetchShop() {
        try {
            const { data } = await api.get(`/api/shops/${shopId}`);
            setShop(data.shop);
        } catch (err) {
            const msg = err.response?.data?.message || 'Shop not found or not verified';
            setShopError(msg);
        } finally {
            setLoading(false);
        }
    }

    function addFiles(newFiles) {
        const fileArray = Array.from(newFiles);
        const valid = fileArray.filter(f => {
            if (f.size > 50 * 1024 * 1024) { toast.error(`${f.name} exceeds 50MB limit`); return false; }
            return true;
        });
        setFiles(prev => {
            const combined = [...prev, ...valid.map(f => ({
                file: f,
                settings: { copies: 1, isColor: false, isDoubleSided: false },
                note: ''
            }))];
            if (combined.length > 25) { toast.error('Maximum 25 files allowed'); return prev; }
            return combined;
        });
    }

    function removeFile(idx) {
        setFiles(prev => prev.filter((_, i) => i !== idx));
    }

    function updateSetting(idx, key, value) {
        setFiles(prev => prev.map((item, i) =>
            i === idx ? { ...item, settings: { ...item.settings, [key]: value } } : item
        ));
    }

    function updateNote(idx, note) {
        setFiles(prev => prev.map((item, i) => i === idx ? { ...item, note } : item));
    }

    function handleDrop(e) {
        e.preventDefault();
        setDragging(false);
        addFiles(e.dataTransfer.files);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (!customerName.trim()) return toast.error('Please enter your name');
        if (files.length === 0) return toast.error('Please add at least one file');
        if (!sessionId) return toast.error('Session not initialized');

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('customerName', customerName.trim());
            formData.append('shopId', shopId);
            formData.append('sessionId', sessionId);
            formData.append('settings', JSON.stringify(files.map(f => f.settings)));
            formData.append('notes', JSON.stringify(files.map(f => f.note)));
            files.forEach(({ file }) => formData.append('files', file));

            await api.post('/api/documents/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            setSuccess(true);
            toast.success(`${files.length} file${files.length > 1 ? 's' : ''} uploaded successfully!`);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Upload failed. Please try again.');
        } finally {
            setUploading(false);
        }
    }

    if (loading) return <div className="min-h-screen bg-white flex items-center justify-center"><div className="spinner" /></div>;

    if (shopError) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center p-4">
                <div className="glass-card max-w-md w-full text-center">
                    <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <X className="w-8 h-8 text-red-400" />
                    </div>
                    <h2 className="text-slate-900 font-bold text-xl mb-2">Shop Not Available</h2>
                    <p className="text-slate-600 mb-4">{shopError}</p>
                    
                    {/* Helpful information */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
                        <p className="text-sm text-slate-700 mb-2"><strong>Possible reasons:</strong></p>
                        <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
                            <li>The shop hasn't completed registration yet</li>
                            <li>The shop is pending admin verification</li>
                            <li>The QR code link is incorrect</li>
                            <li>The shop has been suspended</li>
                        </ul>
                        <p className="text-sm text-slate-700 mt-3">
                            <strong>For shop owners:</strong> Make sure you've completed your profile and received admin approval.
                        </p>
                    </div>
                    
                    <button 
                        onClick={() => window.location.href = '/'} 
                        className="btn-primary mt-6"
                    >
                        Go to Homepage
                    </button>
                </div>
            </div>
        );
    }

    if (success) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center p-4">
                <div className="glass-card max-w-md w-full text-center animate-scale-in">
                    <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="w-10 h-10 text-emerald-400" />
                    </div>
                    <h2 className="text-slate-900 font-bold text-2xl mb-3">Upload Successful!</h2>
                    <p className="text-slate-600 mb-2">
                        <strong className="text-slate-900">{files.length}</strong> file{files.length > 1 ? 's' : ''} sent to <strong className="text-slate-900">{shop.shopName}</strong>
                    </p>
                    <p className="text-slate-600 text-sm mb-6">
                        The shopkeeper will print your document shortly.
                        Your files will <strong className="text-blue-600">auto-delete</strong> after printing or in 25 minutes.
                    </p>
                    <div className="bg-blue-600/10 border border-cyan-500/20 rounded-xl p-4 flex items-start gap-3 mb-6">
                        <Shield className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                        <p className="text-blue-600 text-sm text-left">Your privacy is protected. Documents are permanently deleted after printing.</p>
                    </div>
                    
                    {/* Upload More Button */}
                    <button
                        onClick={() => {
                            setSuccess(false);
                            setFiles([]);
                            setCustomerName('');
                        }}
                        className="btn-primary w-full mb-3 flex items-center justify-center gap-2"
                    >
                        <Plus className="w-5 h-5" />
                        Upload More Documents
                    </button>
                    <p className="text-slate-500 text-xs">Same customer? Your documents will be grouped together.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white py-8 px-4">
            <div className="max-w-2xl mx-auto">
                {/* Header */}
                <div className="glass-card mb-4">
                    <div className="flex items-center gap-3">
                        {shop.avatarUrl ? (
                            <img src={shop.avatarUrl} alt="Shop" className="w-12 h-12 rounded-lg object-cover" />
                        ) : (
                            <div className="w-12 h-12 bg-blue-600/10 border border-cyan-500/20 rounded-lg flex items-center justify-center">
                                <Printer className="w-6 h-6 text-blue-600" />
                            </div>
                        )}
                        <div className="flex-1">
                            <h1 className="text-slate-900 font-bold text-lg">{shop.shopName}</h1>
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-emerald-400 text-xs font-medium">✓ Verified</span>
                                <span className="text-slate-500 text-xs">· Secure Upload</span>
                            </div>
                        </div>
                    </div>
                    <div className="bg-blue-600/10 border border-cyan-500/20 rounded-lg p-2.5 mt-3 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-blue-600 flex-shrink-0" />
                        <p className="text-blue-600 text-xs">Auto-delete 5s after printing. Maximum privacy.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Name */}
                    <div className="card">
                        <label className="block text-xs font-medium text-slate-700 mb-2">Your Name <span className="text-red-400">*</span></label>
                        <input
                            type="text"
                            value={customerName}
                            onChange={e => setCustomerName(e.target.value)}
                            placeholder="e.g. Rahul Kumar"
                            required
                            className="input-field text-sm py-2.5"
                        />
                    </div>

                    {/* File Drop Zone */}
                    <div className="card">
                        <label className="block text-xs font-medium text-slate-700 mb-2">Documents <span className="text-red-400">*</span></label>
                        <div
                            onDrop={handleDrop}
                            onDragOver={e => { e.preventDefault(); setDragging(true); }}
                            onDragLeave={() => setDragging(false)}
                            onClick={() => fileInputRef.current?.click()}
                            className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all duration-200 ${dragging ? 'border-cyan-400 bg-blue-600/10' : 'border-slate-300 hover:border-slate-500 hover:bg-slate-50/20'
                                }`}
                        >
                            <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                            <p className="text-slate-900 font-medium text-sm mb-1">Drop files or click to browse</p>
                            <p className="text-slate-600 text-xs">PDF, JPG, PNG, DOC · Max 50MB · Up to 25 files</p>
                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                onChange={e => addFiles(e.target.files)}
                                className="hidden"
                            />
                        </div>
                    </div>

                    {/* File list with settings */}
                    {files.length > 0 && (
                        <div className="space-y-3">
                            {files.map((item, idx) => (
                                <div key={idx} className="card p-3">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-2 flex-1 min-w-0">
                                            <FileText className="w-4 h-4 text-blue-600 flex-shrink-0" />
                                            <div className="min-w-0 flex-1">
                                                <div className="text-slate-900 font-medium text-xs truncate">{item.file.name}</div>
                                                <div className="text-slate-600 text-[10px]">{(item.file.size / 1024).toFixed(0)} KB</div>
                                            </div>
                                        </div>
                                        <button type="button" onClick={() => removeFile(idx)} className="text-slate-600 hover:text-red-400 transition-colors ml-2">
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>

                                    {/* Print Settings */}
                                    <div className="grid grid-cols-2 gap-2 mb-2">
                                        {/* Copies */}
                                        <div className="bg-slate-50/30 rounded-lg p-2">
                                            <label className="text-slate-600 text-[10px] font-medium block mb-1.5">Copies</label>
                                            <div className="flex items-center gap-1.5">
                                                <button type="button" onClick={() => updateSetting(idx, 'copies', Math.max(1, item.settings.copies - 1))} className="w-6 h-6 bg-slate-100 rounded flex items-center justify-center hover:bg-slate-500 transition-colors">
                                                    <Minus className="w-3 h-3 text-slate-900" />
                                                </button>
                                                <span className="text-slate-900 font-bold text-sm w-5 text-center">{item.settings.copies}</span>
                                                <button type="button" onClick={() => updateSetting(idx, 'copies', Math.min(99, item.settings.copies + 1))} className="w-6 h-6 bg-slate-100 rounded flex items-center justify-center hover:bg-slate-500 transition-colors">
                                                    <Plus className="w-3 h-3 text-slate-900" />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Color */}
                                        <div className="bg-slate-50/30 rounded-lg p-2">
                                            <label className="text-slate-600 text-[10px] font-medium block mb-1.5">Print Type</label>
                                            <div className="flex gap-1">
                                                {[['B&W', false], ['Color', true]].map(([label, val]) => (
                                                    <button
                                                        key={label} type="button"
                                                        onClick={() => updateSetting(idx, 'isColor', val)}
                                                        className={`flex-1 text-[10px] py-1 rounded font-medium transition-all cursor-pointer ${item.settings.isColor === val
                                                                ? 'bg-blue-600 text-white hover:bg-blue-700'
                                                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                                            }`}
                                                    >{label}</button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Sides */}
                                        <div className="bg-slate-50/30 rounded-lg p-2 col-span-2">
                                            <label className="text-slate-600 text-[10px] font-medium block mb-1.5">Sides</label>
                                            <div className="flex gap-1.5">
                                                {[['Single-sided', false], ['Double-sided', true]].map(([label, val]) => (
                                                    <button
                                                        key={label} type="button"
                                                        onClick={() => updateSetting(idx, 'isDoubleSided', val)}
                                                        className={`flex-1 text-[10px] py-1.5 rounded font-medium transition-all cursor-pointer ${item.settings.isDoubleSided === val
                                                                ? 'bg-blue-600 text-white hover:bg-blue-700'
                                                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                                            }`}
                                                    >{label}</button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Note */}
                                    <div>
                                        <input
                                            type="text"
                                            value={item.note}
                                            onChange={e => updateNote(idx, e.target.value)}
                                            placeholder="Optional note (e.g. Print on A4)"
                                            className="input-field text-xs py-1.5"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Submit */}
                    <button type="submit" disabled={uploading || files.length === 0} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                        {uploading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span className="text-sm">Uploading...</span>
                            </>
                        ) : (
                            <>
                                <Shield className="w-4 h-4" />
                                <span className="text-sm">Submit Print Job ({files.length} file{files.length !== 1 ? 's' : ''})</span>
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
