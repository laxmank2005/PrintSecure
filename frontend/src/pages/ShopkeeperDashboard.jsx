import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import api from '../utils/api';
import customToast from '../utils/toast';
import * as pdfjsLib from 'pdfjs-dist';
import { Printer, FileText, Users, Clock, Eye, Check, ChevronDown, ChevronUp, QrCode, LogOut, RefreshCw, Trash2, User, X } from 'lucide-react';
import Logo from '../components/Logo';
import { initQZ, isQZAvailable, printWithQZ, getPrinters } from '../utils/qzTray';

// Use local worker from node_modules
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

function formatBytes(bytes) {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function timeAgo(dateStr) {
    const secs = Math.floor((Date.now() - new Date(dateStr)) / 1000);
    if (secs < 60) return `${secs}s ago`;
    if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
    return `${Math.floor(secs / 3600)}h ago`;
}

function PrintPreviewModal({ doc, onClose, onComplete }) {
    const canvasRef = useRef(null);
    const [fileUrl, setFileUrl] = useState(null);
    const [fileBlob, setFileBlob] = useState(null); // Store blob for QZ Tray
    const [loading, setLoading] = useState(true);
    const [countdown, setCountdown] = useState(null);
    const [viewTimer, setViewTimer] = useState(10); // 10-second view timer
    const [error, setError] = useState(null);
    const loadingRef = useRef(false); // Prevent duplicate calls
    const viewTimerRef = useRef(null);

    // 10-second view timer
    useEffect(() => {
        if (!loading && !error && !countdown) {
            // Start 10-second countdown when document is loaded
            viewTimerRef.current = setInterval(() => {
                setViewTimer(prev => {
                    if (prev <= 1) {
                        clearInterval(viewTimerRef.current);
                        // Use setTimeout to avoid state update during render
                        setTimeout(() => {
                            customToast.warning('Preview time expired');
                            onClose();
                        }, 0);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);

            return () => {
                if (viewTimerRef.current) {
                    clearInterval(viewTimerRef.current);
                }
            };
        }
    }, [loading, error, countdown, onClose]);

    useEffect(() => {
        // Block keyboard shortcuts
        const handleKeyDown = (e) => {
            if (e.ctrlKey && ['p', 's', 'c', 'a'].includes(e.key.toLowerCase())) {
                e.preventDefault();
                customToast.error('Action disabled for security');
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    useEffect(() => {
        // Prevent duplicate calls (React StrictMode causes double renders in dev)
        if (loadingRef.current) return;
        loadingRef.current = true;
        
        loadDocument();
        
        // Cleanup
        return () => {
            if (fileUrl) {
                URL.revokeObjectURL(fileUrl);
            }
        };
    }, [doc._id]); // Only run when document ID changes

    async function loadDocument() {
        try {
            setLoading(true);
            setError(null);
            
            const response = await api.get(`/api/documents/${doc._id}/view`, { responseType: 'arraybuffer' });
            const blob = new Blob([response.data], { type: response.headers['content-type'] });
            const url = URL.createObjectURL(blob);
            setFileUrl(url);
            setFileBlob(blob); // Store blob for QZ Tray printing

            const ext = doc.originalFileName.split('.').pop().toLowerCase();
            
            // Set loading to false to render canvas
            setLoading(false);

            // Wait for canvas to be rendered in DOM
            await new Promise(resolve => requestAnimationFrame(resolve));
            await new Promise(resolve => requestAnimationFrame(resolve));

            if (ext === 'pdf') {
                await renderPDF(new Uint8Array(response.data));
            } else if (['jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
                renderImage(url);
            }
        } catch (err) {
            const msg = err.response?.data ? new TextDecoder().decode(err.response.data) : err.message;
            const parsed = (() => { try { return JSON.parse(msg); } catch { return null; } })();
            setError(parsed?.message || 'Failed to load document');
            setLoading(false);
        }
    }

    async function renderPDF(data) {
        try {
            const pdf = await pdfjsLib.getDocument({ data }).promise;
            const page = await pdf.getPage(1);
            const canvas = canvasRef.current;
            if (!canvas) {
                console.error('Canvas not found');
                return;
            }
            const ctx = canvas.getContext('2d');
            const viewport = page.getViewport({ scale: 2.0 }); // Increased scale for better quality
            canvas.height = viewport.height;
            canvas.width = viewport.width;
            
            // White background for PDFs
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            await page.render({ canvasContext: ctx, viewport }).promise;
            console.log('PDF rendered successfully');
        } catch (e) { 
            console.error('PDF render error:', e);
            setError('Failed to render PDF');
        }
    }

    function renderImage(url) {
        console.log('renderImage called with url:', url);
        const canvas = canvasRef.current;
        if (!canvas) {
            console.error('Canvas ref not available');
            setError('Canvas not ready');
            return;
        }
        console.log('Canvas found:', canvas);
        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.onload = () => {
            console.log('Image loaded:', img.width, 'x', img.height);
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            console.log('Image rendered to canvas successfully');
        };
        img.onerror = (e) => {
            console.error('Image load error:', e);
            setError('Failed to load image');
        };
        img.src = url;
        console.log('Image loading started');
    }

    async function handlePrint() {
        console.log('🖨️ ========== PRINT BUTTON CLICKED ==========');
        console.log('📄 Document:', doc.originalFileName);
        console.log('📦 File blob exists:', !!fileBlob);
        console.log('📦 File blob size:', fileBlob?.size);
        console.log('⚙️ Print settings:', doc.printSettings);
        
        // Try QZ Tray first (silent printing)
        console.log('🔍 Checking QZ Tray availability...');
        const qzAvailable = await initQZ();
        console.log('✅ QZ Tray available:', qzAvailable);
        
        if (qzAvailable && fileBlob) {
            try {
                console.log('🚀 Attempting QZ Tray print...');
                
                const loadingToast = customToast.loading('Sending to printer...');
                
                // Print with QZ Tray using stored blob
                const success = await printWithQZ(
                    fileBlob, 
                    doc.originalFileName, 
                    doc.printSettings || {}
                );
                
                console.log('📊 QZ print result:', success);
                
                customToast.dismiss(loadingToast);
                
                if (success) {
                    customToast.success('Sent to printer! Auto-delete in 5s');
                    startCountdown();
                    return;
                }
                
                // QZ failed, fallback to browser print
                console.warn('⚠️ QZ print failed, falling back to browser print');
                customToast.error('QZ failed. Using browser print...');
            } catch (error) {
                console.error('❌ QZ print error:', error);
                customToast.error('QZ error. Using browser print...');
            }
        } else {
            if (!qzAvailable) {
                console.log('⚠️ QZ Tray not available, using browser print');
                customToast.info('Using browser print dialog');
            }
            if (!fileBlob) {
                console.error('❌ File blob not available!');
                customToast.error('File not loaded. Please try again.');
                return;
            }
        }
        
        // Fallback: Browser print dialog
        console.log('🖨️ Opening browser print dialog');
        printCanvasDirectly();
        // Start countdown after they close the print dialog
        setTimeout(() => {
            startCountdown();
        }, 1000);
    }

    function printCanvasDirectly() {
        console.log('🖨️ ========== BROWSER PRINT (PATH B) ==========');
        
        const canvas = canvasRef.current;
        if (!canvas) {
            console.error('❌ Canvas not available for printing');
            customToast.error('Cannot print: Canvas not ready');
            return;
        }

        console.log('✅ Canvas found:', canvas.width, 'x', canvas.height);

        // Convert canvas to blob
        canvas.toBlob((blob) => {
            if (!blob) {
                console.error('❌ Failed to convert canvas to blob');
                customToast.error('Print failed. Please try again.');
                return;
            }

            console.log('✅ Canvas converted to blob:', blob.size, 'bytes');

            // Create object URL from blob (in memory, no download)
            const blobUrl = URL.createObjectURL(blob);
            console.log('✅ Blob URL created (memory only)');

            // Create hidden iframe for printing
            const iframe = document.createElement('iframe');
            iframe.style.position = 'fixed';
            iframe.style.right = '0';
            iframe.style.bottom = '0';
            iframe.style.width = '0';
            iframe.style.height = '0';
            iframe.style.border = 'none';
            iframe.style.visibility = 'hidden';
            
            document.body.appendChild(iframe);
            console.log('✅ Hidden iframe created');

            // Wait for iframe to load
            iframe.onload = () => {
                console.log('✅ Iframe loaded');
                
                const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
                
                // Write print-optimized HTML
                const printSettings = doc.printSettings || {};
                const printHTML = `
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <title>Print: ${doc.originalFileName}</title>
                        <style>
                            * {
                                margin: 0;
                                padding: 0;
                                box-sizing: border-box;
                            }
                            
                            body {
                                margin: 0;
                                padding: 0;
                                background: white;
                            }
                            
                            @page {
                                size: auto;
                                margin: 0mm;
                            }
                            
                            img {
                                max-width: 100%;
                                height: auto;
                                display: block;
                                page-break-inside: avoid;
                            }
                            
                            @media print {
                                body {
                                    margin: 0;
                                    padding: 0;
                                }
                                
                                img {
                                    max-width: 100%;
                                    height: auto;
                                }
                            }
                        </style>
                    </head>
                    <body>
                        <img src="${blobUrl}" alt="${doc.originalFileName}" onload="window.print();" />
                    </body>
                    </html>
                `;
                
                iframeDoc.open();
                iframeDoc.write(printHTML);
                iframeDoc.close();
                
                console.log('✅ Print HTML written to iframe');
                
                // Trigger print after image loads
                setTimeout(() => {
                    try {
                        console.log('🖨️ Triggering print dialog...');
                        iframe.contentWindow.print();
                        console.log('✅ Print dialog opened');
                    } catch (e) {
                        console.error('❌ Print failed:', e);
                        customToast.error('Print failed. Please try again.');
                    }
                    
                    // Cleanup after print
                    setTimeout(() => {
                        URL.revokeObjectURL(blobUrl);
                        document.body.removeChild(iframe);
                        console.log('✅ Cleanup complete (blob URL revoked, iframe removed)');
                    }, 1000);
                }, 500);
            };

            // Set iframe source to trigger load
            iframe.src = 'about:blank';
            
        }, 'image/png');
    }

    function startCountdown() {
        // Stop view timer when printing starts
        if (viewTimerRef.current) {
            clearInterval(viewTimerRef.current);
        }
        
        let secs = 5;
        setCountdown(secs);
        const interval = setInterval(() => {
            secs--;
            setCountdown(secs);
            if (secs <= 0) {
                clearInterval(interval);
                onComplete(doc._id);
            }
        }, 1000);
    }

    return (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-slate-200">
                    <div className="flex-1">
                        <h2 className="text-slate-900 font-semibold text-lg">{doc.originalFileName}</h2>
                        <div className="flex items-center gap-3 mt-1 text-sm text-slate-600">
                            <span>{doc.printSettings?.copies || 1} cop{(doc.printSettings?.copies || 1) > 1 ? 'ies' : 'y'}</span>
                            <span>·</span>
                            <span>{doc.printSettings?.isColor ? '🎨 Color' : '⚫ B&W'}</span>
                            <span>·</span>
                            <span>{doc.printSettings?.isDoubleSided ? 'Double-sided' : 'Single-sided'}</span>
                        </div>
                    </div>
                    
                    {/* View Timer */}
                    {!countdown && !loading && !error && (
                        <div className="flex items-center gap-3 mr-4">
                            <div className="flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 px-3 py-1.5 rounded-lg">
                                <Clock className="w-4 h-4 text-orange-400" />
                                <span className="text-orange-400 font-bold text-sm">{viewTimer}s</span>
                            </div>
                        </div>
                    )}
                    
                    {!countdown && (
                        <button onClick={onClose} className="text-slate-600 hover:text-slate-900 transition-colors text-sm">✕ Close</button>
                    )}
                </div>

                {/* Content */}
                <div
                    className="flex-1 overflow-auto p-4 flex items-center justify-center bg-white print-content"
                    onContextMenu={e => e.preventDefault()}
                >
                    {loading && <div className="text-center no-print"><div className="spinner mx-auto mb-3" /><p className="text-slate-700">Loading document securely...</p></div>}
                    {error && <div className="text-center text-red-600 no-print"><p className="text-lg font-semibold mb-2">⚠️ {error}</p><p className="text-sm text-slate-600">This document may have already been viewed.</p></div>}
                    {!loading && !error && <canvas ref={canvasRef} className="max-w-full rounded-lg shadow-2xl print-canvas" style={{ userSelect: 'none', pointerEvents: countdown ? 'none' : 'auto', display: 'block' }} />}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-slate-200">
                    {/* Print Settings Instructions */}
                    {!countdown && !loading && !error && (
                        <div className="bg-blue-600/10 border border-cyan-500/20 rounded-lg p-3 mb-3">
                            <h3 className="text-blue-600 font-semibold text-sm mb-2 flex items-center gap-1.5">
                                <Printer className="w-3.5 h-3.5" />
                                Configure Your Printer With These Settings:
                            </h3>
                            <div className="grid grid-cols-3 gap-2 text-sm">
                                <div className="bg-slate-50/50 rounded-lg p-2">
                                    <div className="text-slate-600 text-[10px] mb-0.5">Copies</div>
                                    <div className="text-slate-900 font-bold">{doc.printSettings?.copies || 1}</div>
                                </div>
                                <div className="bg-slate-50/50 rounded-lg p-2">
                                    <div className="text-slate-600 text-[10px] mb-0.5">Color</div>
                                    <div className="text-slate-900 font-bold text-xs">{doc.printSettings?.isColor ? '🎨 Color' : '⚫ B&W'}</div>
                                </div>
                                <div className="bg-slate-50/50 rounded-lg p-2">
                                    <div className="text-slate-600 text-[10px] mb-0.5">Sides</div>
                                    <div className="text-slate-900 font-bold text-xs">{doc.printSettings?.isDoubleSided ? 'Double' : 'Single'}</div>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {doc.instructionNote && !countdown && (
                        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-2 mb-3 text-xs text-yellow-400">
                            📝 Note: {doc.instructionNote}
                        </div>
                    )}

                    {countdown !== null ? (
                        <div className="text-center">
                            <div className="text-6xl font-black text-red-400 mb-2">{countdown}</div>
                            <p className="text-slate-600 text-sm">🗑️ Deleting document in {countdown} second{countdown !== 1 ? 's' : ''}...</p>
                            <div className="w-full bg-slate-50 rounded-full h-1 mt-3 overflow-hidden">
                                <div className="bg-red-400 h-1 rounded-full transition-all duration-1000" style={{ width: `${(countdown / 5) * 100}%` }} />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-2 text-xs text-emerald-400 text-center">
                                ℹ️ Click "Print Document" to open your printer dialog. Configure with the settings above, then print. Document auto-deletes in 5 seconds after printing.
                            </div>
                            <div className="flex gap-2">
                                <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
                                {!loading && !error && (
                                    <button onClick={handlePrint} className="btn-success flex-1 flex items-center justify-center gap-2">
                                        <Printer className="w-4 h-4" />
                                        Print Document
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function SessionGroup({ sessionId, docs, onPreview, onComplete }) {
    const [expanded, setExpanded] = useState(true);
    const [isNew, setIsNew] = useState(false);
    
    // Get unique customer names in this session
    const uniqueNames = [...new Set(docs.map(d => d.customerName))];
    const customerName = uniqueNames.length === 1 
        ? uniqueNames[0] || 'Anonymous'
        : `${uniqueNames[0]} (${uniqueNames.length} names used)`;
    
    // Get first file name as additional identifier
    const firstFileName = docs[0]?.originalFileName || '';
    const filePreview = firstFileName.length > 20 
        ? firstFileName.substring(0, 20) + '...' 
        : firstFileName;
    
    // Use the MOST RECENT document's timestamp (docs are sorted by created_at DESC)
    const mostRecentTime = docs[0]?.createdAt;

    // Check if this is a newly added session (less than 3 seconds old)
    useEffect(() => {
        const newestDoc = docs[0];
        if (newestDoc) {
            const age = Date.now() - new Date(newestDoc.createdAt).getTime();
            if (age < 3000) {
                setIsNew(true);
                setTimeout(() => setIsNew(false), 3000);
            }
        }
    }, [docs]);

    return (
        <div className={`card mb-4 ${isNew ? 'animate-scale-in border-cyan-500/40 shadow-lg shadow-cyan-500/20' : ''}`}>
            <button
                onClick={() => setExpanded(!expanded)}
                className="w-full flex items-center justify-between mb-3"
            >
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-blue-600/10 border border-cyan-500/20 rounded-lg flex items-center justify-center">
                        <User className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="text-left">
                        <div className="flex items-center gap-2">
                            <span className="text-slate-900 font-semibold">{customerName}</span>
                            <span className="text-slate-500 text-xs">·</span>
                            <span className="text-slate-600 text-xs">{timeAgo(mostRecentTime)}</span>
                        </div>
                        <div className="text-slate-600 text-xs flex items-center gap-1">
                            <span>{docs.length} file{docs.length > 1 ? 's' : ''}</span>
                            {docs.length > 1 && (
                                <>
                                    <span>·</span>
                                    <span className="text-slate-500 truncate max-w-[150px]">{filePreview}</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span className="badge-pending">{docs.length} pending</span>
                    {expanded ? <ChevronUp className="w-4 h-4 text-slate-600" /> : <ChevronDown className="w-4 h-4 text-slate-600" />}
                </div>
            </button>

            {expanded && (
                <div className="space-y-3 pt-3 border-t border-slate-200">
                    {docs.map(doc => (
                        <div key={doc._id} className="flex items-start justify-between bg-slate-50/30 rounded-xl p-3 gap-3">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                                <FileText className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <div className="text-slate-900 text-sm font-medium truncate">{doc.originalFileName}</div>
                                        {doc.hasBeenViewed && <span className="badge-danger flex-shrink-0">Viewed</span>}
                                    </div>
                                    <div className="text-slate-600 text-xs flex items-center gap-2 flex-wrap">
                                        <span>{formatBytes(doc.fileSize)}</span>
                                        <span>·</span>
                                        <span>{doc.printSettings?.copies || 1} copy</span>
                                        <span>·</span>
                                        <span>{doc.printSettings?.isColor ? 'Color' : 'B&W'}</span>
                                    </div>
                                    {doc.instructionNote && <p className="text-yellow-400 text-xs mt-1">📝 {doc.instructionNote}</p>}
                                </div>
                            </div>
                            <div className="flex gap-2 flex-shrink-0">
                                <button
                                    onClick={() => onPreview(doc)}
                                    disabled={doc.hasBeenViewed}
                                    className={`flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${doc.hasBeenViewed
                                            ? 'bg-slate-100 text-slate-500 cursor-not-allowed'
                                            : 'bg-blue-600/10 text-blue-600 hover:bg-blue-600/20 border border-cyan-500/20'
                                        }`}
                                >
                                    <Eye className="w-3.5 h-3.5" />
                                    {doc.hasBeenViewed ? 'Viewed' : 'Preview'}
                                </button>
                                <button
                                    onClick={() => onComplete(doc._id)}
                                    className="flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20 transition-all whitespace-nowrap"
                                >
                                    <Check className="w-3.5 h-3.5" />
                                    Done
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function ShopkeeperDashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [previewDoc, setPreviewDoc] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [qzStatus, setQzStatus] = useState('checking'); // 'checking', 'connected', 'disconnected'
    const audioRef = useRef(null);

    // Initialize QZ Tray on mount
    useEffect(() => {
        async function checkQZ() {
            console.log('🔍 Initializing QZ Tray on dashboard mount...');
            const available = await initQZ();
            console.log('📊 QZ Tray initialization result:', available);
            setQzStatus(available ? 'connected' : 'disconnected');
            
            if (available) {
                customToast.success('Direct printing enabled');
                
                // Test: Get available printers
                const printers = await getPrinters();
                console.log('🖨️ Available printers:', printers);
            } else {
                customToast.info('Install QZ Tray for direct printing');
                console.log('💡 To enable direct printing:');
                console.log('1. Download QZ Tray from https://qz.io/download/');
                console.log('2. Install and run QZ Tray');
                console.log('3. Refresh this page');
            }
        }
        checkQZ();
    }, []);

    useEffect(() => {
        let subscription;
        
        async function initialize() {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) { navigate('/auth'); return; }
            setUser(session.user);

            const { data: p } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
            setProfile(p);

            await fetchDocuments(session.user.id);
            subscription = subscribeToDocuments(session.user.id);
            setLoading(false);
        }
        
        initialize();
        
        // Cleanup subscription on unmount
        return () => {
            if (subscription) {
                subscription.unsubscribe();
            }
        };
    }, []);

    async function fetchDocuments(shopId) {
        try {
            const { data } = await api.get('/api/documents?status=pending');
            console.log('✅ Documents fetched:', data);
            setDocuments(data.documents || []);
        } catch (err) {
            console.error('❌ Fetch documents error:', err);
            console.error('Error response:', err.response?.data);
            // Don't show error toast on initial load - just set empty array
            setDocuments([]);
        }
    }

    function subscribeToDocuments(shopId) {
        console.log('🔔 Setting up real-time subscription for shop:', shopId);
        
        const channel = supabase.channel('documents-channel')
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'documents',
                filter: `shop_id=eq.${shopId}`
            }, (payload) => {
                console.log('🆕 Real-time: New document received!', payload.new);
                
                const newDoc = {
                    _id: payload.new.id,
                    shopId: payload.new.shop_id,
                    sessionId: payload.new.session_id,
                    customerName: payload.new.customer_name,
                    originalFileName: payload.new.original_file_name,
                    fileUrl: payload.new.file_url,
                    fileSize: payload.new.file_size,
                    status: payload.new.status,
                    printSettings: payload.new.print_settings,
                    instructionNote: payload.new.instruction_note,
                    hasBeenViewed: payload.new.has_been_viewed,
                    createdAt: payload.new.created_at
                };
                
                setDocuments(prev => {
                    console.log('📊 Adding document to state. Current count:', prev.length);
                    return [newDoc, ...prev];
                });

                // Play alert sound
                try {
                    const audio = new Audio('/alert-sound.mp3');
                    audio.play().catch(() => { });
                } catch { }

                customToast.success(`New: ${payload.new.customer_name}`);
            })
            .on('postgres_changes', {
                event: 'DELETE',
                schema: 'public',
                table: 'documents',
                filter: `shop_id=eq.${shopId}`
            }, (payload) => {
                console.log('🗑️ Real-time: Document deleted', payload.old.id);
                setDocuments(prev => prev.filter(d => d._id !== payload.old.id));
            })
            .subscribe((status) => {
                console.log('📡 Subscription status:', status);
                if (status === 'SUBSCRIBED') {
                    console.log('✅ Real-time updates active!');
                } else if (status === 'CHANNEL_ERROR') {
                    console.error('❌ Real-time subscription error');
                }
            });
        
        return channel;
    }

    async function handleComplete(docId) {
        try {
            await api.patch(`/api/documents/${docId}/complete`);
            setDocuments(prev => prev.filter(d => d._id !== docId));
            customToast.success('Document deleted securely');
        } catch (err) {
            customToast.error('Failed to complete document');
        }
    }

    function handlePreviewClose() {
        setPreviewDoc(null);
        // Mark doc as viewed in local state
        setDocuments(prev => prev.map(d =>
            d._id === previewDoc?._id ? { ...d, hasBeenViewed: true } : d
        ));
    }

    async function handlePreviewComplete(docId) {
        setPreviewDoc(null);
        await handleComplete(docId);
    }

    // Group documents by session
    const sessionGroups = documents.reduce((acc, doc) => {
        if (!acc[doc.sessionId]) acc[doc.sessionId] = [];
        acc[doc.sessionId].push(doc);
        return acc;
    }, {});

    // Filter documents based on search query
    const filteredSessionGroups = Object.entries(sessionGroups).filter(([sessionId, docs]) => {
        if (!searchQuery.trim()) return true;
        const query = searchQuery.toLowerCase();
        const customerName = docs[0]?.customerName?.toLowerCase() || '';
        const fileNames = docs.map(d => d.originalFileName?.toLowerCase() || '').join(' ');
        return customerName.includes(query) || fileNames.includes(query);
    });

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="spinner" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white">
            {previewDoc && (
                <PrintPreviewModal
                    doc={previewDoc}
                    onClose={handlePreviewClose}
                    onComplete={handlePreviewComplete}
                />
            )}

            {/* Sidebar */}
            <div className="fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-slate-200 p-6 hidden lg:flex flex-col">
                <div className="mb-8">
                    <Logo size="lg" showText={true} />
                </div>

                <nav className="flex-1 space-y-2">
                    <div className="nav-link-active">
                        <FileText className="w-5 h-5" />
                        Print Queue
                        {documents.length > 0 && (
                            <span className="ml-auto bg-blue-600 text-slate-900 text-xs font-bold px-2 py-0.5 rounded-full">{documents.length}</span>
                        )}
                    </div>
                    <button 
                        onClick={() => {
                            console.log('QR Code & Profile clicked');
                            navigate('/profile');
                        }} 
                        className="nav-link w-full text-left cursor-pointer"
                        type="button"
                    >
                        <QrCode className="w-5 h-5" />
                        QR Code & Profile
                    </button>
                    
                    {/* QZ Tray Status */}
                    <div className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs mt-4 ${
                        qzStatus === 'connected' 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-slate-50/50 text-slate-600'
                    }`}>
                        <Printer className="w-4 h-4 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                            <div className="font-medium text-xs">
                                {qzStatus === 'connected' ? 'Direct Print' : 'Browser Print'}
                            </div>
                            <div className="text-[10px] opacity-75 truncate">
                                {qzStatus === 'connected' ? 'QZ Tray Active' : 'QZ Tray Offline'}
                            </div>
                        </div>
                    </div>
                </nav>

                <div className="border-t border-slate-200 pt-4 space-y-2">
                    <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50/30 transition-colors">
                        <div className="w-9 h-9 bg-slate-100 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
                            {profile?.avatar_url ? (
                                <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover" />
                            ) : (
                                <User className="w-4 h-4 text-slate-700" />
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="text-slate-900 text-sm font-medium truncate">{profile?.shop_name || 'My Shop'}</div>
                            <div className="text-slate-600 text-xs truncate">{user?.email}</div>
                        </div>
                    </div>
                    <button
                        onClick={() => { supabase.auth.signOut(); navigate('/auth'); }}
                        className="nav-link w-full text-left text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    >
                        <LogOut className="w-5 h-5" />
                        Sign Out
                    </button>
                </div>
            </div>

            {/* Main content */}
            <div className="lg:pl-64">
                {/* Top bar */}
                <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-xl border-b border-slate-200 px-6 py-4 flex items-center justify-between">
                    <div>
                        <h1 className="text-slate-900 font-bold text-xl">Print Queue</h1>
                        <div className="flex items-center gap-2 mt-1">
                            <p className="text-slate-600 text-sm">{documents.length} pending document{documents.length !== 1 ? 's' : ''}</p>
                            <span className="flex items-center gap-1.5 text-emerald-400 text-xs">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                </span>
                                Live
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* Mobile nav buttons */}
                        <button onClick={() => navigate('/profile')} className="lg:hidden btn-secondary px-3 py-2">
                            <QrCode className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Queue */}
                <div className="p-6">
                    {documents.length === 0 ? (
                        <div className="text-center py-24">
                            <div className="w-20 h-20 bg-white border border-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <Printer className="w-10 h-10 text-slate-600" />
                            </div>
                            <h2 className="text-slate-900 text-xl font-semibold mb-2">Queue is Empty</h2>
                            <p className="text-slate-600 max-w-sm mx-auto">
                                No pending documents. Share your QR code with customers and new print jobs will appear here instantly.
                            </p>
                            <button onClick={() => navigate('/profile')} className="btn-primary mt-6 flex items-center gap-2 mx-auto">
                                <QrCode className="w-4 h-4" />
                                View My QR Code
                            </button>
                        </div>
                    ) : (
                        <div className="max-w-3xl mx-auto">
                            {/* Search Bar */}
                            <div className="mb-6 animate-fade-in">
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search by customer name or file name..."
                                        className="input-field pl-10 pr-10"
                                    />
                                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                    {searchQuery && (
                                        <button
                                            onClick={() => setSearchQuery('')}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-900 transition-colors"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                                {searchQuery && (
                                    <p className="text-slate-600 text-sm mt-2">
                                        Found {filteredSessionGroups.length} customer session{filteredSessionGroups.length !== 1 ? 's' : ''}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-slate-600 text-sm font-medium uppercase tracking-wider">
                                    {filteredSessionGroups.length} Customer Session{filteredSessionGroups.length !== 1 ? 's' : ''}
                                </h2>
                            </div>
                            
                            {filteredSessionGroups.length === 0 ? (
                                <div className="card text-center py-12">
                                    <p className="text-slate-600">No results found for "{searchQuery}"</p>
                                    <button onClick={() => setSearchQuery('')} className="btn-secondary mt-4 mx-auto">
                                        Clear Search
                                    </button>
                                </div>
                            ) : (
                                filteredSessionGroups.map(([sessionId, docs]) => (
                                    <SessionGroup
                                        key={sessionId}
                                        sessionId={sessionId}
                                        docs={docs}
                                        onPreview={setPreviewDoc}
                                        onComplete={handleComplete}
                                    />
                                ))
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
