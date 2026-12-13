
import React, { useEffect, useState, useContext } from "react";
import { Navigate } from "react-router-dom";

import axiosInstance from "../api/axiosInstance";
import { UserDataContext } from "../context/UserContext";
import { SocketContext } from "../context/SocketContext";

const Protected = ({ children }) => {
    const [auth, setAuth] = useState(null);

    const { setUser } = useContext(UserDataContext);
    const { connectSocket, disconnectSocket } = useContext(SocketContext);

    useEffect(() => {
        let isMounted = true;

        const checkUserAuth = async () => {
            try {
                const res = await axiosInstance.get("/users/auth-check");

                if (!isMounted) return;

                setUser(res.data.user);

                // Connect specifically as an authenticated user.
                connectSocket("user");

                setAuth(true);
            } catch (err) {
                if (!isMounted) return;

                console.error(
                    "User authentication check failed:",
                    err.response?.data || err.message
                );

                setUser(null);
                disconnectSocket();
                setAuth(false);
            }
        };

        checkUserAuth();

        return () => {
            isMounted = false;
        };
    }, [connectSocket, disconnectSocket, setUser]);

    if (auth === null) {
        return <div>Loading...</div>;
    }

    return auth
        ? children
        : <Navigate to="/login" replace />;
};

export default Protected;
