const Logo = () => {
    return (
        <div className="flex items-center gap-2.5">
            {/* ChatApp icon */}
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-900 text-white">
                <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8
                        8.5 8.5 0 0 1-7.6 4.7
                        8.38 8.38 0 0 1-3.8-.9
                        L3 21l1.9-5.7
                        a8.38 8.38 0 0 1-.9-3.8
                        8.5 8.5 0 0 1 4.7-7.6
                        8.38 8.38 0 0 1 3.8-.9h.5
                        a8.48 8.48 0 0 1 8 8v.5Z"
                    />
                </svg>
            </div>
            {/* Brand name */}
            <h1 className="text-xl font-semibold tracking-tight text-neutral-900"> ChatApp </h1>
        </div>
    );
};

export default Logo;