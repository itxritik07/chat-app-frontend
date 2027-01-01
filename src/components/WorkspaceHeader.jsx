const WorkspaceHeader = ({ status, isRunning, changed, saving, formatting, canFormat, hasFiles, onFormat, onSave, onRun, onStop }) => {
    const buttonClass = ` flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-b-3 px-3 py-1.5 
    text-xs font-medium transition-all duration-200 enabled:active:translate-y-0.5 enabled:active:scale-95 
    disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400 motion-reduce:transition-none `;
    const secondaryClass = ` border-gray-300 border-b-gray-400 bg-white text-gray-700 enabled:hover:bg-gray-100 `;
    const primaryClass = ` border-neutral-900 border-b-neutral-500 bg-neutral-900 text-white enabled:hover:bg-neutral-700 `;


    return (
        <header className="flex w-full shrink-0 flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-white px-3 py-2">
            {/* Workspace title */}
            <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-900 text-white">
                    <svg
                        className="h-4.5 w-4.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.7}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <rect x="3" y="4" width="18" height="16" rx="2" />
                        <path d="M9 4v16M9 13h12" />
                    </svg>
                </div>
                <h2 className="text-sm font-semibold text-gray-900"> Workspace </h2>
            </div>
            {/* Workspace actions */}
            <div className="flex flex-wrap items-center gap-2">
                {/* Execution status */}
                <div
                    className="mr-1 flex items-center gap-1.5"
                    aria-live="polite"
                >
                    <span
                        className={`h-2 w-2 shrink-0 rounded-full 
                            ${isRunning ? "animate-pulse bg-neutral-700 motion-reduce:animate-none" : "bg-gray-400"}
                        `}
                    />
                    <span className="text-xs text-gray-500"> {status || "Idle"} </span>
                </div>
                {/* Format Code button */}
                <button
                    className={`${buttonClass} ${secondaryClass}`}
                    type="button"
                    title="Format code"
                    onClick={onFormat}
                    disabled={!canFormat || formatting || saving}
                >
                    {formatting ? (
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    ) : (

                        <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.8}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="m8 6-6 6 6 6" />
                            <path d="m16 6 6 6-6 6" />
                            <path d="m14 4-4 16" />
                        </svg>
                    )}
                    {formatting ? "Formatting..." : "Format"}
                </button>
                {/* Save button */}
                <button
                    className={`${buttonClass} ${secondaryClass}`}
                    type="button"
                    title="Save changes"
                    onClick={onSave}
                    disabled={!changed || saving || formatting}
                >
                    {saving ? (
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    ) : (
                        <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.7}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12l4 4v12a2 2 0 0 1-2 2Z" />
                            <path d="M7 3v6h10V3" />
                            <path d="M7 21v-8h10v8" />
                        </svg>

                    )}
                    {saving ? "Saving..." : "Save"}
                </button>
                {/* Run and Stop buttons */}
                {isRunning ? (
                    <button
                        className={`${buttonClass} ${secondaryClass}`}
                        type="button"
                        title="Stop project"
                        onClick={onStop}
                    >
                        <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                        >
                            <rect x="5" y="5" width="14" height="14" rx="2" />
                        </svg>
                        Stop
                    </button>
                ) : (
                    <button
                        className={`${buttonClass} ${primaryClass}`}
                        type="button"
                        title="Run project"
                        onClick={onRun}
                        disabled={!hasFiles || saving || formatting}
                    >
                        <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                        >
                            <path d="m7 4 14 8-14 8Z" />
                        </svg>
                        Run
                    </button>
                )}
            </div>
        </header>
    );
};

export default WorkspaceHeader;