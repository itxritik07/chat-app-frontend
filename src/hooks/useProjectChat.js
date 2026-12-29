import { useEffect, useRef, useState } from "react";
import {
    initializeSocket,
    disconnectSocket
} from "../services/socket.js";


export const useProjectChat = (projectId, isProjectReady, setProject) => {
    const socketRef = useRef(null);
    const [messages, setMessages] = useState([]);
    const [isConnected, setIsConnected] = useState(false);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [chatError, setChatError] = useState("");


    useEffect(() => {

        if (!projectId || !isProjectReady) return;


        setMessages([]);
        setChatError("");
        setIsConnected(false);
        setHistoryLoading(true);


        const socket = initializeSocket(projectId);

        socketRef.current = socket;


        // Keep incoming messages while history is loading
        let historyReady = false;
        let pendingUpdates = [];
        let connectionAttempt = 0;


        const updateMessages = (update) => {
            if (historyReady) {
                setMessages(update);
            }
            else {
                pendingUpdates.push(update);
            }
        };


        // Connect socket and fetch chat history
        socket.on("connect", () => {

            const attempt = ++connectionAttempt;

            historyReady = false;
            pendingUpdates = [];

            setIsConnected(false);
            setHistoryLoading(true);
            setChatError("");


            socket.timeout(15000).emit("project-history", (error, response) => {

                if (
                    socketRef.current !== socket ||
                    attempt !== connectionAttempt
                ) return;


                setHistoryLoading(false);


                if (
                    error ||
                    response?.error ||
                    !Array.isArray(response?.messages)
                ) {
                    pendingUpdates = [];

                    setChatError(
                        response?.error ||
                        "Unable to load chat history. Refresh the page to retry."
                    );

                    return;
                }


                const history = pendingUpdates.reduce(
                    (current, update) => update(current),
                    response.messages
                );


                historyReady = true;
                pendingUpdates = [];

                setMessages(history);
                setIsConnected(true);
            });
        });


        // Receive normal and AI messages
        socket.on("project-message", (data) => {

            updateMessages(prev =>
                prev.some(msg => msg._id === data._id)
                    ? prev
                    : [...prev, data]
            );


            // Update AI-generated files
            if (data.sender._id === "ai" && data.fileTree) {

                setProject(prev =>
                    prev?._id === projectId
                        ? { ...prev, fileTree: data.fileTree }
                        : prev
                );
            }
        });


        // Remove deleted messages
        socket.on("project-messages-deleted", ({ messageIds }) => {

            updateMessages(prev =>
                prev.filter(msg => !messageIds.includes(msg._id))
            );
        });


        // Chat errors
        socket.on("project-chat-error", setChatError);


        // Socket connection errors
        socket.on("connect_error", (error) => {
            setIsConnected(false);
            setHistoryLoading(false);

            setChatError(
                error.message || "Unable to connect to chat"
            );
        });


        // Socket disconnected
        socket.on("disconnect", () => {
            connectionAttempt++;
            historyReady = false;
            pendingUpdates = [];

            setIsConnected(false);
            setHistoryLoading(false);
        });


        // Cleanup
        return () => {
            socketRef.current = null;

            socket.removeAllListeners();

            disconnectSocket();
        };

    }, [projectId, isProjectReady, setProject]);


    // Send request and wait for backend confirmation
    const request = (event, data) => new Promise((resolve, reject) => {

        const socket = socketRef.current;


        if (!socket?.connected || !isConnected) {
            reject(new Error("Chat is disconnected"));
            return;
        }


        socket.timeout(15000).emit(event, data, (error, response) => {

            if (error) {
                reject(
                    new Error("No server confirmation. Refresh to check the result.")
                );
            }
            else if (response?.error || !response?.success) {
                reject(
                    new Error(response?.error || "Chat request failed")
                );
            }
            else {
                resolve(response);
            }
        });
    });


    // Send message
    const sendChatMessage = (message) => {
        return request("project-message", { message });
    };


    // Delete selected messages
    const deleteChats = (messageIds) => {
        return request("delete-project-messages", { messageIds });
    };


    return {
        messages,
        isConnected,
        historyLoading,
        chatError,
        setChatError,
        sendChatMessage,
        deleteChats
    };
};