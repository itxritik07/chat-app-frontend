import { io } from "socket.io-client";


let socketInstance = null;

// Initialize socket connection
export const initializeSocket = (projectId) => {

    socketInstance = io(import.meta.env.VITE_API_URL, {
        withCredentials: true,
        query: {
            projectId
        }
    });

    return socketInstance;
};


// Receive message
export const receiveMessage = (eventName, callback) => {
    socketInstance?.on(eventName, callback);
};


// Send message
export const sendMessage = (eventName, data) => {
    socketInstance?.emit(eventName, data);
};


// Disconnect socket
export const disconnectSocket = () => {
    socketInstance?.disconnect();
    socketInstance = null;
};