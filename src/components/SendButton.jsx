const SendButton = ({ disabled = false, sending = false }) => {

    return (
        <button
            type="submit"
            title="Send message"
            aria-label="Send message"
            disabled={disabled || sending}
            className=" flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-neutral-900
            text-white shadow-[0_4px_0_#737373] transition-all duration-150 enabled:hover:bg-neutral-700 enabled:active:translate-y-1 
            enabled:active:shadow-none disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 
            disabled:shadow-[0_4px_0_#d1d5db] motion-reduce:transition-none"
        >
            {sending ? (
                /* Loading spinner */
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" />
            ) : (
                /* Upward arrow */
                <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M12 19V5M5 12l7-7 7 7" />
                </svg>
            )}
        </button>
    );
};

export default SendButton;