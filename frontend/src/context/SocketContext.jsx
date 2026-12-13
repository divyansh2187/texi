
import React, {
    useEffect,
    useState,
    useCallback,
} from "react";
import { createContext } from "react";
import { io } from "socket.io-client";

export const SocketContext = createContext();

const socket = io(window.location.origin, {
    path: "/socket.io/",
    autoConnect: false,

    transports: ["polling", "websocket"],
    upgrade: true,

    withCredentials: true,

    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 20000,
});

const SocketProvider = ({ children }) => {
    const [isConnected, setIsConnected] = useState(socket.connected);
    const [isReconnecting, setIsReconnecting] = useState(false);

    const connectSocket = useCallback((role) => {
        if (!["user", "captain"].includes(role)) {
            console.error("Invalid socket role:", role);
            return;
        }

        const currentRole = socket.auth?.role;

        // Reuse the connection if it already has the correct role.
        if (currentRole === role && (socket.connected || socket.active)) {
            return;
        }

        // Stop the previous connection before changing roles.
        if (socket.connected || socket.active) {
            console.log("Switching socket role:", currentRole, "->", role);
            socket.disconnect();
        }

        socket.auth = { role };

        console.log(`Connecting socket as ${role}...`);
        socket.connect();
    }, []);

    const disconnectSocket = useCallback(() => {
        if (socket.connected || socket.active) {
            socket.disconnect();
        }

        setIsConnected(false);
        setIsReconnecting(false);
    }, []);

    useEffect(() => {
        const onConnect = () => {
            console.log("Socket connected:", socket.id);
            console.log("Socket role:", socket.auth?.role);
            console.log("Socket transport:", socket.io.engine.transport.name);

            setIsConnected(true);
            setIsReconnecting(false);
        };

        const onDisconnect = (reason) => {
            console.warn("Socket disconnected:", reason);

            setIsConnected(false);

            if (reason !== "io client disconnect") {
                setIsReconnecting(true);
            }
        };

        const onConnectError = (error) => {
            console.error("Socket connection error:", error.message);
            console.error("Socket error details:", error);

            setIsConnected(false);
            setIsReconnecting(true);
        };

        const onReconnectAttempt = (attempt) => {
            console.log("Socket reconnect attempt:", attempt);
            setIsReconnecting(true);
        };

        const onReconnectError = (error) => {
            console.error("Socket reconnection error:", error);
            setIsReconnecting(true);
        };

        const onReconnectFailed = () => {
            console.error("Socket reconnection failed");
            setIsReconnecting(false);
        };

        socket.on("connect", onConnect);
        socket.on("disconnect", onDisconnect);
        socket.on("connect_error", onConnectError);

        socket.io.on("reconnect_attempt", onReconnectAttempt);
        socket.io.on("reconnect_error", onReconnectError);
        socket.io.on("reconnect_failed", onReconnectFailed);

        return () => {
            socket.off("connect", onConnect);
            socket.off("disconnect", onDisconnect);
            socket.off("connect_error", onConnectError);

            socket.io.off("reconnect_attempt", onReconnectAttempt);
            socket.io.off("reconnect_error", onReconnectError);
            socket.io.off("reconnect_failed", onReconnectFailed);
        };
    }, []);
    
    const sendMessage = useCallback((eventName, message) => {
        if (!socket.connected) {
            console.warn(
                `Socket disconnected. Cannot send: ${eventName}`
            );
            return false;
        }

        socket.emit(eventName, message);
        return true;
    }, []);

    const receiveMessage = useCallback((eventName, callback) => {
        socket.on(eventName, callback);

        return () => {
            socket.off(eventName, callback);
        };
    }, []);

    return (
        <SocketContext.Provider
            value={{
                socket,
                isConnected,
                isReconnecting,
                connectSocket,
                disconnectSocket,
                sendMessage,
                receiveMessage,
            }}
        >
            {children}
        </SocketContext.Provider>
    );
};

export default SocketProvider;
