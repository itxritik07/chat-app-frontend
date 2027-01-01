const LogoutButton = ({ onClick, disabled = false }) => {

    return (
        <button
            className="group relative flex h-8.5 w-8.5 shrink-0 items-center overflow-hidden rounded-full 
            border border-gray-200 bg-white text-gray-900 transition-all duration-300 hover:w-25
            hover:bg-gray-900 hover:text-white focus-visible:w-25 focus-visible:bg-gray-900 
            focus-visible:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-label="Logout"
        >
            {/* Logout icon */}
            <span className="flex h-full w-8.5 shrink-0 items-center justify-center">
                <svg
                    viewBox="0 0 512 512"
                    fill="currentColor"
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                >
                    <path d="M377.9 105.9L500.7 228.7c7.2 7.2 11.3 17.1 11.3 27.3s-4.1 20.1-11.3 27.3L377.9 406.1c-6.4 6.4-15 9.9-24 9.9c-18.7 0-33.9-15.2-33.9-33.9l0-62.1-128 0c-17.7 0-32-14.3-32-32l0-64c0-17.7 14.3-32 32-32l128 0 0-62.1c0-18.7 15.2-33.9 33.9-33.9c9 0 17.6 3.6 24 9.9zM160 96L96 96c-17.7 0-32 14.3-32 32l0 256c0 17.7 14.3 32 32 32l64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-64 0c-53 0-96-43-96-96L0 128C0 75 43 32 96 32l64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32z" />
                </svg>
            </span>
            {/* Text appears on hover */}
            <span className="whitespace-nowrap pr-3 text-xs font-medium opacity-0 transition-opacity duration-300 
            group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
                Logout
            </span>
        </button>
    );
};

export default LogoutButton;