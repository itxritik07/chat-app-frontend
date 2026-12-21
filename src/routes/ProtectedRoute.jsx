import { Navigate } from "react-router";
import { useAuth } from "../hooks/useAuth.js";


const ProtectedRoute = ({ children }) => {
    const { loading, isAuthenticated } = useAuth();

    if (loading) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-white">
                <h1 className="text-lg font-medium text-blue-600 animate-pulse">
                    Loading...
                </h1>
            </main>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default ProtectedRoute;