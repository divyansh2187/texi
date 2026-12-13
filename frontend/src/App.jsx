
import React from "react";
import { Route, Routes } from "react-router-dom";

import Home from "./pages/Home";
import UserLogin from "./pages/UserLogin";
import UserSignup from "./pages/UserSignup";
import CaptainSignup from "./pages/CaptainSignup";
import CaptainLogin from "./pages/CaptainLogin";

import Homepage from "./pages/Homepage";
import CaptainHome from "./pages/CaptainHome";

import Protected from "./pages/protected";
import CaptainProtected from "./pages/protectedcap";

import AuthRedirect from "./components/AuthRedirect";
import NotFound from "./pages/Notfound";

import Riding from "./pages/Riding";
import CaptainRiding from "./pages/CaptainRiding";
import CaptainOngoingRide from "./pages/CaptainOngoingRide";

function App() {
    return (
        <Routes>
            {/* Authentication redirect */}
            <Route path="/" element={<AuthRedirect />} />

            {/* User authentication */}
            <Route path="/login" element={<UserLogin />} />
            <Route path="/signup" element={<UserSignup />} />

            {/* Captain authentication */}
            <Route path="/captain-login" element={<CaptainLogin />} />
            <Route path="/captain-signup" element={<CaptainSignup />} />

            {/* Protected user routes */}
            <Route
                path="/UserHome"
                element={
                    <Protected>
                        <Homepage />
                    </Protected>
                }
            />

            <Route
                path="/riding"
                element={
                    <Protected>
                        <Riding />
                    </Protected>
                }
            />

            {/* Protected captain routes */}
            <Route
                path="/CaptainHome"
                element={
                    <CaptainProtected>
                        <CaptainHome />
                    </CaptainProtected>
                }
            />

            <Route
                path="/captain-Riding"
                element={
                    <CaptainProtected>
                        <CaptainRiding />
                    </CaptainProtected>
                }
            />

            <Route
                path="/captain-OngoingRide"
                element={
                    <CaptainProtected>
                        <CaptainOngoingRide />
                    </CaptainProtected>
                }
            />

            {/* Unknown routes */}
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}

export default App;
