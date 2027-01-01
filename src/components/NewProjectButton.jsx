const NewProjectButton = ({ onClick, disabled = false }) => {

    return (
        <button
            className="flex shrink-0 items-center justify-center gap-1 rounded-full border-b-3 border-neutral-600 
            bg-neutral-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-300
            hover:bg-gray-800 active:-rotate-5 active:scale-95 active:duration-0 disabled:cursor-not-allowed 
            disabled:opacity-50 motion-reduce:transform-none motion-reduce:transition-none "
            type="button"
            title="Create new project"
            onClick={onClick}
            disabled={disabled}
        >
            {/* Plus icon */}
            <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
            >
                <path d="M11 11V5h2v6h6v2h-6v6h-2v-6H5v-2z" />  
            </svg>
            {/* Button text */}
            <span>New Project</span>
        </button>
    );
};

export default NewProjectButton;