import { useNavigate, Link } from "react-router";
import { useAuth } from "../hooks/useAuth.js"
import { useState } from "react";


const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    const navigate = useNavigate();
    const { loading, handleLogin } = useAuth();


    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            await handleLogin({ email, password });
            navigate("/");
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        }
    };


    return (
        <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-10">

            <div className="w-full max-w-md">

                {/* Heading */}
                <div className="text-center mb-8">

                    <h1 className="text-3xl font-bold text-blue-600">
                        ChatApp
                    </h1>

                    <h2 className="text-2xl font-semibold text-gray-900 mt-4">
                        Welcome back
                    </h2>

                    <p className="text-sm text-gray-500 mt-2">
                        Login to continue to ChatApp
                    </p>

                </div>


                {/* Login Container */}
                <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm">

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Error Message */}
                        {error && (
                            <div
                                role="alert"
                                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                            >
                                {error}
                            </div>
                        )}


                        {/* Email */}
                        <div className="flex flex-col gap-2">

                            <label htmlFor="email" className="text-sm font-medium text-gray-700">
                                Email
                            </label>

                            <input
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                type="email"
                                id="email"
                                name="email"
                                placeholder="Enter email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="email"
                                required
                            />

                        </div>


                        {/* Password */}
                        <div className="flex flex-col gap-2">

                            <label htmlFor="password" className="text-sm font-medium text-gray-700">
                                Password
                            </label>

                            <div className="relative">

                                <input
                                    className="w-full rounded-lg border border-gray-300 py-3 pl-4 pr-12 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    name="password"
                                    placeholder="Enter password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-gray-500 hover:text-blue-600 cursor-pointer"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >

                                    <svg
                                        className="w-5 h-5"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12z" />
                                        <circle cx="12" cy="12" r="3" />

                                        {showPassword && (
                                            <path d="M3 3l18 18" />
                                        )}
                                    </svg>

                                </button>

                            </div>

                        </div>


                        {/* Login Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading ? "Please wait..." : "Login"}
                        </button>

                    </form>


                    {/* Register Link */}
                    <div className="border-t border-gray-200 mt-6 pt-6">

                        <p className="text-center text-sm text-gray-500">
                            Don't have an account?{" "}

                            <Link
                                to="/register"
                                className="font-semibold text-blue-600 hover:underline"
                            >
                                Register
                            </Link>
                        </p>

                    </div>

                </div>

            </div>

        </main>
    );
};

export default Login;