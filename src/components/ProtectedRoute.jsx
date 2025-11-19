import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from 'react-bootstrap';

const ProtectedRoute = ({ children }) => {
    const { user } = useAuth() || {};
    const navigate = useNavigate();

    useEffect(() => {
        // Redirect to login if user is not logged in
        if (user === null) {
            // Wait a bit to see if user loads from localStorage
            const timer = setTimeout(() => {
                if (!user) {
                    navigate('/login');
                }
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [user, navigate]);

    // Show loading while checking
    if (user === null) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
                <Spinner animation="border" />
            </div>
        );
    }

    // If user is logged in, show children
    if (user) {
        return children;
    }

    // Default: show loading
    return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
            <Spinner animation="border" />
        </div>
    );
};

export default ProtectedRoute;

