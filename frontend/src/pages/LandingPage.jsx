import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Shield, QrCode, CheckCircle, Zap, Lock, Trash2, ChevronRight, FileText } from 'lucide-react';
import LanguageSelector from '../components/LanguageSelector';
import Logo from '../components/Logo';
import BlurText from '../components/BlurText';
import CountUp from '../components/CountUp';
import GlareHover from '../components/GlareHover';
import api from '../utils/api';

function StatCounter({ value, label }) {
    return (
        <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">
                <CountUp 
                    to={value} 
                    duration={2.5}
                    separator=","
                />
                +
            </div>
            <div className="text-slate-600 text-sm">{label}</div>
        </div>
    );
}

export default function LandingPage() {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [stats, setStats] = useState({ totalFilesProtected: 0, totalBytesProtected: 0 });

    useEffect(() => {
        fetchStats();
    }, []);

    async function fetchStats() {
        try {
            const { data } = await api.get('/api/documents/stats');
            if (data.success) setStats(data.stats);
        } catch {
            // silently fail
        }
    }

    const features = [
        {
            icon: <QrCode className="w-6 h-6" />,
            title: 'Permanent QR Code',
            desc: 'Each shop gets a unique QR like GPay — scan once, print forever. No app download required.'
        },
        {
            icon: <Zap className="w-6 h-6" />,
            title: 'Real-Time Queue',
            desc: 'Documents appear in the shopkeeper\'s dashboard instantly via Supabase Realtime — zero refresh.'
        },
        {
            icon: <Trash2 className="w-6 h-6" />,
            title: 'Auto-Delete in 5 Seconds',
            desc: 'After printing, your document is permanently deleted with a live countdown. Zero data retention.'
        },
        {
            icon: <Lock className="w-6 h-6" />,
            title: 'One-Time View Only',
            desc: 'Documents lock after first preview. No screenshots, no downloads — canvas-only rendering.'
        },
        {
            icon: <CheckCircle className="w-6 h-6" />,
            title: 'Verified Shops Only',
            desc: 'Every print shop goes through admin verification. Only trusted partners can receive your documents.'
        },
        {
            icon: <Shield className="w-6 h-6" />,
            title: 'Zero Customer Login',
            desc: 'Customers never create accounts. Scan QR → upload → done. Maximum privacy, minimum friction.'
        }
    ];

    const steps = [
        { step: '01', title: 'Scan QR Code', desc: 'Every verified print shop has a permanent QR display. Scan with your phone.' },
        { step: '02', title: 'Upload Files', desc: 'Select documents, set print preferences (copies, color, double-sided) per file.' },
        { step: '03', title: 'Auto-Delete', desc: 'After printing, your document deletes automatically in 5 seconds. Guaranteed.' }
    ];

    return (
        <div className="min-h-screen bg-white">
            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 border-b border-slate-200/60 bg-white/80 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-20">
                        <Logo size="lg" showText={true} />
                        <div className="flex items-center gap-6">
                            <a href="#features" className="text-slate-600 hover:text-slate-900 transition-colors text-sm font-medium hidden sm:block">
                                {t('nav.features')}
                            </a>
                            <a href="#how-it-works" className="text-slate-600 hover:text-slate-900 transition-colors text-sm font-medium hidden sm:block">
                                {t('nav.howItWorks')}
                            </a>
                            <LanguageSelector />
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="pt-24 pb-16 px-4 relative overflow-hidden">
                {/* Background glow */}
                <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-3xl pointer-events-none animate-pulse-slow" />

                <div className="max-w-4xl mx-auto text-center relative">
                    <div className="inline-flex items-center gap-2 bg-blue-600/10 border border-blue-500/20 text-blue-600 px-3 py-1.5 rounded-full text-xs font-medium mb-6 animate-fade-in">
                        <Shield className="w-3.5 h-3.5" />
                        {t('app.tagline')}
                    </div>

                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 mb-5 leading-tight animate-fade-in stagger-1">
                        <span className="block">Print Documents</span>
                        <span className="block bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent mt-2">
                            Without the Risk !
                        </span>
                    </h1>

                    <p className="text-lg text-slate-600 mb-8 max-w-2xl mx-auto leading-relaxed animate-fade-in stagger-2">
                        {t('hero.description', { seconds: 5 })}
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 animate-fade-in stagger-3">
                        <GlareHover
                            width="auto"
                            height="auto"
                            background="transparent"
                            borderRadius="12px"
                            borderColor="transparent"
                            glareColor="#ffffff"
                            glareOpacity={0.4}
                            glareAngle={-45}
                            glareSize={200}
                            transitionDuration={800}
                            className="border-0"
                        >
                            <button
                                onClick={() => navigate('/auth?tab=signup')}
                                className="btn-primary px-6 py-3 flex items-center gap-2"
                            >
                                {t('hero.registerShop')}
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </GlareHover>
                        
                        <button
                            onClick={() => navigate('/auth')}
                            className="btn-secondary px-6 py-3"
                        >
                            {t('hero.shopLogin')}
                        </button>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-12 border-y border-slate-200">
                <div className="max-w-5xl mx-auto px-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <StatCounter value={stats.totalFilesProtected} label="Documents Protected" />
                        <StatCounter value={Math.round((stats.totalBytesProtected || 0) / 1024 / 1024)} label="MB of Data Secured" />
                        <StatCounter value={0} label="Data Leaks Ever" />
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section id="how-it-works" className="py-16 px-4">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-slate-900 mb-3">How It Works</h2>
                        <p className="text-slate-600">Three steps. Zero data retained.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {steps.map((s, idx) => (
                            <div key={s.step} className={`card-hover text-center animate-fade-in stagger-${idx + 1}`}>
                                <div className="text-5xl font-black text-blue-600/20 mb-4">{s.step}</div>
                                <h3 className="text-xl font-semibold text-slate-900 mb-3">{s.title}</h3>
                                <p className="text-slate-600 leading-relaxed">{s.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section id="features" className="py-16 px-4 bg-white/20">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold text-slate-900 mb-4">Built for Privacy</h2>
                        <p className="text-slate-600 text-lg">Every feature designed to protect your customers.</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((f, idx) => (
                            <div key={f.title} className={`card-hover animate-scale-in stagger-${(idx % 6) + 1}`}>
                                <div className="w-12 h-12 bg-blue-600/10 border border-blue-500/20 rounded-xl flex items-center justify-center text-blue-600 mb-4 transition-transform duration-300 group-hover:scale-110">
                                    {f.icon}
                                </div>
                                <h3 className="text-lg font-semibold text-slate-900 mb-2">{f.title}</h3>
                                <p className="text-slate-600 text-sm leading-relaxed">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-4">
                <div className="max-w-3xl mx-auto text-center">
                    <div className="glass-card animate-fade-in">
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <QrCode className="w-8 h-8 text-white" />
                        </div>
                        <h2 className="text-3xl font-bold text-slate-900 mb-4">Ready to Print Securely?</h2>
                        <p className="text-slate-600 mb-8">
                            Register your print shop for free. Get a permanent QR code like GPay.
                            Start accepting secure print jobs in minutes.
                        </p>
                        <button
                            onClick={() => navigate('/auth?tab=signup')}
                            className="btn-primary text-lg px-10 py-4"
                        >
                            Get Your QR Code — Free
                        </button>
                    </div>
                </div>
            </section>

            {/* Contact/Support Section */}
            <section className="py-20 px-4 bg-white/30">
                <div className="max-w-3xl mx-auto text-center">
                    <h2 className="text-3xl font-bold text-slate-900 mb-4">Need Help?</h2>
                    <p className="text-slate-600 text-lg mb-12">
                        Have questions or need assistance? We're here to help.
                    </p>

                    {/* Email Support Card */}
                    <div className="bg-white/50 border border-slate-200 rounded-xl p-8 hover:border-blue-500/40 transition-all max-w-md mx-auto mb-12 animate-fade-in">
                        <div className="w-16 h-16 bg-blue-600/10 border border-blue-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <h3 className="text-slate-900 font-semibold text-xl mb-2">Email Support</h3>
                        <p className="text-slate-600 text-sm mb-4">Get help via email - We typically respond within 24 hours</p>
                        <a 
                            href="mailto:support@printsecurely.com" 
                            className="inline-flex items-center gap-2 bg-blue-600/10 text-blue-600 border border-blue-500/20 px-6 py-3 rounded-lg hover:bg-blue-600/20 transition-all font-medium"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            support@printsecurely.com
                        </a>
                    </div>


                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-slate-200 py-8 px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex flex-col items-center md:items-start gap-2">
                            <Logo size="lg" showText={true} className="text-slate-600" />
                            <div className="flex items-center gap-2 text-slate-500 text-xs">
                                <FileText className="w-3 h-3" />
                                Documents auto-delete · Zero data retention
                            </div>
                        </div>
                        
                        <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
                            <a href="#features" className="text-slate-600 hover:text-slate-900 transition-colors">Features</a>
                            <a href="#how-it-works" className="text-slate-600 hover:text-slate-900 transition-colors">How It Works</a>
                            <a href="mailto:support@printsecurely.com" className="text-slate-600 hover:text-slate-900 transition-colors">Contact</a>
                            <button 
                                onClick={() => navigate('/auth')}
                                className="text-slate-600 hover:text-slate-900 transition-colors"
                            >
                                Login
                            </button>
                        </div>
                    </div>
                    
                    <div className="mt-6 pt-6 border-t border-slate-200 text-center text-slate-500 text-xs">
                        © {new Date().getFullYear()} PrintSecurely. All rights reserved. | Privacy-First Document Printing
                    </div>
                </div>
            </footer>
        </div>
    );
}
