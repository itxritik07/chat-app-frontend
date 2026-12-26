import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router";
import { useProject } from "../hooks/useProject.js";
import { useUser } from "../hooks/useUser.js";
import { initializeSocket, receiveMessage, sendMessage, disconnectSocket } from "../services/socket.js";
import { useAuth } from "../hooks/useAuth.js";


const Project = () => {
    const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([]);
    const [isConnected, setIsConnected] = useState(false);
    const messageBox = useRef(null);

    const [selectedUserIds, setSelectedUserIds] = useState([]);
    const [currentFile, setCurrentFile] = useState(null);
    const [openFiles, setOpenFiles] = useState([]);
    const [error, setError] = useState("");
    const [projectError, setProjectError] = useState("");
    const { user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const {
        project,
        loading: projectLoading,
        fetchProjectById,
        handleAddUsersToProject
    } = useProject();

    const {
        users,
        loading: usersLoading,
        fetchUsers
    } = useUser();

    const projectId = location.state?.project?._id;

    // Use the currently opened project's data
    const currentProject = project?._id === projectId ? project : null;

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
        setCurrentFile(null);
        setOpenFiles([]);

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


    // Initialize Socket.IO and receive messages
    useEffect(() => {
        if (!projectId) {
            return;
        }

        setMessages([]);
        setMessage("");
        setIsConnected(false);

        // Socket connected
        const socket = initializeSocket(projectId);
        socket.on("connect", () => {
            setIsConnected(true);
            console.log("Socket connected:", socket.id);
        });

        // Socket connection error
        socket.on("connect_error", (error) => {
            setIsConnected(false);
            console.log("Socket connection error:", error.message);
        });

        // Receive incoming messages
        receiveMessage("project-message", (data) => {
            setMessages(prev => [...prev, data]);
        });

        // Socket disconnected
        socket.on("disconnect", () => {
            setIsConnected(false);
            console.log("Socket disconnected");
        });

        // Cleanup socket connection
        return () => {
            socket.removeAllListeners();
            disconnectSocket();
        };
    }, [projectId]);


    // Automatically scroll to the latest message
    useEffect(() => {
        if (messageBox.current) {
            messageBox.current.scrollTop = messageBox.current.scrollHeight;
        }
    }, [messages, currentProject]);


    // Send message
    const handleSendMessage = (e) => {
        e.preventDefault();

        if (!message.trim() || !isConnected || !user) {
            return;
        }

        const messageData = {
            message: message.trim(),
            sender: {
                _id: user._id || user.id,
                username: user.username,
                email: user.email
            },
            createdAt: new Date().toISOString()
        };

        // Send message to backend
        sendMessage("project-message", {
            message: messageData.message
        });

        // Display our own messag
        setMessages(prev => [...prev, messageData]);

        // Clear input field
        setMessage("");
    };


    // Open Add Collaborators modal and fetch users
    const openCollaboratorModal = async () => {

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


    // Open a file
    const handleOpenFile = (file) => {

        setCurrentFile(file);

        if (!openFiles.includes(file)) {
            setOpenFiles([...openFiles, file]);
        }
    };


    // Project error
    if (projectError) {
        return (
            <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50">

                <p className="text-sm text-red-600">
                    {projectError}
                </p>

                <button
                    onClick={() => navigate("/")}
                    className="rounded-md bg-slate-900 px-4 py-2 text-white cursor-pointer"
                >
                    Back to Home
                </button>

            </main>
        );
    }


    // Loading project
    if (!currentProject) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-50">

                <p className="text-slate-600">
                    Loading project...
                </p>

            </main>
        );
    }


    return (
        <main className="flex h-screen w-full overflow-hidden">


            {/* LEFT SECTION - CHAT */}
            <section className="relative flex h-screen w-96 shrink-0 flex-col bg-slate-300">


                {/* Chat Header */}
                <header className="flex w-full items-center justify-between bg-slate-100 p-2 px-4">

                    <button
                        onClick={openCollaboratorModal}
                        className="flex cursor-pointer items-center gap-2"
                    >
                        <span className="text-xl">+</span>
                        <p>Add collaborator</p>
                    </button>

                    <button
                        onClick={() => setIsSidePanelOpen(true)}
                        className="cursor-pointer rounded p-2 text-sm hover:bg-slate-200"
                    >
                        Collaborators ({collaborators.length})
                    </button>

                </header>


                {/* Conversation Area */}
                <div className="flex min-h-0 flex-1 flex-col">


                    {/* Messages */}
                    <div
                        ref={messageBox}
                        className="flex flex-1 flex-col gap-2 overflow-auto p-2"
                    >

                        {messages.length === 0 && (
                            <p className="mt-4 text-center text-sm text-slate-500">
                                No messages yet. Start a conversation!
                            </p>
                        )}


                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                className={`flex w-fit max-w-72 flex-col rounded-md bg-slate-50 p-2 
                                    ${msg.sender._id === (user?._id || user?.id)
                                        ? "ml-auto"
                                        : ""
                                    }
                                `}
                            >

                                <small className="text-xs opacity-65">
                                    {msg.sender.email}
                                </small>

                                <p className="whitespace-pre-wrap break-all text-sm">
                                    {msg.message}
                                </p>

                            </div>
                        ))}
                    </div>


                    {/* Connection Status */}
                    {!isConnected && (

                        <p className="bg-slate-200 p-2 text-center text-xs text-slate-600">
                            Socket disconnected
                        </p>

                    )}


                    {/* Message Input */}
                    <form
                        onSubmit={handleSendMessage}
                        className="flex w-full"
                    >

                        <input
                            type="text"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Enter message"
                            className="min-w-0 flex-1 border-none bg-white p-2 px-4 outline-none"
                        />

                        <button
                            type="submit"
                            disabled={!message.trim() || !isConnected}
                            className="bg-slate-950 px-5 text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Send
                        </button>

                    </form>

                </div>


                {/* Collaborators Side Panel */}
                <div
                    className={`absolute inset-0 z-20 flex h-full w-full flex-col gap-2 bg-slate-50 transition-transform duration-300 ${isSidePanelOpen
                        ? "translate-x-0"
                        : "-translate-x-full invisible"
                        }`}
                >

                    <header className="flex items-center justify-between bg-slate-200 p-2 px-4">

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
                                className="flex items-center gap-3 p-2 hover:bg-slate-200"
                            >

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-600 font-semibold text-white">
                                    {user.username?.charAt(0).toUpperCase()}
                                </div>

                                <div>

                                    <h2 className="font-semibold">
                                        {user.username}
                                    </h2>

                                    <p className="text-sm text-slate-600">
                                        {user.email}
                                    </p>

                                </div>

                            </div>

                        ))}

                    </div>

                </div>

            </section>



            {/* RIGHT SECTION - PROJECT WORKSPACE */}
            <section className="flex h-full min-w-0 flex-1 bg-red-50">


                {/* File Explorer */}
                <div className="h-full w-56 shrink-0 overflow-auto bg-slate-200">

                    <h2 className="border-b border-slate-300 p-3 font-semibold">
                        Explorer
                    </h2>

                    <p className="border-b border-slate-300 px-3 py-2 text-sm font-medium text-slate-600">
                        {currentProject.name}
                    </p>


                    <div className="w-full">

                        {Object.keys(fileTree).length === 0 && (
                            <p className="p-4 text-sm text-slate-500">
                                No files available
                            </p>
                        )}


                        {Object.keys(fileTree).map((file) => (

                            <button
                                key={file}
                                onClick={() => handleOpenFile(file)}
                                className={`flex w-full cursor-pointer items-center gap-2 p-2 px-4 text-left ${currentFile === file
                                    ? "bg-slate-400"
                                    : "bg-slate-300 hover:bg-slate-400"
                                    }`}
                            >

                                <p className="text-lg font-semibold">
                                    {file}
                                </p>

                            </button>

                        ))}

                    </div>

                </div>



                {/* Code Editor */}
                <div className="flex h-full min-w-0 flex-1 flex-col">


                    {/* Editor Header */}
                    <div className="flex w-full items-center justify-between bg-slate-200">


                        {/* Open Files */}
                        <div className="flex min-w-0 overflow-x-auto">

                            {openFiles.map((file) => (

                                <button
                                    key={file}
                                    onClick={() => setCurrentFile(file)}
                                    className={`flex w-fit shrink-0 cursor-pointer items-center gap-2 border-r border-slate-400 p-2 px-4 ${currentFile === file
                                        ? "bg-slate-400"
                                        : "bg-slate-300"
                                        }`}
                                >

                                    <p className="font-semibold">
                                        {file}
                                    </p>

                                </button>

                            ))}

                        </div>


                        {/* Editor Actions */}
                        <div className="flex shrink-0 gap-2">

                            <button
                                type="button"
                                disabled
                                className="bg-slate-600 p-2 px-5 text-white disabled:cursor-not-allowed"
                            >
                                Run
                            </button>

                        </div>

                    </div>



                    {/* Editor Content */}
                    <div className="flex min-h-0 flex-1 overflow-auto bg-slate-50">

                        {currentFile ? (

                            <div className="h-full w-full overflow-auto">

                                <pre className="h-full p-4 text-sm text-slate-800">

                                    <code>
                                        {fileTree[currentFile]?.file?.contents}
                                    </code>

                                </pre>

                            </div>

                        ) : (

                            <div className="flex flex-1 items-center justify-center">

                                <p className="text-sm text-slate-500">
                                    Select a file to view its contents
                                </p>

                            </div>

                        )}

                    </div>

                </div>



                {/* Application Preview - Temporary */}
                <div className="hidden h-full w-96 shrink-0 flex-col border-l border-slate-300 bg-white 2xl:flex">

                    <div className="bg-slate-200 p-2">

                        <input
                            type="text"
                            placeholder="Application URL"
                            readOnly
                            className="w-full rounded-sm border border-slate-300 bg-white p-2 px-4 text-sm outline-none"
                        />

                    </div>

                    <div className="flex flex-1 items-center justify-center">

                        <p className="text-sm text-slate-500">
                            Application preview
                        </p>

                    </div>

                </div>

            </section>



            {/* ADD COLLABORATORS MODAL */}
            {isModalOpen && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                    <div className="relative w-96 max-w-full rounded-md bg-white p-4">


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
                            <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600">
                                {error}
                            </p>
                        )}


                        {/* Loading Users */}
                        {usersLoading && (
                            <p className="mb-6 text-center text-sm text-slate-500">
                                Loading users...
                            </p>
                        )}


                        {/* No Available Users */}
                        {!usersLoading && !error && availableUsers.length === 0 && (
                            <p className="mb-6 text-center text-sm text-slate-500">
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
                                        className={`flex w-full cursor-pointer items-center gap-3 rounded-md p-2 text-left hover:bg-slate-200 ${selectedUserIds.includes(user._id)
                                            ? "bg-slate-200"
                                            : ""
                                            }`}
                                    >

                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-600 font-semibold text-white">
                                            {user.username?.charAt(0).toUpperCase()}
                                        </div>

                                        <div className="flex-1">

                                            <h2 className="font-semibold">
                                                {user.username}
                                            </h2>

                                            <p className="text-sm text-slate-600">
                                                {user.email}
                                            </p>

                                        </div>

                                        {selectedUserIds.includes(user._id) && (
                                            <span className="font-semibold text-blue-600">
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
                                className="rounded-md bg-blue-600 px-4 py-2 text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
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