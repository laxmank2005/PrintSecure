import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import toast from 'react-hot-toast';

export default function AuthCallback() {
    const navigate = useNavigate();

    useEffect(() => {
        handleCallback();
    }, []);

    async function handleCallback() {
        try {
            // Get session from URL hash/query (Supabase auto-handles this)
            const { data: { session }, error } = await supabase.auth.getSession();

            if (error) throw error;

            if (session) {
                toast.success('Email verified successfully! ✅');
                navigate('/dashboard');
            } else {
                navigate('/auth');
            }
        } catch (error) {
            console.error('Auth callback error:', error);
            toast.error('Verification failed. Please try again.');
            navigate('/auth');
        }
    }

    return (
        <div className="min-h-screen bg-white flex items-center justify-center">
            <div className="text-center">
                <div className="spinner mx-auto mb-4" />
                <p className="text-slate-600">Completing authentication...</p>
            </div>
        </div>
    );
}
