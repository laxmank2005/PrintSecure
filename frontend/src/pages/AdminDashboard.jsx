import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import toast from 'react-hot-toast';
import { Shield, Check, X, LogOut, RefreshCw, User, Store, FileText, Clock, Search } from 'lucide-react';

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [profiles, setProfiles] = useState([]);
    const [allProfiles, setAllProfiles] = useState([]); // For stats calculation
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('pending');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchProfiles();
        fetchAllProfiles();
    }, [filter]);

    useEffect(() => {
        // Subscribe to profile changes for real-time updates
        const subscription = supabase
            .channel('admin-profiles-realtime')
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'profiles'
            }, (payload) => {
                console.log('Profile change detected:', payload);
                fetchAllProfiles();
                fetchProfiles();
            })
            .subscribe((status) => {
                console.log('Subscription status:', status);
            });

        return () => {
            console.log('Unsubscribing from profiles channel');
            subscription.unsubscribe();
        };
    }, [filter]); // Re-subscribe when filter changes

    async function fetchAllProfiles() {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .not('shop_name', 'is', null);
            
            if (error) {
                console.error('fetchAllProfiles error:', error);
                throw error;
            }
            setAllProfiles(data || []);
        } catch (e) {
            console.error('Failed to load all profiles:', e);
            toast.error('Failed to load statistics');
        }
    }

    async function fetchProfiles() {
        setLoading(true);
        try {
            let query = supabase
                .from('profiles')
                .select('*')
                .not('shop_name', 'is', null)
                .order('created_at', { ascending: false });

            if (filter === 'pending') query = query.eq('is_verified', false);
            if (filter === 'verified') query = query.eq('is_verified', true);

            const { data, error } = await query;
            if (error) throw error;
            
            setProfiles(data || []);
        } catch (e) {
            console.error('Fetch error:', e);
            toast.error('Failed to load profiles');
        } finally {
            setLoading(false);
        }
    }

    async function handleApprove(profileId, shopName) {
        try {
            const { error } = await supabase.from('profiles').update({ is_verified: true }).eq('id', profileId);
            if (error) throw error;
            toast.success(`✅ ${shopName} approved!`);
            fetchProfiles();
        } catch { toast.error('Approval failed'); }
    }

    async function handleReject(profileId, shopName) {
        if (!confirm(`Reject ${shopName}? Their is_verified will remain false.`)) return;
        toast(`${shopName} will remain in pending state.`);
    }

    async function handleRevoke(profileId, shopName) {
        if (!confirm(`Revoke verification for ${shopName}?`)) return;
        try {
            const { error } = await supabase.from('profiles').update({ is_verified: false }).eq('id', profileId);
            if (error) throw error;
            toast.success(`${shopName} verification revoked`);
            fetchProfiles();
        } catch { toast.error('Failed to revoke'); }
    }

    const timeAgo = (dateStr) => {
        const secs = Math.floor((Date.now() - new Date(dateStr)) / 1000);
        if (secs < 60) return `${secs}s ago`;
        if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
        if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
        return `${Math.floor(secs / 86400)}d ago`;
    };

    // Filter profiles based on search query
    const filteredProfiles = profiles.filter(p => {
        if (!searchQuery.trim()) return true;
        const query = searchQuery.toLowerCase();
        return (
            p.shop_name?.toLowerCase().includes(query) ||
            p.gst_number?.toLowerCase().includes(query) ||
            p.phone_number?.toLowerCase().includes(query) ||
            p.shop_address?.toLowerCase().includes(query) ||
            p.business_license?.toLowerCase().includes(query)
        );
    });

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center justify-center">
                        <Shield className="w-5 h-5 text-red-400" />
                    </div>
                    <div>
                        <h1 className="text-slate-900 font-bold">Admin Dashboard</h1>
                        <p className="text-slate-600 text-xs">PrintSecure Shop Verification</p>
                    </div>
                </div>
                <button onClick={() => { supabase.auth.signOut(); navigate('/'); }} className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors text-sm">
                    <LogOut className="w-4 h-4" />Sign Out
                </button>
            </div>

            <div className="max-w-6xl mx-auto p-6">
                {/* Search and Filter */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-6">
                    {/* Search Bar */}
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by shop name, GST, phone, or address..."
                            className="w-full bg-white border border-slate-200 text-slate-900 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent placeholder-slate-500 transition-all"
                        />
                    </div>

                    {/* Filter tabs */}
                    <div className="flex bg-white border border-slate-200 rounded-xl p-1 gap-1">
                        {[['pending', 'Pending'], ['verified', 'Verified'], ['all', 'All']].map(([val, label]) => (
                            <button
                                key={val}
                                onClick={() => setFilter(val)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === val ? 'bg-blue-600 text-slate-900' : 'text-slate-600 hover:text-slate-900'
                                    }`}
                            >{label}</button>
                        ))}
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1.5 text-emerald-400 text-xs">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            Live
                        </span>
                    </div>
                </div>

                {/* Stats - Compact */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                    {[
                        { label: 'Pending Review', value: allProfiles.filter(p => !p.is_verified).length, color: 'yellow' },
                        { label: 'Verified Shops', value: allProfiles.filter(p => p.is_verified).length, color: 'emerald' },
                        { label: 'Total Registered', value: allProfiles.length, color: 'cyan' },
                    ].map(({ label, value, color }) => (
                        <div key={label} className="bg-white/50 border border-slate-200 rounded-lg p-3 text-center animate-fade-in">
                            <div className={`text-2xl font-bold text-${color}-400 mb-0.5`}>{loading ? '—' : value}</div>
                            <div className="text-slate-600 text-xs">{label}</div>
                        </div>
                    ))}
                </div>

                {/* Table */}
                {loading ? (
                    <div className="flex items-center justify-center py-20"><div className="spinner" /></div>
                ) : filteredProfiles.length === 0 ? (
                    <div className="card text-center py-16">
                        <Store className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                        <p className="text-slate-900 font-semibold mb-1">
                            {searchQuery ? 'No results found' : 'No shops found'}
                        </p>
                        <p className="text-slate-600 text-sm">
                            {searchQuery 
                                ? `No shops match "${searchQuery}"`
                                : `No ${filter === 'all' ? '' : filter} shop registrations.`
                            }
                        </p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {filteredProfiles.map(p => (
                            <div key={p.id} className="bg-white/50 border border-slate-200 rounded-lg p-4">
                                <div className="flex items-start justify-between gap-4">
                                    {/* Left side - Shop info */}
                                    <div className="flex items-start gap-3 flex-1 min-w-0">
                                        <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                                            {p.avatar_url ? (
                                                <img src={p.avatar_url} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <User className="w-5 h-5 text-slate-600" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap mb-2">
                                                <span className="text-slate-900 font-semibold">{p.shop_name}</span>
                                                {p.is_verified
                                                    ? <span className="badge-verified text-xs">✓ Verified</span>
                                                    : <span className="badge-pending text-xs">Pending</span>
                                                }
                                            </div>
                                            
                                            {/* Compact Details Grid */}
                                            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-1.5 text-xs">
                                                {p.gst_number && (
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-slate-500">GST:</span>
                                                        <span className="text-slate-900 font-mono">{p.gst_number}</span>
                                                    </div>
                                                )}
                                                {p.phone_number && (
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-slate-500">Phone:</span>
                                                        <span className="text-slate-900">{p.phone_number}</span>
                                                    </div>
                                                )}
                                                {p.business_license && (
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-slate-500">License:</span>
                                                        <span className="text-slate-900 truncate">{p.business_license}</span>
                                                    </div>
                                                )}
                                                <div className="flex items-center gap-1.5">
                                                    <Clock className="w-3 h-3 text-slate-500" />
                                                    <span className="text-slate-600">{timeAgo(p.created_at)}</span>
                                                </div>
                                            </div>

                                            {p.shop_address && (
                                                <div className="mt-1.5 text-xs text-slate-600 truncate">
                                                    📍 {p.shop_address}
                                                </div>
                                            )}

                                            {/* GST Certificate */}
                                            {p.gst_certificate_url && (
                                                <div className="mt-2">
                                                    <a
                                                        href={p.gst_certificate_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1.5 bg-blue-600/10 text-blue-600 border border-cyan-500/20 px-2.5 py-1 rounded-lg text-xs hover:bg-blue-600/20 transition-all"
                                                    >
                                                        <FileText className="w-3 h-3" />
                                                        View Certificate
                                                    </a>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right side - Actions */}
                                    <div className="flex flex-col gap-1.5 flex-shrink-0">
                                        {!p.is_verified ? (
                                            <>
                                                <button
                                                    onClick={() => handleApprove(p.id, p.shop_name)}
                                                    className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-emerald-500/20 transition-all whitespace-nowrap"
                                                >
                                                    <Check className="w-3 h-3" />Approve
                                                </button>
                                                <button
                                                    onClick={() => handleReject(p.id, p.shop_name)}
                                                    className="flex items-center gap-1 bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-red-500/20 transition-all whitespace-nowrap"
                                                >
                                                    <X className="w-3 h-3" />Reject
                                                </button>
                                            </>
                                        ) : (
                                            <button
                                                onClick={() => handleRevoke(p.id, p.shop_name)}
                                                className="flex items-center gap-1 bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-red-500/20 transition-all whitespace-nowrap"
                                            >
                                                <X className="w-3 h-3" />Revoke
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
