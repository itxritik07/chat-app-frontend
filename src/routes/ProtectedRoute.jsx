import { Navigate } from "react-router";
import { useAuth } from "../hooks/useAuth.js";


const ProtectedRoute = ({ children }) => {
    const { loading, isAuthenticated } = useAuth();

    if (loading) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-slate-950">
                <h1 className="flex items-center gap-3 text-sm font-medium text-emerald-400"><span className="loading loading-spinner loading-sm" aria-hidden="true" />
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