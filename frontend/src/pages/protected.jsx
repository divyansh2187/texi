import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import { useContext } from "react";
import { UserDataContext } from "../context/UserContext";
import { SocketContext } from "../context/SocketContext";




const Protected = ({ children }) => {

  const [auth, setAuth] = useState(null);
  const { user, setUser } = useContext(UserDataContext);
  const { connectSocket } = useContext(SocketContext);

  useEffect(() => {

    const checkUserAuth = async () => {

      try {

        const res = await axiosInstance.get("/users/auth-check");

        setUser(res.data.user);
        connectSocket();
        setAuth(true);

      } catch (err) {

        setAuth(false);

      }

    };

    checkUserAuth();

}, [connectSocket, setUser]);

  // While checking authentication
  if (auth === null) {
    return <div>Loading...</div>;
  }

  // If authenticated → show protected page
  // Else → redirect to login
  return auth
    ? children
    : <Navigate to="/login" replace />;

};

export default Protected;