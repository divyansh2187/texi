
import React, {
    useEffect,
    useState,
    useCallback,
} from "react";
import { createContext } from "react";
import { io } from "socket.io-client";

export const SocketContext = createContext();

const socket = io(import.meta.env.VITE_BASEURL, {
    autoConnect: false,
    transports: ["websocket"],
    withCredentials: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
});

const SocketProvider = ({ children }) => {
    const [isConnected, setIsConnected] = useState(socket.connected);
    const [isReconnecting, setIsReconnecting] = useState(false);

    const connectSocket = useCallback(() => {
        if (!socket.connected && !socket.active) {
            socket.connect();
        }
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

            setIsConnected(true);
            setIsReconnecting(false);
        };

        const onDisconnect = (reason) => {
            console.warn("Socket disconnected:", reason);

            setIsConnected(false);

            // Socket.IO automatically reconnects for
            // unexpected server/transport disconnections.
            if (reason !== "io client disconnect") {
                setIsReconnecting(true);
            }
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

        socket.io.on("reconnect_attempt", onReconnectAttempt);
        socket.io.on("reconnect_error", onReconnectError);
        socket.io.on("reconnect_failed", onReconnectFailed);

        return () => {
            socket.off("connect", onConnect);
            socket.off("disconnect", onDisconnect);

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
