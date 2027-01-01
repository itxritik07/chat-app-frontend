const DeleteButton = ({
    onClick,
    disabled = false,
    deleting = false
}) => {

    return (
        <button
            className="animated-delete relative flex h-[34px] w-[34px] shrink-0 flex-col items-center justify-center overflow-hidden rounded-full border border-neutral-800 bg-neutral-900 text-white transition-all duration-300 enabled:hover:bg-neutral-700 enabled:active:scale-90 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-200 disabled:text-gray-400"
            type="button"
            title="Delete selected messages"
            aria-label={deleting
                ? "Deleting messages"
                : "Delete selected messages"}
            onClick={onClick}
            disabled={disabled || deleting}
        >
            {deleting ? (
                /* Loading spinner */
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
                <>
                    {/* Animated bin lid */}
                    <svg
                        className="bin-top z-20 w-4"
                        viewBox="0 0 39 9"
                        fill="none"
                        stroke="currentColor"
                        aria-hidden="true"
                    >
                        <path
                            strokeWidth={4}
                            d="M0 7H39"
                        />
                        <path
                            strokeWidth={3}
                            d="M12 2H27"
                        />
                    </svg>
                    {/* Bin body */}
                    <svg
                        className="z-20 w-3.25"
                        viewBox="0 0 33 39"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={4}
                        aria-hidden="true"
                    >
                        <path d="M2 1V34Q2 37 5 37H28Q31 37 31 34V1" />
                        <path d="M12 6V29M21 6V29" />
                    </svg>
                    {/* Animated garbage */}
                    <svg
                        className="bin-garbage absolute z-10 w-2.5 opacity-0"
                        viewBox="0 0 89 80"
                        fill="currentColor"
                        aria-hidden="true"
                    >
                        <path d="M20.5 10.5L37.5 15.5L42.5 11.5L51.5 12.5L68.75 0L72 11.5L79.5 12.5H88.5L87 22L68.75 31.5L75.5 25L86 26L87 35.5L77.5 48L70.5 49.5L80 50L77.5 71.5L63.5 58.5L53.5 68.5L65.5 70.5L45.5 73L35.5 79.5L28 67L16 63L12 51.5L0 48L16 25L22.5 17Z" />
                    </svg>
                </>
            )}
        </button>
    );
};

export default DeleteButton;