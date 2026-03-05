import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

// Add your admin email(s) here
const ADMIN_EMAILS = [
    'admin@printsecurely.com',
    'laxman@printsecurely.com'
];

export default function RoleGuard({ children, role }) {
    const [loading, setLoading] = useState(true);
    const [isAuthorized, setIsAuthorized] = useState(false);

    useEffect(() => {
        checkRole();
    }, []);

    async function checkRole() {
        try {
            const { data: { session } } = await supabase.auth.getSession();

            if (!session) {
                setLoading(false);
                return;
            }

            if (role === 'admin') {
                const isAdmin = ADMIN_EMAILS.includes(session.user.email);
                setIsAuthorized(isAdmin);
            }

            setLoading(false);
        } catch (error) {
            console.error('Role check error:', error);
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

    if (!isAuthorized) {
        return <Navigate to="/" />;
    }

    return children;
}
