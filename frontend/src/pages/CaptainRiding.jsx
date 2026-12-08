
import React, { useState, useEffect, useContext, useRef } from "react";
import { CaptainDataContext } from "../context/CaptainContext";
import { SocketContext } from "../context/SocketContext";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getCaptainRoute } from "../api/map.api";

import {
  FaLocationArrow,
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaClock,
  FaUser,
  FaRoute,
  FaShieldAlt,
} from "react-icons/fa";
import { MdKeyboardArrowUp } from "react-icons/md";
import { useLocation } from "react-router-dom";
import ConfirmRidePOP from "../components/confirmRidePOP";

// CAPTAIN MARKER
const captainIcon = new L.DivIcon({
  className: "texi-captain-marker",
  html: `
    <div style="
      width:46px;
      height:46px;
      background:#17211D;
      border:3px solid #D7F36A;
      border-radius:50%;
      display:flex;
      align-items:center;
      justify-content:center;
      font-size:23px;
      box-shadow:0 4px 16px rgba(23,33,29,0.3);
    ">
      🚕
    </div>
  `,
  iconSize: [46, 46],
  iconAnchor: [23, 23],
});

// PASSENGER MARKER
const passengerIcon = new L.DivIcon({
  className: "texi-passenger-marker",
  html: `
    <div style="
      width:22px;
      height:22px;
      background:#D7F36A;
      border:4px solid #17211D;
      border-radius:50%;
      box-shadow:0 0 0 6px rgba(215,243,106,0.25),
                 0 2px 8px rgba(23,33,29,0.25);
    "></div>
  `,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

// DESTINATION MARKER
const destinationIcon = new L.DivIcon({
  className: "texi-destination-marker",
  html: `
    <div style="
      width:20px;
      height:20px;
      background:#E09B36;
      border:3px solid white;
      border-radius:50%;
      box-shadow:0 2px 8px rgba(23,33,29,0.3);
    "></div>
  `,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

// MAP UPDATER
const MapUpdater = ({ captainLocation }) => {
  const map = useMap();
  const hasCentered = useRef(false);

  useEffect(() => {
    if (!captainLocation) return;

    const position = [
      captainLocation.lat,
      captainLocation.lng,
    ];

    if (!hasCentered.current) {
      map.setView(position, 16);
      hasCentered.current = true;
    } else {
      map.panTo(position, { animate: true, duration: 0.5 });
    }
  }, [captainLocation, map]);

  return null;
};

// MAP RESIZE HANDLER
const MapResizeHandler = () => {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();

    const handleResize = () => {
      map.invalidateSize({
        animate: false,
        pan: false,
      });
    };

    let observer;

    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(handleResize);
      observer.observe(container);
    }

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, [map]);

  return null;
};

const CaptainRiding = () => {
  const { captain } = useContext(CaptainDataContext);
  const { sendMessage, receiveMessage } = useContext(SocketContext);
  const location = useLocation();

  const [ride, setRide] = useState(
    location.state?.ride?.data || location.state?.ride || {}
  );

  const [showDetails, setShowDetails] = useState(true);
  const [showOtpPopup, setShowOtpPopup] = useState(false);

  const [passengerLocation, setPassengerLocation] = useState(null);
  const [captainLocation, setCaptainLocation] = useState(null);

  const [remainingDistance, setRemainingDistance] = useState(null);
  const [remainingDuration, setRemainingDuration] = useState(null);
  const [routeCoordinates, setRouteCoordinates] = useState([]);

  const captainLocationRef = useRef(null);
  const passengerLocationRef = useRef(null);

  const lastRouteRef = useRef({
    captain: null,
    passenger: null,
  });

  captainLocationRef.current = captainLocation;
  passengerLocationRef.current = passengerLocation;

  // PASSENGER DETAILS
  const passengerName = ride?.userId?.fullname
    ? `${ride.userId.fullname.firstname || ""} ${ride.userId.fullname.lastname || ""}`.trim()
    : "Passenger";

  const pickup = ride?.pickup || "Pickup location";
  const destination = ride?.destination || "Destination";

  const fare = ride?.fare;
  const distance = ride?.distance;
  const duration = ride?.duration;

  const isOngoing = ride.status === "ongoing";
  const isAccepted = ride.status === "accepted";

  // CAPTAIN GPS + SOCKET
  useEffect(() => {
    if (!captain?._id) {
      console.log("Captain ID not available");
      return;
    }

    sendMessage("joinRoom", {
      userId: captain._id,
      userType: "captain",
    });

    if (!navigator.geolocation) {
      console.error("Geolocation is not supported");
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        const currentPosition = {
          lat: latitude,
          lng: longitude,
        };

        setCaptainLocation(currentPosition);

        sendMessage("update-location-captain", {
          captainId: captain._id,
          rideId: ride?._id,
          location: currentPosition,
        });
      },
      (error) => {
        console.error("Captain GPS error:", error.message);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1000,
        timeout: 15000,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [captain?._id, sendMessage]);

  // RECEIVE PASSENGER LIVE LOCATION
  useEffect(() => {
    if (!ride?._id) return;

    const cleanup = receiveMessage("user-location-updated", (data) => {
      if (String(data.rideId) !== String(ride._id)) return;

      setPassengerLocation(data.location);
    });

    return cleanup;
  }, [ride?._id, receiveMessage]);

  // LIVE ROUTE CALCULATION
  useEffect(() => {
    let isFetching = false;

    const getDistanceInMeters = (a, b) => {
      const toRad = (value) => (value * Math.PI) / 180;

      const dLat = toRad(b.lat - a.lat);
      const dLng = toRad(b.lng - a.lng);

      const value =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(a.lat)) *
          Math.cos(toRad(b.lat)) *
          Math.sin(dLng / 2) ** 2;

      return (
        6371000 *
        2 *
        Math.atan2(Math.sqrt(value), Math.sqrt(1 - value))
      );
    };

    const calculateRoute = async () => {
      const captainPos = captainLocationRef.current;
      const passengerPos = passengerLocationRef.current;

      if (!captainPos || isFetching) return;

      let targetPos = null;

      if (ride.status === "accepted") {
        targetPos = passengerPos;
      } else if (ride.status === "ongoing") {
        targetPos = ride.destinationCoordinates;
      } else {
        return;
      }

      if (
        !targetPos ||
        !Number.isFinite(Number(targetPos.lat)) ||
        !Number.isFinite(Number(targetPos.lng))
      ) {
        return;
      }

      const target = {
        lat: Number(targetPos.lat),
        lng: Number(targetPos.lng),
      };

      const previous = lastRouteRef.current;

      const hasMoved =
        !previous.captain ||
        !previous.target ||
        previous.stage !== ride.status ||
        getDistanceInMeters(previous.captain, captainPos) >= 30 ||
        getDistanceInMeters(previous.target, target) >= 30;

      if (!hasMoved) return;

      isFetching = true;

      try {
        const result = await getCaptainRoute(captainPos, target);

        if (result.success && result.data) {
          setRouteCoordinates(result.data.routeCoordinates || []);

          setRemainingDistance(
            result.data.distance?.kilometers ?? null
          );

          setRemainingDuration(
            result.data.duration?.minutes ?? null
          );

          lastRouteRef.current = {
            captain: { ...captainPos },
            target,
            stage: ride.status,
          };
        }
      } catch (error) {
        console.error("Route calculation failed:", error);
      } finally {
        isFetching = false;
      }
    };

    calculateRoute();

    const timer = setInterval(calculateRoute, 5000);

    return () => clearInterval(timer);
  }, [
    ride.status,
    ride.destinationCoordinates?.lat,
    ride.destinationCoordinates?.lng,
  ]);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#F4F6F2] text-[#17211D]">

      {/* LIVE GPS MAP */}
      <div className="absolute inset-0 z-0 md:right-[390px] xl:right-[430px]">
        <MapContainer
          center={[26.100748, 74.294059]}
          zoom={15}
          scrollWheelZoom={true}
          zoomControl={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* ROUTE SHADOW */}
          {routeCoordinates.length > 0 && (
            <>
              <Polyline
                positions={routeCoordinates}
                pathOptions={{
                  color: "#17211D",
                  weight: 9,
                  opacity: 0.16,
                  lineCap: "round",
                  lineJoin: "round",
                }}
              />

              <Polyline
                positions={routeCoordinates}
                pathOptions={{
                  color: "#8AAE27",
                  weight: 5,
                  opacity: 1,
                  lineCap: "round",
                  lineJoin: "round",
                }}
              />
            </>
          )}

          <MapUpdater captainLocation={captainLocation} />
          <MapResizeHandler />

          {/* CAPTAIN MARKER */}
          {captainLocation && (
            <Marker
              position={[
                captainLocation.lat,
                captainLocation.lng,
              ]}
              icon={captainIcon}
            />
          )}

          {/* PASSENGER MARKER */}
          {isAccepted && passengerLocation && (
            <Marker
              position={[
                passengerLocation.lat,
                passengerLocation.lng,
              ]}
              icon={passengerIcon}
            />
          )}

          {/* DESTINATION MARKER */}
          {isOngoing && ride.destinationCoordinates && (
            <Marker
              position={[
                ride.destinationCoordinates.lat,
                ride.destinationCoordinates.lng,
              ]}
              icon={destinationIcon}
            />
          )}
        </MapContainer>

        <style>{`
          .texi-captain-marker,
          .texi-passenger-marker,
          .texi-destination-marker {
            background: transparent;
            border: none;
          }

          .leaflet-container {
            font-family: Inter, sans-serif;
            background: #E9EEE7;
          }

          .leaflet-tile {
            filter: saturate(.82) contrast(.97);
          }

          .leaflet-control-attribution {
            font-size: 9px;
            background: rgba(255,255,255,.85);
            border-radius: 6px 0 0 0;
            padding: 3px 6px;
          }
        `}</style>
      </div>

      {/* STATUS PILL */}
      <div className="absolute left-1/2 top-4 z-20 -translate-x-1/2 md:left-[calc((100%-390px)/2)] xl:left-[calc((100%-430px)/2)]">
        <div className="flex items-center gap-3 whitespace-nowrap rounded-full border border-white/10 bg-[#17211D] px-5 py-3 shadow-xl">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute h-full w-full animate-ping rounded-full bg-[#D7F36A] opacity-70" />
            <span className="relative h-2.5 w-2.5 rounded-full bg-[#D7F36A]" />
          </span>

          <p className="text-sm font-semibold text-white">
            {isOngoing ? "Ride in progress" : "Heading to pickup"}
          </p>
        </div>
      </div>

      {/* CAPTAIN PANEL */}
      <section
        className={`absolute bottom-0 left-0 z-10 flex max-h-[75dvh] w-full flex-col overflow-hidden rounded-t-[28px] border border-[#E4E9E3] bg-white shadow-[0_-12px_40px_rgba(23,33,29,0.12)] transition-all duration-300 ${
          showDetails ? "h-[68dvh]" : "h-auto"
        } md:bottom-0 md:left-auto md:right-0 md:top-0 md:h-full md:max-h-none md:w-[390px] md:rounded-none md:rounded-l-[28px] xl:w-[430px]`}
      >

        {/* PANEL HEADER */}
        <div className="shrink-0 border-b border-[#E4E9E3] px-5 pb-4 pt-5 md:px-6 md:pb-5 md:pt-7">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#849087]">
                TEXI / CAPTAIN MODE
              </p>

              <h1 className="mt-2 text-xl font-bold tracking-tight text-[#17211D] md:text-2xl">
                {isOngoing ? "Head to destination" : "Reach your passenger"}
              </h1>

              <p className="mt-1 text-sm text-[#68746E]">
                {isOngoing
                  ? "Follow the route to complete the trip"
                  : "Navigate to the passenger's pickup point"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowDetails(!showDetails)}
              aria-label={showDetails ? "Collapse ride details" : "Expand ride details"}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F3F6EF] text-2xl text-[#17211D] transition hover:bg-[#E9EEE2]"
            >
              <MdKeyboardArrowUp
                className={`transition-transform duration-300 ${
                  showDetails ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#EFF7D9] px-3 py-2.5">
            <FaShieldAlt className="text-sm text-[#758C32]" />
            <p className="text-xs font-semibold text-[#526D18]">
              {isOngoing
                ? "Your location is being shared live"
                : "Live navigation is active"}
            </p>
          </div>
        </div>

        {/* COLLAPSED VIEW */}
        {!showDetails && (
          <div className="shrink-0 p-5 md:hidden">
            {isAccepted && (
              <button
                onClick={() => setShowOtpPopup(true)}
                className="w-full rounded-xl bg-[#D7F36A] px-4 py-4 text-sm font-bold text-[#17211D] transition hover:bg-[#C9E85A] active:scale-[0.99]"
              >
                I reached the passenger
              </button>
            )}

            {isOngoing && (
              <div className="flex items-center justify-between rounded-xl bg-[#F5F7F3] p-4">
                <div>
                  <p className="text-xs text-[#849087]">Remaining distance</p>
                  <p className="mt-1 text-lg font-bold text-[#17211D]">
                    {remainingDistance !== null
                      ? `${remainingDistance} km`
                      : "Calculating..."}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#849087]">ETA</p>
                  <p className="mt-1 text-lg font-bold text-[#17211D]">
                    {remainingDuration !== null
                      ? `${remainingDuration} min`
                      : "Calculating..."}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* EXPANDED CONTENT */}
        {showDetails && (
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 md:px-6 md:py-5">

            {/* PASSENGER CARD */}
            <div className="rounded-2xl border border-[#E4E9E3] bg-white p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F3F6EF]">
                  <FaUser className="text-lg text-[#68746E]" />
                </div>

                <div className="min-w-0">
                  <h2 className="truncate text-base font-bold text-[#17211D]">
                    {passengerName}
                  </h2>

                  <p className="mt-1 text-xs font-medium text-[#849087]">
                    Passenger
                  </p>
                </div>

                <div className="ml-auto shrink-0 rounded-full bg-[#EFF7D9] px-3 py-1.5">
                  <span className="text-[10px] font-bold text-[#526D18]">
                    BOOKED
                  </span>
                </div>
              </div>
            </div>

            {/* LOCATIONS */}
            <div className="mt-5 rounded-2xl border border-[#E4E9E3] p-4">
              <h3 className="mb-4 text-sm font-bold text-[#17211D]">
                Trip locations
              </h3>

              <div className="relative space-y-5">
                <div className="absolute bottom-3 left-[9px] top-3 border-l border-dashed border-[#C9D4C4]" />

                <div className="relative flex items-start gap-3">
                  <div className="z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#17211D] ring-4 ring-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D7F36A]" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#849087]">
                      Pickup
                    </p>
                    <p className="mt-1 break-words text-sm font-semibold leading-relaxed text-[#17211D]">
                      {pickup}
                    </p>
                  </div>
                </div>

                <div className="relative flex items-start gap-3">
                  <div className="z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D7F36A] ring-4 ring-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#17211D]" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#849087]">
                      Destination
                    </p>
                    <p className="mt-1 break-words text-sm font-semibold leading-relaxed text-[#17211D]">
                      {destination}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ROUTE INFORMATION */}
            <div className="mt-4">
              <div className="mb-3 flex items-center gap-2">
                <FaRoute className="text-sm text-[#758C32]" />
                <h3 className="text-sm font-bold text-[#17211D]">
                  Route information
                </h3>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-[#F5F7F3] p-3 text-center">
                  <p className="text-base font-extrabold text-[#17211D]">
                    {remainingDistance !== null
                      ? `${remainingDistance} km`
                      : distance
                        ? `${distance} km`
                        : "--"}
                  </p>
                  <p className="mt-1 text-[10px] font-medium leading-tight text-[#849087]">
                    {isOngoing ? "Remaining" : "Distance"}
                  </p>
                </div>

                <div className="rounded-xl bg-[#F5F7F3] p-3 text-center">
                  <FaClock className="mx-auto mb-1 text-sm text-[#758C32]" />
                  <p className="text-base font-extrabold text-[#17211D]">
                    {remainingDuration !== null
                      ? `${remainingDuration} min`
                      : duration
                        ? `${duration} min`
                        : "--"}
                  </p>
                  <p className="mt-1 text-[10px] font-medium leading-tight text-[#849087]">
                    {isOngoing ? "ETA" : "Duration"}
                  </p>
                </div>

                <div className="rounded-xl bg-[#F5F7F3] p-3 text-center">
                  <FaMoneyBillWave className="mx-auto mb-1 text-sm text-[#758C32]" />
                  <p className="text-base font-extrabold text-[#17211D]">
                    {fare != null ? `₹${fare}` : "--"}
                  </p>
                  <p className="mt-1 text-[10px] font-medium leading-tight text-[#849087]">
                    Fare
                  </p>
                </div>
              </div>
            </div>

            {/* REACHED PASSENGER */}
            {isAccepted && (
              <div className="mt-5">
                <button
                  onClick={() => setShowOtpPopup(true)}
                  className="w-full rounded-xl bg-[#D7F36A] px-4 py-4 text-sm font-bold text-[#17211D] shadow-sm transition hover:bg-[#C9E85A] active:scale-[0.99]"
                >
                  I reached the passenger
                </button>

                <p className="mt-3 text-center text-xs leading-relaxed text-[#849087]">
                  Verify the passenger's OTP before starting the ride.
                </p>
              </div>
            )}

            {isOngoing && (
              <div className="mt-5 rounded-xl border border-[#E4E9E3] bg-[#F8FAF6] p-4">
                <div className="flex items-center gap-2">
                  <FaLocationArrow className="text-sm text-[#758C32]" />
                  <p className="text-sm font-bold text-[#17211D]">
                    Navigation active
                  </p>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#68746E]">
                  Your live location and route are being updated while the ride is in progress.
                </p>
              </div>
            )}
          </div>
        )}

        {/* MOBILE BOTTOM SPACE */}
        <div className="h-[max(8px,env(safe-area-inset-bottom))] shrink-0 md:hidden" />
      </section>

      {/* OTP POPUP */}
      {showOtpPopup && isAccepted && (
        <div className="fixed inset-0 z-50 flex items-end bg-[#17211D]/60 backdrop-blur-sm md:items-center md:justify-center md:p-6">
          <div className="w-full md:max-w-[420px]">
            <ConfirmRidePOP
              ride={ride}
              setridePOPup={setShowOtpPopup}
              setConfirmRidePanel={setShowOtpPopup}
              onRideStarted={(updatedRide) => {
                setRide(updatedRide);
                setShowOtpPopup(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CaptainRiding;