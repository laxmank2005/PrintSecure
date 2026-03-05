import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import toast from 'react-hot-toast';
import { Printer, Mail, Lock, User, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import Logo from '../components/Logo';

export default function AuthPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [activeTab, setActiveTab] = useState(searchParams.get('tab') === 'signup' ? 'signup' : 'login');
    const [loading, setLoading] = useState(false);
    const [showPass, setShowPass] = useState(false);
    const [showForgotPassword, setShowForgotPassword] = useState(false);
    const [resetEmail, setResetEmail] = useState('');

    // Login form state
    const [loginData, setLoginData] = useState({ email: '', password: '' });

    // Signup form state
    const [signupData, setSignupData] = useState({
        shopkeeperName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    // Redirect if already logged in
    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session) navigate('/dashboard');
        });
    }, [navigate]);

    async function handleLogin(e) {
        e.preventDefault();
        setLoading(true);
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: loginData.email,
                password: loginData.password
            });

            if (error) {
                if (error.message.toLowerCase().includes('email not confirmed') ||
                    error.message.toLowerCase().includes('not confirmed')) {
                    toast.error('⚠️ Please verify your email first. Check your Gmail inbox for the verification link.', { duration: 7000 });
                    return;
                }
                throw error;
            }

            toast.success('Welcome back!');
            navigate('/dashboard');
        } catch (error) {
            toast.error(error.message || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    async function handleSignup(e) {
        e.preventDefault();
        if (!signupData.shopkeeperName.trim()) return toast.error('Please enter your name');
        if (signupData.password.length < 6) return toast.error('Password must be at least 6 characters');
        if (signupData.password !== signupData.confirmPassword) return toast.error('Passwords do not match');

        setLoading(true);
        try {
            const { data, error } = await supabase.auth.signUp({
                email: signupData.email,
                password: signupData.password,
                options: {
                    data: { full_name: signupData.shopkeeperName },
                    emailRedirectTo: `${window.location.origin}/auth/callback`
                }
            });

            if (error) throw error;

            toast.success(
                'Verification email sent! Please check your Gmail inbox and verify your email before logging in.',
                { duration: 8000 }
            );
            setSignupData({ shopkeeperName: '', email: '', password: '', confirmPassword: '' });
            setTimeout(() => setActiveTab('login'), 2000);
        } catch (error) {
            toast.error(error.message || 'Signup failed. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    async function handleGoogleAuth() {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: `${window.location.origin}/auth/callback` }
        });
        if (error) toast.error('Google login failed');
    }

    async function handleForgotPassword(e) {
        e.preventDefault();
        if (!resetEmail.trim()) return toast.error('Please enter your email');
        
        setLoading(true);
        try {
            const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, {
                redirectTo: `${window.location.origin}/auth/callback?reset=true`
            });

            if (error) throw error;

            toast.success('Password reset link sent! Check your email.', { duration: 6000 });
            setShowForgotPassword(false);
            setResetEmail('');
        } catch (error) {
            toast.error(error.message || 'Failed to send reset email');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-white flex items-center justify-center px-4 py-8">
            {/* Background glow */}
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />

            <div className="w-full max-w-md relative">
                {/* Back button */}
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors mb-6"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Home
                </button>

                {/* Logo */}
                <div className="mb-6 flex items-center gap-1">
                    <Logo size="xl" showText={false} />
                    <div>
                        <div className="text-slate-900 font-bold text-3xl">PrintSecure</div>
                        <div className="text-slate-600 text-sm">Shopkeeper Portal</div>
                    </div>
                </div>

                {/* Card */}
                <div className="glass-card">
                    {/* Tabs */}
                    <div className="flex bg-slate-50/50 rounded-xl p-1 mb-6">
                        {[['login', 'Sign In'], ['signup', 'Create Account']].map(([tab, label]) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === tab
                                        ? 'bg-blue-600 text-white shadow-lg'
                                        : 'text-slate-600 hover:text-slate-900'
                                    }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    {/* Login Form */}
                    {activeTab === 'login' && (
                        <form onSubmit={handleLogin} className="space-y-4 animate-fade-in">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                                    <input
                                        type="email"
                                        value={loginData.email}
                                        onChange={e => setLoginData({ ...loginData, email: e.target.value })}
                                        placeholder="your@email.com"
                                        required
                                        className="input-field pl-10"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                                    <input
                                        type={showPass ? 'text' : 'password'}
                                        value={loginData.password}
                                        onChange={e => setLoginData({ ...loginData, password: e.target.value })}
                                        placeholder="Your password"
                                        required
                                        className="input-field pl-10 pr-10"
                                    />
                                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-900">
                                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                            
                            {/* Forgot Password Link */}
                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => setShowForgotPassword(true)}
                                    className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
                                >
                                    Forgot Password?
                                </button>
                            </div>
                            
                            <button type="submit" disabled={loading} className="btn-primary w-full">
                                {loading ? 'Signing In...' : 'Sign In'}
                            </button>

                            <div className="relative my-4">
                                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
                                <div className="relative flex justify-center"><span className="bg-white px-3 text-slate-500 text-sm">or</span></div>
                            </div>

                            <button type="button" onClick={handleGoogleAuth} className="w-full bg-white hover:bg-slate-50 text-slate-900 font-semibold px-6 py-3 rounded-xl flex items-center justify-center gap-3 transition-all duration-200 hover:scale-105 border-2 border-slate-200 hover:border-slate-300 shadow-sm">
                                <svg className="w-5 h-5" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" /><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.36-8.16 2.36-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" /></svg>
                                Continue with Google
                            </button>
                        </form>
                    )}

                    {/* Signup Form */}
                    {activeTab === 'signup' && (
                        <form onSubmit={handleSignup} className="space-y-4 animate-fade-in">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Your Name</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                                    <input
                                        type="text"
                                        value={signupData.shopkeeperName}
                                        onChange={e => setSignupData({ ...signupData, shopkeeperName: e.target.value })}
                                        placeholder="e.g. Suresh Kumar"
                                        required
                                        className="input-field pl-10"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                                    <input
                                        type="email"
                                        value={signupData.email}
                                        onChange={e => setSignupData({ ...signupData, email: e.target.value })}
                                        placeholder="your@email.com"
                                        required
                                        className="input-field pl-10"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                                    <input
                                        type={showPass ? 'text' : 'password'}
                                        value={signupData.password}
                                        onChange={e => setSignupData({ ...signupData, password: e.target.value })}
                                        placeholder="Min 6 characters"
                                        required
                                        minLength={6}
                                        className="input-field pl-10 pr-10"
                                    />
                                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-900">
                                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Confirm Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                                    <input
                                        type={showPass ? 'text' : 'password'}
                                        value={signupData.confirmPassword}
                                        onChange={e => setSignupData({ ...signupData, confirmPassword: e.target.value })}
                                        placeholder="Re-enter password"
                                        required
                                        className="input-field pl-10 pr-10"
                                    />
                                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-900">
                                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                            <button type="submit" disabled={loading} className="btn-primary w-full">
                                {loading ? 'Creating Account...' : 'Create Account'}
                            </button>

                            <div className="relative my-4">
                                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
                                <div className="relative flex justify-center"><span className="bg-white px-3 text-slate-500 text-sm">or</span></div>
                            </div>

                            <button type="button" onClick={handleGoogleAuth} className="w-full bg-white hover:bg-slate-50 text-slate-900 font-semibold px-6 py-3 rounded-xl flex items-center justify-center gap-3 transition-all duration-200 hover:scale-105 border-2 border-slate-200 hover:border-slate-300 shadow-sm">
                                <svg className="w-5 h-5" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" /><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.36-8.16 2.36-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" /></svg>
                                Continue with Google
                            </button>

                            <p className="text-slate-500 text-xs text-center">
                                After signup, check your Gmail for a verification link before logging in.
                            </p>
                        </form>
                    )}
                </div>
            </div>
            
            {/* Forgot Password Modal */}
            {showForgotPassword && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 modal-backdrop">
                    <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 modal-content">
                        <h2 className="text-slate-900 font-bold text-xl mb-2">Reset Password</h2>
                        <p className="text-slate-600 text-sm mb-6">
                            Enter your email address and we'll send you a link to reset your password.
                        </p>
                        
                        <form onSubmit={handleForgotPassword} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                                    <input
                                        type="email"
                                        value={resetEmail}
                                        onChange={e => setResetEmail(e.target.value)}
                                        placeholder="your@email.com"
                                        required
                                        className="input-field pl-10"
                                        autoFocus
                                    />
                                </div>
                            </div>
                            
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForgotPassword(false);
                                        setResetEmail('');
                                    }}
                                    className="btn-secondary flex-1"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="btn-primary flex-1"
                                >
                                    {loading ? 'Sending...' : 'Send Reset Link'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
