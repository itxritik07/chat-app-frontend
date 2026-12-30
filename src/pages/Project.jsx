// Emerald Night: solid surfaces and emerald accents.
import { Group, Panel, Separator } from "react-resizable-panels";
import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router";
import { useProject } from "../hooks/useProject.js";
import { useUser } from "../hooks/useUser.js";
import { useProjectChat } from "../hooks/useProjectChat.js";
import { useAuth } from "../hooks/useAuth.js";
import Markdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";

import ProjectWorkspace from "../components/ProjectWorkspace.jsx";


const Project = () => {
    const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [message, setMessage] = useState("");
    const [isSelecting, setIsSelecting] = useState(false);
    const [selectedMessageIds, setSelectedMessageIds] = useState([]);
    const [sending, setSending] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const messageBox = useRef(null);
    const messageInput = useRef(null);


    const [selectedUserIds, setSelectedUserIds] = useState([]);
    const [error, setError] = useState("");
    const [projectError, setProjectError] = useState("");
    const { user } = useAuth();

    const navigate = useNavigate();

    const {
        project,
        setProject,
        loading: projectLoading,
        fetchProjectById,
        handleAddUsersToProject,
        handleUpdateFileTree
    } = useProject();

    const {
        users,
        loading: usersLoading,
        fetchUsers
    } = useUser();

    const { projectId } = useParams();

    // Use the currently opened project's data
    const currentProject = project?._id === projectId ? project : null;

    // Grow the composer as the message wraps, up to 120px.
    useEffect(() => {
        const input = messageInput.current;
        if (!input) return;

        const resize = () => {
            input.style.height = "auto";
            input.style.height = `${Math.min(input.scrollHeight, 120)}px`;
        };

        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(input.parentElement);
        return () => observer.disconnect();
    }, [message, !!currentProject]);

    const collaborators = currentProject?.users || [];
    const fileTree = currentProject?.fileTree || {};

    // Exclude existing collaborators
    const availableUsers = users.filter(user =>
        !collaborators.some(member => member._id === user._id)
    );


    // Fetch project details
    useEffect(() => {

        if (!projectId) {
            navigate("/", { replace: true });
            return;
        }

        setProjectError("");

        const loadProject = async () => {
            try {
                await fetchProjectById(projectId);
            }
            catch (error) {
                setProjectError(
                    error.response?.data?.message ||
                    "Failed to fetch project"
                );
            }
        };

        loadProject();

    }, [projectId]);


    // Persistent chat and live Socket.IO updates.
    const {
        messages,
        isConnected,
        historyLoading,
        chatError,
        setChatError,
        sendChatMessage,
        deleteChats
    } = useProjectChat(projectId, !!currentProject, setProject);

    const isOwner = !!currentProject?.owner &&
        String(currentProject.owner) === String(user?._id || user?.id);

    const selectedIds = selectedMessageIds.filter(id =>
        messages.some(msg => msg._id === id)
    );

    const selectAll = messages.length > 0 && selectedIds.length === messages.length;

    useEffect(() => {
        setMessage("");
        setIsSelecting(false);
        setSelectedMessageIds([]);
        setIsModalOpen(false);
        setIsSidePanelOpen(false);
    }, [projectId]);

    const toggleMessageSelection = (id) => {
        setSelectedMessageIds(prev =>
            prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
        );
    };

    const cancelSelection = () => {
        setSelectedMessageIds([]);
        setIsSelecting(false);
    };

    const handleDeleteChats = async () => {
        if (!isOwner || !selectedIds.length || deleting || !isConnected) return;

        if (!window.confirm(`Delete ${selectedIds.length} selected chat message(s) for everyone?`)) {
            return;
        }

        setDeleting(true);
        setChatError("");

        try {
            await deleteChats(selectedIds);
            cancelSelection();
        }
        catch (error) {
            setChatError(error.message);
        }
        finally {
            setDeleting(false);
        }
    };


    // Automatically scroll to the latest message
    useEffect(() => {
        if (messageBox.current) {
            messageBox.current.scrollTop = messageBox.current.scrollHeight;
        }
    }, [messages, currentProject]);


    // Send a message and wait for it to be saved in MongoDB.
    const handleSendMessage = async (e) => {
        e.preventDefault();

        const text = message.trim();
        if (!text || text.length > 4000 || !isConnected || !user || sending) return;

        setSending(true);
        setChatError("");

        try {
            await sendChatMessage(text);
            setMessage("");
        }
        catch (error) {
            setChatError(error.message);
        }
        finally {
            setSending(false);
        }
    };


    // Open Add Collaborators modal and fetch users
    const openCollaboratorModal = async () => {
        if (!isOwner) return;

        setError("");
        setSelectedUserIds([]);
        setIsModalOpen(true);

        try {
            await fetchUsers();
        }
        catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to fetch users"
            );
        }
    };


    // Close Add Collaborators modal
    const closeCollaboratorModal = () => {
        setIsModalOpen(false);
        setSelectedUserIds([]);
        setError("");
    };


    // Select or unselect a user
    const handleUserClick = (userId) => {

        if (selectedUserIds.includes(userId)) {
            setSelectedUserIds(
                selectedUserIds.filter(id => id !== userId)
            );
        }
        else {
            setSelectedUserIds([...selectedUserIds, userId]);
        }
    };


    // Add selected users to project
    const addCollaborators = async () => {
        if (!isOwner) return;

        setError("");

        if (selectedUserIds.length === 0) {
            setError("Please select at least one user");
            return;
        }

        try {
            await handleAddUsersToProject({
                projectId,
                users: selectedUserIds
            });

            closeCollaboratorModal();
        }
        catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to add collaborators"
            );
        }
    };


    // Project error
    if (projectError) {
        return (
            <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-base-100">

                <p className="text-sm text-red-400">
                    {projectError}
                </p>

                <button
                    onClick={() => navigate("/")}
                    className="btn btn-primary btn-sm"
                >
                    Back to Home
                </button>

            </main>
        );
    }


    // Loading project
    if (!currentProject) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-base-100">

                <p className="text-slate-400">
                    Loading project...
                </p>

            </main>
        );
    }


    return (
        <main className="flex h-screen w-full overflow-hidden">


            {/* Resize chat and workspace horizontally. */}
            <Group orientation="horizontal">
            <Panel id="chat" defaultSize="25%" minSize="15%">
            {/* LEFT SECTION - CHAT */}
            <section className="relative flex h-full min-w-0 flex-col bg-[#0c151d]">


                {/* Chat Header */}
                <header className="flex flex-wrap items-center justify-between gap-2 bg-neutral p-3">
                    {isOwner && (
                        <button
                            onClick={openCollaboratorModal}
                            className="btn btn-outline btn-sm"
                        >
                            + Add collaborator
                        </button>
                    )}

                    <button
                        onClick={() => setIsSidePanelOpen(true)}
                        className="btn btn-neutral btn-sm"
                    >
                        Collaborators ({collaborators.length})
                    </button>

                    {isOwner && (
                        <button
                            onClick={() => isSelecting ? cancelSelection() : setIsSelecting(true)}
                            disabled={deleting || (!isSelecting && !messages.length)}
                            className="btn btn-outline btn-sm"
                        >
                            {isSelecting ? "Cancel" : "Select chats"}
                        </button>
                    )}
                </header>

                {isOwner && isSelecting && (
                    <div className="flex items-center justify-between gap-2 bg-base-100 p-2 text-sm">
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={selectAll}
                                disabled={deleting}
                                onChange={() => setSelectedMessageIds(
                                    selectAll ? [] : messages.map(msg => msg._id)
                                )}
                            />
                            Select all
                        </label>

                        <button
                            onClick={handleDeleteChats}
                            disabled={!selectedIds.length || deleting || !isConnected}
                            className="btn btn-error btn-sm"
                        >
                            {deleting ? "Deleting..." : `Delete (${selectedIds.length})`}
                        </button>
                    </div>
                )}

                {/* Conversation Area */}
                <div className="flex min-h-0 flex-1 flex-col">


                    {/* Messages */}
                    <div
                        ref={messageBox}
                        className="flex flex-1 flex-col gap-2 overflow-auto p-2"
                    >

                        {historyLoading && (
                            <p className="text-center text-sm text-slate-400">Loading chats...</p>
                        )}

                        {!historyLoading && messages.length === 0 && (
                            <p className="mt-4 text-center text-sm text-slate-400">
                                No messages yet. Start a conversation!
                            </p>
                        )}


                        {messages.map(msg => (

                            <div key={msg._id} className="flex items-start gap-2">
                                {isOwner && isSelecting && (
                                    <input
                                        type="checkbox"
                                        aria-label="Select message"
                                        checked={selectedIds.includes(msg._id)}
                                        onChange={() => toggleMessageSelection(msg._id)}
                                        disabled={deleting}
                                        className="mt-3"
                                    />
                                )}
                                <div
                                    className={`flex w-fit max-w-[90%] flex-col rounded-md p-2 min-w-0 
                                        ${msg.sender._id === (user?._id || user?.id) ? "ml-auto bg-emerald-900" : "bg-neutral"}
                                    `}
                                >

                                    <small className="text-xs text-emerald-300">
                                        {msg.sender._id === "ai" ? "Gemini AI" : msg.sender.email}
                                    </small>


                                    {msg.sender._id === "ai" ? (

                                        <div className="mt-1 overflow-auto rounded-md bg-slate-950 p-3 text-sm text-white chatapp-markdown">

                                            <Markdown
                                                rehypePlugins={[rehypeHighlight]}
                                                skipHtml
                                                disallowedElements={["img"]}
                                            >
                                                {msg.message}
                                            </Markdown>

                                        </div>

                                    ) : (

                                        <p className="whitespace-pre-wrap wrap-break-word text-sm">
                                            {msg.message}
                                        </p>

                                    )}

                                </div>
                            </div>

                        ))}
                    </div>

                    {chatError && (
                        <p className="bg-red-950 p-2 text-sm text-red-300">{chatError}</p>
                    )}

                    {/* Connection Status */}
                    {!isConnected && !historyLoading && (

                        <p className="bg-neutral p-2 text-center text-xs text-slate-400">
                            Socket disconnected
                        </p>

                    )}


                    {/* Message Input */}
                    {/* Chat composer: Enter sends, Shift + Enter adds a new line. */}
                    <form
                        onSubmit={handleSendMessage}
                        className="flex w-full shrink-0 items-end gap-2 border-t border-[#29443e] bg-neutral p-2"
                    >
                        <div className="min-w-0 flex-1 rounded-2xl border border-[#29443e] bg-base-100 px-3 py-1 focus-within:border-emerald-500">
                            <textarea
                                ref={messageInput}
                                rows={1}
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                                        e.preventDefault();
                                        e.currentTarget.form.requestSubmit();
                                    }
                                }}
                                placeholder="Message or ask @ai"
                                aria-label="Chat message"
                                maxLength={4000}
                                disabled={sending}
                                className="block max-h-[120px] min-h-8 w-full resize-none overflow-y-auto bg-transparent py-1 text-sm leading-6 outline-none"
                            />
                        </div>

                        <button
                            type="submit"
                            aria-label="Send message"
                            disabled={!message.trim() || !isConnected || sending}
                            className="btn btn-primary btn-sm btn-circle h-10 w-10 shrink-0 rounded-full"
                        >
                            {sending ? "..." : (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                                    <path d="m22 2-7 20-4-9-9-4 20-7Z" />
                                    <path d="M22 2 11 13" />
                                </svg>
                            )}
                        </button>
                    </form>

                </div>


                {/* Collaborators Side Panel */}
                <div
                    className={`absolute inset-0 z-20 flex h-full w-full flex-col gap-2 bg-base-100 transition-transform duration-300 
                        ${isSidePanelOpen ? "translate-x-0" : "-translate-x-full invisible"}
                    `}
                >

                    <header className="flex items-center justify-between bg-neutral p-2 px-4">

                        <h1 className="text-lg font-semibold">
                            Collaborators ({collaborators.length})
                        </h1>

                        <button
                            onClick={() => setIsSidePanelOpen(false)}
                            className="cursor-pointer p-2 text-xl"
                        >
                            ×
                        </button>

                    </header>


                    {/* Collaborators List */}
                    <div className="flex flex-col gap-2 overflow-auto">

                        {collaborators.map((user) => (

                            <div
                                key={user._id}
                                className="flex items-center gap-3 p-2 hover:bg-neutral"
                            >

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-800 font-semibold text-white">
                                    {user.username?.charAt(0).toUpperCase()}
                                </div>

                                <div>

                                    <h2 className="font-semibold">
                                        {user.username}
                                        {String(user._id) === String(currentProject.owner) && (
                                            <span className="ml-2 text-xs text-emerald-400">Owner</span>
                                        )}
                                    </h2>

                                    <p className="text-sm text-slate-400">
                                        {user.email}
                                    </p>

                                </div>

                            </div>

                        ))}

                    </div>

                </div>

            </section>



            </Panel>
            <Separator className="w-1 bg-[#29443e] hover:bg-emerald-500" />
            <Panel id="workspace" minSize="45%">
            {/* RIGHT SECTION - PROJECT WORKSPACE */}
            <ProjectWorkspace
                key={projectId}
                fileTree={fileTree}
                isOwner={isOwner}
                onSave={async (updatedFileTree) => {

                    await handleUpdateFileTree({
                        projectId,
                        fileTree: updatedFileTree
                    });

                }}
            />


            </Panel>
            </Group>
            {/* ADD COLLABORATORS MODAL */}
            {isOwner && isModalOpen && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                    <div className="relative w-96 max-w-full rounded-md border border-[#29443e] bg-base-100 p-4">


                        {/* Modal Header */}
                        <header className="mb-4 flex items-center justify-between">

                            <h2 className="text-xl font-semibold">
                                Select User
                            </h2>

                            <button
                                onClick={closeCollaboratorModal}
                                disabled={projectLoading}
                                className="cursor-pointer p-2 text-xl disabled:opacity-50"
                            >
                                ×
                            </button>

                        </header>


                        {/* Error Message */}
                        {error && (
                            <p className="mb-4 rounded-md bg-red-950 p-3 text-sm text-red-400">
                                {error}
                            </p>
                        )}


                        {/* Loading Users */}
                        {usersLoading && (
                            <p className="mb-6 text-center text-sm text-slate-400">
                                Loading users...
                            </p>
                        )}


                        {/* No Available Users */}
                        {!usersLoading && !error && availableUsers.length === 0 && (
                            <p className="mb-6 text-center text-sm text-slate-400">
                                No users available to add
                            </p>
                        )}


                        {/* Users List */}
                        {!usersLoading && (

                            <div className="mb-6 flex max-h-96 flex-col gap-2 overflow-auto">

                                {availableUsers.map((user) => (

                                    <button
                                        key={user._id}
                                        onClick={() => handleUserClick(user._id)}
                                        disabled={projectLoading}
                                        className={`flex w-full cursor-pointer items-center gap-3 rounded-md p-2 text-left hover:bg-neutral 
                                            ${selectedUserIds.includes(user._id) ? "bg-emerald-900" : ""}
                                        `}
                                    >

                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-800 font-semibold text-white">
                                            {user.username?.charAt(0).toUpperCase()}
                                        </div>

                                        <div className="flex-1">

                                            <h2 className="font-semibold">
                                                {user.username}
                                            </h2>

                                            <p className="text-sm text-slate-400">
                                                {user.email}
                                            </p>

                                        </div>

                                        {selectedUserIds.includes(user._id) && (
                                            <span className="font-semibold text-emerald-400">
                                                ✓
                                            </span>
                                        )}

                                    </button>

                                ))}

                            </div>

                        )}


                        {/* Modal Footer */}
                        <div className="flex justify-center">

                            <button
                                type="button"
                                onClick={addCollaborators}
                                disabled={
                                    projectLoading ||
                                    usersLoading ||
                                    selectedUserIds.length === 0
                                }
                                className="btn btn-primary btn-sm"
                            >
                                {projectLoading
                                    ? "Adding..."
                                    : `Add Collaborators (${selectedUserIds.length})`
                                }
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </main>
    );
};

export default Project;
