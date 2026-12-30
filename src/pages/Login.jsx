// Emerald Night: solid surfaces and emerald accents.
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
        <main className="min-h-screen flex items-center justify-center px-4 py-10">

            <div className="w-full max-w-md">

                {/* Heading */}
                <div className="text-center mb-8">

                    <h1 className="text-3xl font-bold text-emerald-400">
                        ChatApp
                    </h1>

                    <h2 className="text-2xl font-semibold text-slate-100 mt-4">
                        Welcome back
                    </h2>

                    <p className="text-sm text-slate-400 mt-2">
                        Login to continue to ChatApp
                    </p>

                </div>


                {/* Login Container */}
                <div className="rounded-2xl border border-[#29443e] bg-base-100 p-6 sm:p-8 shadow-sm">

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Error Message */}
                        {error && (
                            <div
                                role="alert"
                                className="rounded-lg border border-red-800 bg-red-950 px-4 py-3 text-sm text-red-400"
                            >
                                {error}
                            </div>
                        )}


                        {/* Email */}
                        <div className="flex flex-col gap-2">

                            <label htmlFor="email" className="text-sm font-medium text-slate-300">
                                Email
                            </label>

                            <input
                                className="input input-bordered w-full"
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

                            <label htmlFor="password" className="text-sm font-medium text-slate-300">
                                Password
                            </label>

                            <div className="relative">

                                <input
                                    className="input input-bordered w-full pl-4 pr-12"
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
                                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-400 hover:text-emerald-400 cursor-pointer"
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
                            className="btn btn-primary   w-full"
                        >
                            {loading ? "Please wait..." : "Login"}
                        </button>

                    </form>


                    {/* Register Link */}
                    <div className="border-t border-[#29443e] mt-6 pt-6">

                        <p className="text-center text-sm text-slate-400">
                            Don't have an account?{" "}

                            <Link
                                to="/register"
                                className="font-semibold text-emerald-400 hover:underline"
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