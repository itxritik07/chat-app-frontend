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
import SendButton from "../components/SendButton.jsx";
import ChatHeader from "../components/ChatHeader.jsx";
import Checkbox from "../components/Checkbox.jsx";
import DeleteButton from "../components/DeleteButton.jsx";


// Format message timestamp
const formatMessageTime = (date) => {
    if (!date || Number.isNaN(new Date(date).getTime())) return "";
    return new Date(date).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
    });
};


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
    const { project, setProject, loading: projectLoading, fetchProjectById, handleAddUsersToProject, handleUpdateFileTree } = useProject();
    const { users, loading: usersLoading, fetchUsers } = useUser();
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
            } catch (error) {
                setProjectError(
                    error.response?.data?.message || "Failed to fetch project"
                );
            }
        };
        loadProject();
    }, [projectId]);


    // Persistent chat and live Socket.IO updates.
    const { messages, isConnected, historyLoading, chatError, setChatError, sendChatMessage, deleteChats } = useProjectChat(projectId, !!currentProject, setProject);

    const isOwner = !!currentProject?.owner && String(currentProject.owner) === String(user?._id || user?.id);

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
        } catch (error) {
            setChatError(error.message);
        } finally {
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
        } catch (error) {
            setChatError(error.message);
        } finally {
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
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to fetch users"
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
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to add collaborators"
            );
        }
    };


    // Project error
    if (projectError) {
        return (
            <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white">
                <p className="text-sm text-red-700">
                    {projectError}
                </p>
                <button
                    className="rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                    onClick={() => navigate("/")}
                >
                    Back to Home
                </button>
            </main>
        );
    }


    // Loading project
    if (!currentProject) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-white">
                <p className="text-gray-500">  Loading project... </p>
            </main>
        );
    }


    return (
        <main className="flex h-screen w-full overflow-hidden">
            {/* Resize chat and workspace horizontally. */}
            <Group orientation="horizontal">
                <Panel id="chat" defaultSize="25%" minSize="15%">
                    {/* LEFT SECTION - CHAT */}
                    <section className="relative flex h-full min-w-0 flex-col bg-gray-50">
                        <ChatHeader
                            collaboratorCount={collaborators.length}
                            isOwner={isOwner}
                            isSelecting={isSelecting}
                            onAddCollaborator={openCollaboratorModal}
                            onViewCollaborators={() => setIsSidePanelOpen(true)}
                            onSelectChats={() => {
                                if (isSelecting) {
                                    cancelSelection();
                                } else {
                                    setIsSelecting(true);
                                }
                            }}
                        />
                        {/* Message selection toolbar */}
                        {isOwner && isSelecting && (
                            <div className="flex w-full shrink-0 items-center gap-3 border-b border-gray-200 bg-white px-3 py-2">
                                {/* Select all messages */}
                                <Checkbox
                                    label="Select all"
                                    checked={messages.length > 0 && selectedIds.length === messages.length}
                                    indeterminate={selectedIds.length > 0 && selectedIds.length < messages.length}
                                    onChange={(e) => { setSelectedMessageIds(e.target.checked ? messages.map(msg => msg._id) : []); }}
                                    disabled={deleting || messages.length === 0}
                                />

                                {/* Selected message count */}
                                <span
                                    className="ml-auto whitespace-nowrap text-xs font-medium text-gray-500"
                                    aria-live="polite"
                                >
                                    {selectedIds.length} selected
                                </span>
                                {/* Animated delete button */}
                                <DeleteButton
                                    onClick={handleDeleteChats}
                                    disabled={selectedIds.length === 0 || !isConnected}
                                    deleting={deleting}
                                />
                            </div>
                        )}
                        {/* Conversation Area */}
                        <div className="flex min-h-0 flex-1 flex-col">
                            {/* Messages */}
                            <div
                                className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden px-3 py-4 chat-background"
                                ref={messageBox}
                            >
                                {historyLoading && (
                                    <p className="text-center text-sm text-gray-500">Loading chats...</p>
                                )}

                                {!historyLoading && messages.length === 0 && (
                                    <p className="mt-4 text-center text-sm text-gray-500"> No messages yet. Start a conversation! </p>
                                )}

                                {messages.map((msg) => {
                                    // Identify the message sender
                                    const isAI = msg.sender._id === "ai";
                                    const isOwnMessage = String(msg.sender._id) === String(user?._id || user?.id);
                                    // Display sender name
                                    const senderName = isAI ? "Gemini AI" : msg.sender.username || msg.sender.email;

                                    return (
                                        <div key={msg._id} className="flex w-full items-start gap-2">
                                            {/* Individual message selection */}
                                            {isOwner && isSelecting && (
                                                <Checkbox
                                                    checked={selectedIds.includes(msg._id)}
                                                    onChange={() => toggleMessageSelection(msg._id)}
                                                    disabled={deleting}
                                                    ariaLabel="Select message"
                                                />
                                            )}
                                            {/* Message alignment */}
                                            <div className={`flex min-w-0 flex-1 ${isOwnMessage ? "justify-end" : "justify-start"}`}  >
                                                {/* Message bubble */}
                                                <div
                                                    className={`min-w-0 w-fit max-w-[92%] rounded-lg px-3 py-2 text-sm text-gray-900 
                                                        ${isOwnMessage ? "bg-gray-200" : "border border-gray-200 bg-white"}
                                                    `}
                                                >
                                                    {/* Sender name */}
                                                    {!isOwnMessage && (
                                                        <p className="mb-1 wrap-break-word text-xs font-medium text-gray-600"> {senderName} </p>
                                                    )}
                                                    {/* AI response */}
                                                    {isAI ? (
                                                        <div className="chatapp-markdown min-w-0 overflow-x-auto text-sm leading-relaxed">
                                                            <Markdown
                                                                rehypePlugins={[rehypeHighlight]}
                                                                skipHtml
                                                                disallowedElements={["img"]}
                                                            >
                                                                {msg.message}
                                                            </Markdown>
                                                        </div>
                                                    ) : (
                                                        /* Normal text message */
                                                        <p className="whitespace-pre-wrap wrap-anywhere text-sm leading-relaxed"> {msg.message}</p>
                                                    )}
                                                    {/* Message timestamp */}
                                                    <div className="mt-1 flex justify-end">
                                                        <time className="text-[10px] text-gray-500">  {formatMessageTime(msg.createdAt)} </time>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {chatError && (
                                <p className="bg-red-50 p-2 text-sm text-red-700">{chatError}</p>
                            )}

                            {/* Connection Status */}
                            {!isConnected && !historyLoading && (
                                <p className="bg-gray-100 p-2 text-center text-xs text-gray-500"> Socket disconnected  </p>
                            )}

                            {/* Message Input */}
                            <form
                                className="flex w-full shrink-0 items-end gap-2 border-t border-gray-200 bg-white p-2"
                                onSubmit={handleSendMessage}
                            >
                                <div className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1 focus-within:border-gray-500">
                                    <textarea
                                        className="chat-message-input block max-h-30 min-h-8 w-full resize-none overflow-y-auto bg-transparent py-1 text-sm text-gray-900 leading-6 outline-none"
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
                                    />
                                </div>
                                <SendButton
                                    disabled={!message.trim() || !isConnected}
                                    sending={sending}
                                />
                            </form>
                        </div>
                        {/* Collaborators Side Panel */}
                        <div
                            className={`absolute inset-0 z-20 flex h-full w-full flex-col gap-2 bg-white transition-transform duration-300 
                                ${isSidePanelOpen ? "translate-x-0" : "-translate-x-full invisible"}
                            `}
                        >
                            <header className="flex items-center justify-between border-b border-gray-200 bg-white p-2 px-4">
                                <h1 className="text-lg font-semibold"> Collaborators ({collaborators.length}) </h1>
                                <button
                                    className="cursor-pointer p-2 text-xl"
                                    onClick={() => setIsSidePanelOpen(false)}
                                >
                                    ×
                                </button>
                            </header>
                            {/* Collaborators List */}
                            <div className="flex flex-col gap-2 overflow-auto">
                                {collaborators.map((user) => (
                                    <div
                                        className="flex items-center gap-3 p-2 hover:bg-gray-100"
                                        key={user._id}
                                    >
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-200 font-semibold text-gray-700">
                                            {user.username?.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <h2 className="font-semibold">
                                                {user.username}
                                                {String(user._id) === String(currentProject.owner) && (
                                                    <span className="ml-2 text-xs text-gray-900">Owner</span>
                                                )}
                                            </h2>
                                            <p className="text-sm text-gray-500"> {user.email} </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                </Panel>

                <Separator className="w-1 bg-gray-200 hover:bg-gray-400" />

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
                    <div className="relative w-96 max-w-full rounded-md border border-gray-200 bg-white p-4">
                        {/* Modal Header */}
                        <header className="mb-4 flex items-center justify-between">
                            <h2 className="text-xl font-semibold"> Select User </h2>
                            <button
                                className="cursor-pointer p-2 text-xl disabled:opacity-50"
                                onClick={closeCollaboratorModal}
                                disabled={projectLoading}
                            >
                                ×
                            </button>
                        </header>
                        {/* Error Message */}
                        {error && (
                            <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700"> {error} </p>
                        )}
                        {/* Loading Users */}
                        {usersLoading && (
                            <p className="mb-6 text-center text-sm text-gray-500"> Loading users...</p>
                        )}
                        {/* No Available Users */}
                        {!usersLoading && !error && availableUsers.length === 0 && (
                            <p className="mb-6 text-center text-sm text-gray-500"> No users available to add </p>
                        )}
                        {/* Users List */}
                        {!usersLoading && (
                            <div className="mb-6 flex max-h-96 flex-col gap-2 overflow-auto">
                                {availableUsers.map((user) => (
                                    <button
                                        className={`flex w-full cursor-pointer items-center gap-3 rounded-md p-2 text-left hover:bg-gray-100 
                                            ${selectedUserIds.includes(user._id) ? "bg-gray-200" : ""}
                                        `}
                                        key={user._id}
                                        onClick={() => handleUserClick(user._id)}
                                        disabled={projectLoading}
                                    >
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-200 font-semibold text-gray-700">
                                            {user.username?.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="flex-1">
                                            <h2 className="font-semibold">  {user.username} </h2>
                                            <p className="text-sm text-gray-500"> {user.email}  </p>
                                        </div>
                                        {selectedUserIds.includes(user._id) && (
                                            <span className="font-semibold text-gray-900"> ✓</span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}
                        {/* Modal Footer */}
                        <div className="flex justify-center pb-1">
                            <button
                                className=" cursor-pointer rounded-md
                                    bg-neutral-900 px-4 py-2 text-sm font-medium text shadow-[0_4px_0_# transition-all duration-150
                                    enabled:hover:bg-neutral-700 enabled:active:translate-y-1  enabled:active:shadow-none disabled:cursor-not-allowed
                                    disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-[0_4px_0_#d1d5db] motion-reduce:transition-none "
                                type="button"
                                onClick={addCollaborators}
                                disabled={
                                    projectLoading || usersLoading || selectedUserIds.length === 0
                                }
                            >
                                {projectLoading ? "Adding..." : `Add Collaborators (${selectedUserIds.length})`}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
};

export default Project;
