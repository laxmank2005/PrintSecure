import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import toast from 'react-hot-toast';

export default function RequireAuth({ children, requireVerified = false }) {
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const navigate = useNavigate();
    const currentPath = window.location.pathname;

    useEffect(() => {
        checkUser();
    }, []);

    async function checkUser() {
        try {
            const { data: { session } } = await supabase.auth.getSession();

            if (!session) {
                setLoading(false);
                return;
            }

            setUser(session.user);

            // Fetch profile
            const { data: profileData, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .single();

            if (error) throw error;
            setProfile(profileData);

            // Determine correct route
            const isProfileIncomplete = !profileData.shop_name || !profileData.business_license;
            const isNotVerified = !profileData.is_verified;
            
            // Only redirect if we're on the wrong page
            if (isProfileIncomplete) {
                // State 1: No profile → must be on complete-profile
                if (currentPath !== '/complete-profile') {
                    navigate('/complete-profile', { replace: true });
                }
            } else if (isNotVerified && requireVerified) {
                // State 2: Profile exists but not verified
                if (currentPath !== '/complete-profile') {
                    toast.error('Your shop is pending admin verification');
                    navigate('/complete-profile', { replace: true });
                }
            } else if (profileData.is_verified) {
                // State 3: Verified → should not be on complete-profile
                if (currentPath === '/complete-profile') {
                    navigate('/dashboard', { replace: true });
                }
            }

            setLoading(false);
        } catch (error) {
            console.error('Auth check error:', error);
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="spinner" />
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/auth" replace />;
    }

    return children;
}
