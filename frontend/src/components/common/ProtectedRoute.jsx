import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const ProtectedRoute = ({ adminOnly = false }) => {
    const { user, loading } = useContext(AuthContext);

    // Optional: show a loading spinner while checking auth
    if (loading) {
        return <div>Loading...</div>; // or return null
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (adminOnly && user.role !== 'admin') {
        return <Navigate to="/" replace />;
    }

    // ✅ Render the nested routes (Dashboard and its children)
    return <Outlet />;
};

export default ProtectedRoute;