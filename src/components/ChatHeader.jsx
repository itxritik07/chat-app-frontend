import { useState, useEffect, useRef } from "react";

const ChatHeader = ({ collaboratorCount, isOwner, isSelecting, onAddCollaborator, onViewCollaborators, onSelectChats }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef(null);

    // Close dropdown when clicking outside or pressing Escape
    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (!menuRef.current?.contains(e.target)) {
                setIsMenuOpen(false);
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setIsMenuOpen(false);
            }
        };

        document.addEventListener("click", handleOutsideClick);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("click", handleOutsideClick);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);


    return (
        <header className="flex w-full shrink-0 items-center gap-3 border-b border-gray-200 bg-white px-3 py-3">
            {/* Project chat icon */}
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-900 text-white">
                <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                </svg>
            </div>

            {/* Chat title and collaborator count */}
            <div className="min-w-0 flex-1">
                <h2 className="truncate text-sm font-semibold text-gray-900"> Project Chat</h2>
                <button
                    className="flex max-w-full items-center gap-1 text-xs text-gray-500 transition-colors hover:text-gray-900"
                    type="button"
                    onClick={onViewCollaborators}
                    title="View collaborators"
                >
                    <span className="truncate">
                        {collaboratorCount} {collaboratorCount === 1 ? "collaborator" : "collaborators"}
                    </span>
                    <svg
                        className="h-3 w-3 shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="m6 9 6 6 6-6" />
                    </svg>
                </button>
            </div>

            {/* Owner-only actions */}
            {isOwner && (
                <div className="flex shrink-0 items-center gap-1">
                    {/* Add collaborator button */}
                    <button
                        className="flex h-8 w-8 items-center justify-center rounded-md bg-gray-100 text-gray-700 transition-colors hover:bg-gray-200 active:scale-95"
                        type="button"
                        title="Add collaborator"
                        aria-label="Add collaborator"
                        onClick={onAddCollaborator}
                    >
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
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M19 8v6M16 11h6" />
                        </svg>
                    </button>
                    {/* Three-dot dropdown */}
                    <div className="relative" ref={menuRef}>
                        <button
                            type="button"
                            title="Chat options"
                            aria-label="Chat options"
                            aria-expanded={isMenuOpen}
                            onClick={() => setIsMenuOpen(prev => !prev)}
                            className="flex h-8 w-8 items-center justify-center rounded-md text-gray-600 transition-colors hover:bg-gray-100"
                        >
                            <svg
                                className="h-5 w-5"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                aria-hidden="true"
                            >
                                <circle cx="12" cy="5" r="1.7" />
                                <circle cx="12" cy="12" r="1.7" />
                                <circle cx="12" cy="19" r="1.7" />
                            </svg>
                        </button>
                        {/* Dropdown options */}
                        {isMenuOpen && (
                            <div className="absolute right-0 top-full z-30 mt-2 w-40 rounded-lg border border-gray-200 bg-white p-1 shadow-md">
                                <button
                                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                                    type="button"
                                    onClick={() => {
                                        setIsMenuOpen(false);
                                        onSelectChats();
                                    }}
                                >
                                    <svg
                                        className="h-4 w-4 shrink-0"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth={1.7}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <rect x="3" y="3" width="18" height="18" rx="3" />
                                        <path d="m7 12 3 3 7-7" />
                                    </svg>
                                    {isSelecting ? "Cancel selection" : "Select chats"}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
};

export default ChatHeader;