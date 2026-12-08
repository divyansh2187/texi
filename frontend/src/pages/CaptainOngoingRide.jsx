
import React, { useContext, useEffect, useRef, useState } from "react";
import {
  FaRoad,
  FaClock,
  FaStar,
  FaCircle,
  FaLocationArrow,
  FaTimes,
  FaWallet,
  FaPowerOff,
  FaCar,
  FaArrowUpRightFromSquare,
} from "react-icons/fa";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useNavigate } from "react-router-dom";

import POPup from "../components/POPup";
import CaptainPickupPOP from "../components/CaptainPickupPOP";
import ConfirmRidePOP from "../components/confirmRidePOP";
import RideMap from "../components/RideMap";

import { CaptainDataContext } from "../context/CaptainContext";
import { SocketContext } from "../context/SocketContext";

import { confirmRide as confirmRideAPI } from "../api/ride.api";
import { logoutCaptain } from "../api/captainApi";

const CaptainHome = () => {
  const { captain, setCaptain } = useContext(CaptainDataContext);
  const {
    socket,
    sendMessage,
    receiveMessage,
    disconnectSocket,
  } = useContext(SocketContext);

  const navigate = useNavigate();

  const [ridePOPup, setridePOPup] = useState(false);
  const [pickupPanel, setPickupPanel] = useState(false);
  const [confirmRidePanel, setConfirmRidePanel] = useState(false);

  const [ride, setride] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [confirmRideError, setConfirmRideError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const ridePOPref = useRef(null);
  const pickupPOPref = useRef(null);
  const confirmRidePOPref = useRef(null);

  // LOGOUT
  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);
      await logoutCaptain();

      disconnectSocket();
      setCaptain(null);

      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Captain logout error:", err);
      alert(
        err.response?.data?.message ||
          "Unable to log out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  };

  // CONFIRM RIDE
  const confirmRide = async (rideId) => {
    try {
      setConfirmRideError("");

      const response = await confirmRideAPI(rideId);
      const confirmedRide = response?.data;

      if (!confirmedRide?._id) {
        setConfirmRideError(
          "Unable to confirm this ride. Please try again."
        );
        return;
      }

      setride(confirmedRide);

      navigate("/captain-Riding", {
        state: { ride: confirmedRide },
      });
    } catch (error) {
      console.error("Error confirming ride:", error);

      setConfirmRideError(
        error.response?.data?.message ||
          "Unable to accept this ride. Please try again."
      );
    }
  };

  // NEW RIDE POPUP ANIMATION
  useGSAP(() => {
    if (!ridePOPref.current) return;

    gsap.to(ridePOPref.current, {
      y: ridePOPup ? "0%" : "100%",
      duration: 0.5,
      ease: ridePOPup ? "power2.out" : "power2.in",
    });
  }, [ridePOPup]);

  // PICKUP POPUP ANIMATION
  useGSAP(() => {
    if (!pickupPOPref.current) return;

    gsap.to(pickupPOPref.current, {
      y: pickupPanel ? "0%" : "100%",
      duration: 0.5,
      ease: pickupPanel ? "power2.out" : "power2.in",
    });
  }, [pickupPanel]);

  // CONFIRM RIDE POPUP ANIMATION
  useGSAP(() => {
    if (!confirmRidePOPref.current) return;

    gsap.to(confirmRidePOPref.current, {
      y: confirmRidePanel ? "0%" : "100%",
      duration: 0.5,
      ease: confirmRidePanel ? "power2.out" : "power2.in",
    });
  }, [confirmRidePanel]);

  // CAPTAIN SOCKET + GPS
  useEffect(() => {
    if (!captain?._id) return;

    console.log("Captain ID:", captain._id);

    const joinCaptainRoom = () => {
      socket.emit("joinRoom", {
        userId: captain._id,
        userType: "captain",
      });
    };

    socket.on("connect", joinCaptainRoom);

    if (socket.connected) {
      joinCaptainRoom();
    }

    if (!navigator.geolocation) {
      console.error("Geolocation is not supported");
      return () => {
        socket.off("connect", joinCaptainRoom);
      };
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        setCurrentLocation({
          lat: latitude,
          lng: longitude,
        });

        sendMessage("update-location-captain", {
          captainId: captain._id,
          location: {
            lat: latitude,
            lng: longitude,
          },
        });
      },
      (error) => {
        console.error("Captain GPS error:", error.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 1000,
      }
    );

    return () => {
      socket.off("connect", joinCaptainRoom);
      navigator.geolocation.clearWatch(watchId);
    };
  }, [captain?._id, socket, sendMessage]);

  // RECEIVE NEW RIDE
  useEffect(() => {
    const handleNewRide = (rideData) => {
      console.log("New Ride Received:", rideData);

      setride(rideData);
      setridePOPup(true);
    };

    const cleanup = receiveMessage("new-ride", handleNewRide);

    return cleanup;
  }, [receiveMessage]);

  const captainName = `${captain?.fullname?.firstname || ""} ${
    captain?.fullname?.lastname || ""
  }`.trim();

  const captainImage =
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400";

  // CAPTAIN PROFILE
  const CaptainProfile = () => (
    <div className="flex items-center gap-3">
      <div className="relative shrink-0">
        <img
          className="h-14 w-14 rounded-2xl border border-[#39443C] object-cover"
          src={captainImage}
          alt="Captain"
        />
        <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-[3px] border-[#19211C] bg-[#C7F36B]" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="mb-1 text-[10px] font-bold uppercase tracking-[1.5px] text-[#89968E]">
          Captain account
        </p>
        <h2 className="truncate text-base font-bold capitalize text-white">
          {captainName || "Captain"}
        </h2>
        <p className="mt-1 text-[11px] text-[#9BA89F]">
          Texi driver partner
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p className="text-[10px] text-[#89968E]">Today's earnings</p>
        <p className="mt-1 text-lg font-extrabold text-[#C7F36B]">
          ₹2,450
        </p>
      </div>
    </div>
  );

  // DASHBOARD STATS
  const CaptainStats = () => {
    const stats = [
      {
        icon: <FaRoad />,
        value: "128 KM",
        label: "Distance",
      },
      {
        icon: <FaClock />,
        value: "9.5 Hrs",
        label: "Online",
      },
      {
        icon: <FaStar />,
        value: "4.9",
        label: "Rating",
      },
    ];

    return (
      <div className="rounded-[24px] border border-[#303B35] bg-[#202923] p-4">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#89968E]">
              Performance
            </p>
            <h3 className="mt-1 text-base font-bold text-white">
              Daily overview
            </h3>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#303D30] text-[#C7F36B]">
            <FaArrowUpRightFromSquare size={13} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#354139] bg-[#19211C] px-2 py-3 text-center"
            >
              <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-[#303D30] text-[#C7F36B]">
                {stat.icon}
              </div>

              <p className="mt-2 text-sm font-extrabold text-white">
                {stat.value}
              </p>

              <p className="mt-1 text-[10px] text-[#89968E]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ONLINE STATUS
  const OnlineStatus = () => (
    <div className="flex items-center gap-3 rounded-2xl border border-[#384536] bg-[#253126] p-3.5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#354832]">
        <FaCircle className="animate-pulse text-[10px] text-[#C7F36B]" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-white">You're online</p>
        <p className="mt-1 text-[11px] text-[#A4B0A9]">
          Ready to receive nearby ride requests
        </p>
      </div>

      <span className="rounded-full bg-[#354832] px-2.5 py-1 text-[9px] font-bold tracking-wider text-[#C7F36B]">
        ACTIVE
      </span>
    </div>
  );

  // LOGOUT BUTTON
  const LogoutButton = ({ mobile = false }) => (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loggingOut}
      className={`
        flex items-center justify-center gap-2 rounded-xl
        border border-[#39443C] bg-[#222C26]
        px-4 py-2.5 text-sm font-semibold text-[#D6DED8]
        transition hover:border-[#C7F36B] hover:text-[#C7F36B]
        disabled:cursor-not-allowed disabled:opacity-50
        ${mobile ? "px-3 py-2 text-xs" : ""}
      `}
    >
      <FaPowerOff size={12} />
      {loggingOut ? "Logging out..." : "Logout"}
    </button>
  );

  return (
    <div className="h-screen min-h-screen w-full overflow-hidden bg-[#151C19] text-white">

      {/* DESKTOP + TABLET */}
      <div className="hidden h-full w-full flex-col md:flex">

        {/* TOP NAVBAR */}
        <header className="z-20 flex h-[76px] shrink-0 items-center justify-between border-b border-[#303B35] bg-[#19211C] px-6 lg:px-9">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#C7F36B] text-[#172019]">
              <FaLocationArrow size={17} />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                texi<span className="text-[#C7F36B]">.</span>
              </h1>
              <p className="text-[9px] font-bold uppercase tracking-[2px] text-[#89968E]">
                Captain workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="hidden text-right lg:block">
              <p className="text-sm font-semibold text-white">
                Welcome back, {captain?.fullname?.firstname || "Captain"}
              </p>
              <p className="mt-1 text-[11px] text-[#89968E]">
                Manage your rides and daily activity
              </p>
            </div>

            <LogoutButton />
          </div>
        </header>

        {/* MAIN CONTENT */}
        <main className="flex min-h-0 flex-1">

          {/* MAP */}
          <section className="relative min-w-0 flex-1 bg-[#202923]">
            <div className="absolute inset-0">
              <RideMap
                currentLocation={currentLocation}
                pickupCoordinates={null}
                destinationCoordinates={null}
                routeCoordinates={[]}
              />
            </div>

            {/* MAP STATUS */}
            <div className="absolute left-5 top-5 z-[500] max-w-[calc(100%-2.5rem)] rounded-2xl border border-[#303B35] bg-[#19211C]/95 px-5 py-4 shadow-xl backdrop-blur-md">
              <div className="flex items-center gap-2">
                <FaCircle className="animate-pulse text-[9px] text-[#C7F36B]" />
                <p className="text-sm font-bold text-white">
                  You're online
                </p>
              </div>

              <p className="mt-1 text-xs text-[#A4B0A9]">
                Waiting for nearby ride requests
              </p>
            </div>

            {/* GPS STATUS */}
            <div className="absolute bottom-5 left-5 z-[500] flex items-center gap-3 rounded-2xl border border-[#303B35] bg-[#19211C]/95 px-4 py-3 shadow-xl backdrop-blur-md">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#303D30] text-[#C7F36B]">
                <FaLocationArrow size={13} />
              </div>

              <div>
                <p className="text-[10px] text-[#89968E]">
                  GPS connection
                </p>
                <p className="mt-1 text-xs font-bold text-white">
                  {currentLocation
                    ? "Location active"
                    : "Waiting for GPS..."}
                </p>
              </div>

              <span
                className={`h-2 w-2 rounded-full ${
                  currentLocation ? "bg-[#C7F36B]" : "bg-yellow-500"
                }`}
              />
            </div>
          </section>

          {/* RIGHT DASHBOARD */}
          <aside className="w-[340px] shrink-0 overflow-y-auto border-l border-[#303B35] bg-[#19211C] lg:w-[390px] xl:w-[420px]">
            <div className="space-y-5 p-5 lg:p-6">

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[2px] text-[#89968E]">
                  Captain workspace
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
                  Dashboard<span className="text-[#C7F36B]">.</span>
                </h2>
                <p className="mt-1 text-xs text-[#89968E]">
                  Your daily driving overview
                </p>
              </div>

              {/* PROFILE */}
              <div className="rounded-[24px] border border-[#303B35] bg-[#202923] p-4">
                <CaptainProfile />
              </div>

              {/* EARNINGS */}
              <div className="relative overflow-hidden rounded-[24px] bg-[#C7F36B] p-5 text-[#172019]">
                <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full border-[18px] border-black/5" />
                <div className="absolute -bottom-12 right-12 h-28 w-28 rounded-full border-[15px] border-black/5" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#394B2C]">
                      Today's earnings
                    </p>
                    <FaWallet size={17} />
                  </div>

                  <h3 className="mt-3 text-4xl font-extrabold tracking-tight">
                    ₹2,450
                  </h3>

                  <div className="mt-4 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#30452A]" />
                    <p className="text-[11px] font-semibold text-[#394B2C]">
                      Daily earnings overview
                    </p>
                  </div>
                </div>
              </div>

              {/* STATS */}
              <CaptainStats />

              {/* ONLINE STATUS */}
              <OnlineStatus />

              {/* GO OFFLINE - original button had no action */}
              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#39443C] bg-[#222C26] py-3.5 text-sm font-bold text-[#C7F36B] transition hover:border-[#C7F36B] hover:bg-[#29362B]"
              >
                <FaPowerOff size={13} />
                Go Offline
              </button>

              <p className="pb-2 text-center text-[10px] text-[#718077]">
                Drive safely. Your next ride is waiting.
              </p>
            </div>
          </aside>
        </main>
      </div>

      {/* MOBILE */}
      <div className="relative flex h-full w-full flex-col md:hidden">

        {/* MAP SECTION */}
        <div className="relative h-[58%] min-h-0 shrink-0 overflow-hidden bg-[#202923]">
          <div className="absolute inset-0 z-0">
            <RideMap
              currentLocation={currentLocation}
              pickupCoordinates={null}
              destinationCoordinates={null}
              routeCoordinates={[]}
            />
          </div>

          {/* MOBILE NAVBAR */}
          <div className="absolute left-0 top-0 z-20 flex w-full items-center justify-between px-4 pt-5">
            <div className="rounded-2xl border border-white/10 bg-[#19211C]/95 px-4 py-2.5 shadow-lg backdrop-blur-md">
              <h1 className="text-xl font-extrabold tracking-tight text-white">
                texi<span className="text-[#C7F36B]">.</span>
              </h1>
            </div>

            <LogoutButton mobile />
          </div>

          {/* ONLINE STATUS */}
          <div className="absolute left-1/2 top-[88px] z-20 -translate-x-1/2">
            <div className="flex items-center gap-2 whitespace-nowrap rounded-full border border-[#3D4A3E] bg-[#19211C]/95 px-4 py-2.5 shadow-lg backdrop-blur-md">
              <FaCircle className="animate-pulse text-[8px] text-[#C7F36B]" />
              <p className="text-xs font-semibold text-white">
                You're online
              </p>
            </div>
          </div>

          {/* GPS STATUS */}
          <div className="absolute bottom-9 left-4 z-20 rounded-2xl border border-[#3D4A3E] bg-[#19211C]/95 px-3.5 py-3 shadow-lg backdrop-blur-md">
            <div className="flex items-center gap-2">
              <FaLocationArrow className="text-xs text-[#C7F36B]" />
              <p className="text-[11px] font-bold text-white">
                {currentLocation ? "GPS active" : "Waiting for GPS"}
              </p>
            </div>
          </div>
        </div>

        {/* BOTTOM DASHBOARD */}
        <div className="relative z-30 -mt-5 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-t-[28px] border-t border-[#39443C] bg-[#19211C] px-4 pb-5 pt-5 shadow-[0_-12px_35px_rgba(0,0,0,0.3)]">

          {/* DRAG INDICATOR */}
          <div className="mx-auto -mt-2 h-1 w-10 shrink-0 rounded-full bg-[#4A574D]" />

          {/* CAPTAIN INFO */}
          <CaptainProfile />

          {/* EARNINGS */}
          <div className="flex items-center justify-between rounded-2xl bg-[#C7F36B] px-4 py-3.5 text-[#172019]">
            <div>
              <p className="text-[10px] font-bold text-[#394B2C]">
                Today's earnings
              </p>
              <p className="mt-1 text-2xl font-extrabold">₹2,450</p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#A9D34E]">
              <FaWallet size={17} />
            </div>
          </div>

          {/* STATS */}
          <CaptainStats />

          {/* STATUS */}
          <OnlineStatus />

          {/* GO OFFLINE - original button had no action */}
          <button
            type="button"
            className="flex w-full shrink-0 items-center justify-center gap-2 rounded-2xl border border-[#39443C] bg-[#222C26] py-3.5 text-sm font-bold text-[#C7F36B]"
          >
            <FaPowerOff size={13} />
            Go Offline
          </button>

          <p className="text-center text-[10px] text-[#718077]">
            Drive safely. Your next ride is waiting.
          </p>
        </div>
      </div>

      {/* CONFIRM RIDE ERROR */}
      {confirmRideError && (
        <div
          role="alert"
          className="fixed left-1/2 top-5 z-[2000] flex w-[90%] max-w-md -translate-x-1/2 items-center justify-between gap-3 rounded-2xl border border-red-500/30 bg-[#351F1F] px-4 py-3 text-red-200 shadow-xl"
        >
          <p className="text-sm font-medium">{confirmRideError}</p>

          <button
            type="button"
            onClick={() => setConfirmRideError("")}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-lg"
            aria-label="Dismiss error"
          >
            <FaTimes size={12} />
          </button>
        </div>
      )}

      {/* NEW RIDE POPUP */}
      <div
        ref={ridePOPref}
        className="fixed bottom-0 left-0 z-[1000] w-full translate-y-full md:left-auto md:right-6 md:w-[420px] md:max-w-[calc(100%-3rem)]"
      >
        <POPup
          setridePOPup={setridePOPup}
          setPickupPanel={setPickupPanel}
          confirmRide={confirmRide}
          ride={ride}
        />
      </div>

      {/* CAPTAIN PICKUP POPUP */}
      <div
        ref={pickupPOPref}
        className="fixed bottom-0 left-0 z-40 w-full translate-y-full md:left-auto md:right-6 md:w-[420px] md:max-w-[calc(100%-3rem)]"
      >
        <CaptainPickupPOP
          setridePOPup={setridePOPup}
          setPickupPanel={setPickupPanel}
          setConfirmRidePanel={setConfirmRidePanel}
          ride={ride}
        />
      </div>

      {/* CONFIRM RIDE POPUP */}
      <div
        ref={confirmRidePOPref}
        className="fixed bottom-0 left-0 z-50 w-full translate-y-full md:left-auto md:right-6 md:w-[420px] md:max-w-[calc(100%-3rem)]"
      >
        <ConfirmRidePOP
          setConfirmRidePanel={setConfirmRidePanel}
          setPickupPanel={setPickupPanel}
          ride={ride}
        />
      </div>
    </div>
  );
};

export default CaptainHome;