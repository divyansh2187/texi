
import React, {
    useEffect,
    useState,
    useContext,
} from "react";

import { Navigate } from "react-router-dom";

import axiosInstance from "../api/axiosInstance";
import { CaptainDataContext } from "../context/CaptainContext";
import { SocketContext } from "../context/SocketContext";

const CaptainProtected = ({ children }) => {
    const { setCaptain } = useContext(CaptainDataContext);

    const { connectSocket, disconnectSocket } =
        useContext(SocketContext);

    const [auth, setAuth] = useState(null);

    useEffect(() => {
        let isMounted = true;

        const checkCaptainAuth = async () => {
            try {
                const response = await axiosInstance.get(
                    "/captain/auth-check"
                );

                if (!isMounted) return;

                setCaptain(response.data.captain);

                // Connect specifically as an authenticated captain.
                connectSocket("captain");

                setAuth(true);

            } catch (err) {
                if (!isMounted) return;

                console.error(
                    "Captain authentication check failed:",
                    err.response?.data || err.message
                );

                setCaptain(null);
                disconnectSocket();
                setAuth(false);
            }
        };

        checkCaptainAuth();

        return () => {
            isMounted = false;
        };
    }, [connectSocket, disconnectSocket, setCaptain]);

    if (auth === null) {
        return <div>Loading...</div>;
    }

    return auth
        ? children
        : <Navigate to="/captain-login" replace />;
};

export default CaptainProtected;
