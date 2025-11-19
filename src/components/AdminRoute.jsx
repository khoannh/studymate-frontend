import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from 'react-bootstrap';

const AdminRoute = ({ children }) => {
    const { user } = useAuth() || {};
    const navigate = useNavigate();
    const hasCheckedRef = useRef(false);

    const isAdmin = () => {
        if (!user || !user.role) return false;
        if (Array.isArray(user.role)) return user.role.includes('ROLE_ADMIN');
        if (typeof user.role === 'string') return user.role === 'ROLE_ADMIN';
        return false;
    };

    useEffect(() => {
        // Only check and redirect once user is loaded
        // Use ref to prevent multiple redirects
        if (hasCheckedRef.current) return;
        
        if (user === null) {
            // User is not logged in - wait a bit to see if user loads
            const timer = setTimeout(() => {
                if (!user) {
                    hasCheckedRef.current = true;
                    navigate('/');
                }
            }, 100);
            return () => clearTimeout(timer);
        }
        
        if (user && !isAdmin()) {
            // User is logged in but not admin
            hasCheckedRef.current = true;
            navigate('/');
        } else if (user && isAdmin()) {
            // User is admin, allow access
            hasCheckedRef.current = true;
        }
    }, [user, navigate]);

    // Show loading while checking
    if (!hasCheckedRef.current && user === null) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
                <Spinner animation="border" />
            </div>
        );
    }

    // If user is loaded but not admin, show nothing (will redirect)
    if (user && !isAdmin()) {
        return null;
    }

    // If user is admin, show children
    if (user && isAdmin()) {
        return children;
    }

    // Default: show loading
    return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
            <Spinner animation="border" />
        </div>
    );
};

export default AdminRoute;

