import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import toast from 'react-hot-toast';
import { Shield, Mail, Lock, ArrowLeft } from 'lucide-react';

const ADMIN_EMAILS = [
    'admin@printsecurely.com',
    'laxman@printsecurely.com'
];

export default function AdminLogin() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session && ADMIN_EMAILS.includes(session.user.email)) navigate('/admin');
        });
    }, [navigate]);

    async function handleLogin(e) {
        e.preventDefault();
        if (!ADMIN_EMAILS.includes(email)) {
            toast.error('Access denied. Not an admin account.');
            return;
        }
        setLoading(true);
        try {
            const { error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) throw error;
            toast.success('Admin access granted');
            navigate('/admin');
        } catch (error) {
            toast.error(error.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-white flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <button onClick={() => navigate('/')} className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors mb-8">
                    <ArrowLeft className="w-4 h-4" />Back to Home
                </button>

                <div className="glass-card">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-700 rounded-xl flex items-center justify-center">
                            <Shield className="w-5 h-5 text-slate-900" />
                        </div>
                        <div>
                            <h1 className="text-slate-900 font-bold text-xl">Admin Access</h1>
                            <p className="text-slate-600 text-xs">Restricted area</p>
                        </div>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Admin Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@printsecurely.com" required className="input-field pl-10" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Admin password" required className="input-field pl-10" />
                            </div>
                        </div>
                        <button type="submit" disabled={loading} className="btn-danger w-full">
                            {loading ? 'Authenticating...' : 'Access Admin Panel'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
