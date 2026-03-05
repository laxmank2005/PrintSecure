import { useState, useEffect } from 'react';
import { initQZ, getPrinters, getDefaultPrinter, isQZAvailable } from '../utils/qzTray';
import { CheckCircle, XCircle, Printer, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export default function QZTestPage() {
    const [status, setStatus] = useState('checking');
    const [printers, setPrinters] = useState([]);
    const [defaultPrinter, setDefaultPrinter] = useState(null);
    const [logs, setLogs] = useState([]);

    const addLog = (message, type = 'info') => {
        const timestamp = new Date().toLocaleTimeString();
        setLogs(prev => [...prev, { timestamp, message, type }]);
        console.log(`[${timestamp}] ${message}`);
    };

    useEffect(() => {
        testQZConnection();
    }, []);

    async function testQZConnection() {
        setLogs([]);
        addLog('🔍 Starting QZ Tray diagnostics...', 'info');
        
        try {
            addLog('📡 Attempting to connect to QZ Tray...', 'info');
            const available = await initQZ();
            
            if (available) {
                setStatus('connected');
                addLog('✅ QZ Tray connected successfully!', 'success');
                
                // Get printers
                addLog('🖨️ Fetching available printers...', 'info');
                const printerList = await getPrinters();
                setPrinters(printerList);
                addLog(`✅ Found ${printerList.length} printer(s)`, 'success');
                printerList.forEach(p => addLog(`   - ${p}`, 'info'));
                
                // Get default printer
                addLog('🎯 Getting default printer...', 'info');
                const defPrinter = await getDefaultPrinter();
                setDefaultPrinter(defPrinter);
                addLog(`✅ Default printer: ${defPrinter}`, 'success');
                
                toast.success('QZ Tray is working correctly!');
            } else {
                setStatus('disconnected');
                addLog('❌ QZ Tray is not available', 'error');
                addLog('💡 Make sure QZ Tray is running', 'warning');
                addLog('📥 Download from: https://qz.io/download/', 'warning');
                toast.error('QZ Tray not detected');
            }
        } catch (error) {
            setStatus('error');
            addLog(`❌ Error: ${error.message}`, 'error');
            toast.error('QZ Tray test failed');
        }
    }

    return (
        <div className="min-h-screen bg-white p-6">
            <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-slate-900 text-3xl font-bold mb-2">QZ Tray Diagnostic Tool</h1>
                    <p className="text-slate-600">Test and verify QZ Tray integration</p>
                </div>

                {/* Status Card */}
                <div className="card mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-slate-900 text-xl font-semibold">Connection Status</h2>
                        <button
                            onClick={testQZConnection}
                            className="btn-secondary flex items-center gap-2"
                        >
                            <RefreshCw className="w-4 h-4" />
                            Retest
                        </button>
                    </div>

                    <div className="flex items-center gap-4">
                        {status === 'checking' && (
                            <>
                                <div className="spinner" />
                                <span className="text-slate-600">Checking QZ Tray...</span>
                            </>
                        )}
                        {status === 'connected' && (
                            <>
                                <CheckCircle className="w-8 h-8 text-emerald-400" />
                                <div>
                                    <div className="text-emerald-400 font-semibold">Connected</div>
                                    <div className="text-slate-600 text-sm">QZ Tray is running and ready</div>
                                </div>
                            </>
                        )}
                        {status === 'disconnected' && (
                            <>
                                <XCircle className="w-8 h-8 text-red-400" />
                                <div>
                                    <div className="text-red-400 font-semibold">Disconnected</div>
                                    <div className="text-slate-600 text-sm">QZ Tray is not running</div>
                                </div>
                            </>
                        )}
                        {status === 'error' && (
                            <>
                                <XCircle className="w-8 h-8 text-orange-400" />
                                <div>
                                    <div className="text-orange-400 font-semibold">Error</div>
                                    <div className="text-slate-600 text-sm">Connection test failed</div>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* Printers Card */}
                {printers.length > 0 && (
                    <div className="card mb-6">
                        <h2 className="text-slate-900 text-xl font-semibold mb-4 flex items-center gap-2">
                            <Printer className="w-5 h-5" />
                            Available Printers ({printers.length})
                        </h2>
                        <div className="space-y-2">
                            {printers.map((printer, idx) => (
                                <div
                                    key={idx}
                                    className={`p-3 rounded-lg ${
                                        printer === defaultPrinter
                                            ? 'bg-blue-600/10 border border-cyan-500/20'
                                            : 'bg-slate-50/30'
                                    }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-slate-900">{printer}</span>
                                        {printer === defaultPrinter && (
                                            <span className="badge-success">Default</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Logs Card */}
                <div className="card">
                    <h2 className="text-slate-900 text-xl font-semibold mb-4">Diagnostic Logs</h2>
                    <div className="bg-slate-950 rounded-lg p-4 font-mono text-sm max-h-96 overflow-y-auto">
                        {logs.length === 0 ? (
                            <div className="text-slate-500">No logs yet...</div>
                        ) : (
                            logs.map((log, idx) => (
                                <div
                                    key={idx}
                                    className={`mb-1 ${
                                        log.type === 'success'
                                            ? 'text-emerald-400'
                                            : log.type === 'error'
                                            ? 'text-red-400'
                                            : log.type === 'warning'
                                            ? 'text-yellow-400'
                                            : 'text-slate-700'
                                    }`}
                                >
                                    <span className="text-slate-500">[{log.timestamp}]</span> {log.message}
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Instructions */}
                <div className="card mt-6 bg-white/50">
                    <h3 className="text-slate-900 font-semibold mb-3">Troubleshooting Steps</h3>
                    <ol className="text-slate-600 text-sm space-y-2 list-decimal list-inside">
                        <li>Make sure QZ Tray is installed and running</li>
                        <li>Check system tray (bottom-right) for QZ Tray icon</li>
                        <li>If not running, launch from: C:\Program Files\QZ Tray\qz-tray.exe</li>
                        <li>Verify port 8181 is not blocked by firewall</li>
                        <li>Click "Retest" button above after starting QZ Tray</li>
                    </ol>
                    <div className="mt-4 p-3 bg-blue-600/10 border border-cyan-500/20 rounded-lg">
                        <div className="text-blue-600 text-sm font-medium mb-1">Download QZ Tray</div>
                        <a
                            href="https://qz.io/download/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 text-sm underline hover:text-cyan-300"
                        >
                            https://qz.io/download/
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
