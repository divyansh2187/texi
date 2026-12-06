
import React, {
    useEffect,
    useState,
    useCallback,
} from "react";
import { io } from "socket.io-client";
import { createContext } from "react";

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
            console.log("Connected to socket server");
            setIsConnected(true);
            setIsReconnecting(false);
        };

        const onDisconnect = () => {
            console.log("Disconnected from socket server");
            setIsConnected(false);
            setIsReconnecting(false);
        };

        const onReconnectAttempt = () => {
            setIsReconnecting(true);
        };

        socket.on("connect", onConnect);
        socket.on("disconnect", onDisconnect);
        socket.io.on("reconnect_attempt", onReconnectAttempt);

        return () => {
            socket.off("connect", onConnect);
            socket.off("disconnect", onDisconnect);
            socket.io.off("reconnect_attempt", onReconnectAttempt);
        };
    }, []);

    const sendMessage = useCallback((eventName, message) => {
        if (!socket.connected) {
            console.warn(`Socket disconnected. Cannot send: ${eventName}`);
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
