import { Navigate } from "react-router";
import { useAuth } from "../hooks/useAuth.js";


const ProtectedRoute = ({ children }) => {
    const { loading, isAuthenticated } = useAuth();

    if (loading) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-gray-50">
                <h1 className="flex items-center gap-3 text-sm font-medium text-gray-900">
                    <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-gray-700" aria-hidden="true" />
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