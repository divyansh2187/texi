
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";

const AuthRedirect = () => {
    const [loading, setLoading] = useState(true);
    const [role, setRole] = useState(null);

    useEffect(() => {
        let isMounted = true;

        const checkAuth = async () => {
            try {
                const response = await axiosInstance.get("/auth/check");

                if (!isMounted) return;

                const sessions = response.data?.sessions;

                const userAuthenticated =
                    sessions?.user?.authenticated === true;

                const captainAuthenticated =
                    sessions?.captain?.authenticated === true;

                // Both sessions exist: prefer the user dashboard
                // as the default route.
                if (userAuthenticated) {
                    setRole("user");
                } else if (captainAuthenticated) {
                    setRole("captain");
                } else {
                    setRole(null);
                }

                console.log("Authentication sessions:", {
                    userAuthenticated,
                    captainAuthenticated,
                });

            } catch (err) {
                console.error(
                    "Authentication check failed:",
                    err.response?.data || err.message
                );

                if (isMounted) {
                    setRole(null);
                }

            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        checkAuth();

        return () => {
            isMounted = false;
        };
    }, []);

    if (loading) {
        return <div>Loading...</div>;
    }

    if (role === "user") {
        return <Navigate to="/UserHome" replace />;
    }

    if (role === "captain") {
        return <Navigate to="/CaptainHome" replace />;
    }

    return <Navigate to="/login" replace />;
};

export default AuthRedirect;
