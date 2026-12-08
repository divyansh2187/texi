
import React, { useContext, useEffect, useState, useRef } from "react";
import {
  FaHome,
  FaMoneyBillWave,
  FaClock,
  FaStar,
  FaShieldAlt,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { SocketContext } from "../context/SocketContext";
import RideMap from "../components/RideMap";
import { getCaptainRoute } from "../api/map.api";

const getDistanceInMeters = (point1, point2) => {
  const toRadians = (value) => (value * Math.PI) / 180;
  const R = 6371000;

  const lat1 = toRadians(point1.lat);
  const lat2 = toRadians(point2.lat);
  const deltaLat = toRadians(point2.lat - point1.lat);
  const deltaLng = toRadians(point2.lng - point1.lng);

  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(deltaLng / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const Riding = ({
  pickup,
  destination,
  selectedVehicle,
  ride,
  rideStage,
  pickupCoordinates,
  destinationCoordinates,
  passengerLocation,
}) => {
  const navigate = useNavigate();
  const { receiveMessage } = useContext(SocketContext);

  const [captainLocation, setCaptainLocation] = useState(null);
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [remainingDistance, setRemainingDistance] = useState(null);
  const [remainingDuration, setRemainingDuration] = useState(null);

  const lastRouteRequest = useRef(null);
  const isFetchingRoute = useRef(false);
  const previousRideStage = useRef(rideStage);

  const vehicleNames = {
    car: "TexiGo",
    motorcycle: "Moto",
    moto: "Moto",
    auto: "Auto",
  };

  const vehicleName = vehicleNames[selectedVehicle] || "TexiGo";
  const captain = ride?.captainId;

  const captainName = captain?.fullname
    ? `${captain.fullname.firstname || ""} ${captain.fullname.lastname || ""}`.trim()
    : "Your Driver";

  const vehicleNumber =
    captain?.vehicle?.plate || "Vehicle details unavailable";

  const vehicleImage =
    selectedVehicle === "car"
      ? "https://tb-static.uber.com/prod/udam-assets/50b5e341-5426-42fd-acfe-037d63333de5.png"
      : selectedVehicle === "motorcycle" || selectedVehicle === "moto"
        ? "https://cn-geo1.uber.com/image-proc/crop/resizecrop/udam/format=auto/width=552/height=552/srcb64=aHR0cHM6Ly90Yi1zdGF0aWMudWJlci5jb20vcHJvZC91ZGFtLWFzc2V0cy85NTM4NTEyZC1mZGUxLTRmNzMtYmQ1MS05Y2VmZjRlMjU0ZjEucG5n"
        : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTiYZNGPspo5yDiYR9DP05wsjLh1skE79Jfng&s";

  // Receive captain's live location
  useEffect(() => {
    if (!ride?._id) return;

    const cleanup = receiveMessage("captain-location-updated", (data) => {
      if (String(data.rideId) !== String(ride._id)) return;

      setCaptainLocation(data.location);
    });

    return cleanup;
  }, [ride?._id, receiveMessage]);

  // Calculate route using the captain's live location
  useEffect(() => {
    let cancelled = false;

    if (previousRideStage.current !== rideStage) {
      lastRouteRequest.current = null;
      previousRideStage.current = rideStage;
      setRouteCoordinates([]);
      setRemainingDistance(null);
      setRemainingDuration(null);
    }

    const calculateRoute = async (origin, destinationPoint) => {
      if (!origin || !destinationPoint || isFetchingRoute.current) return;

      isFetchingRoute.current = true;

      try {
        const result = await getCaptainRoute(origin, destinationPoint);

        if (cancelled) return;

        if (result.success) {
          setRouteCoordinates(result.data.routeCoordinates || []);
          setRemainingDistance(
            result.data.distance?.kilometers ?? null
          );
          setRemainingDuration(
            result.data.duration?.minutes ?? null
          );

          lastRouteRequest.current = {
            location: { ...origin },
            time: Date.now(),
          };
        }
      } catch (error) {
        if (!cancelled) {
          console.error(
            "Route calculation error:",
            error.response?.data?.message || error.message
          );
        }
      } finally {
        isFetchingRoute.current = false;
      }
    };

    let origin = null;
    let target = null;

    if (rideStage === "accepted") {
      origin = captainLocation;
      target = passengerLocation || pickupCoordinates;
    } else if (rideStage === "ongoing") {
      origin = captainLocation;
      target = destinationCoordinates;
    }

    if (origin && target) {
      const previous = lastRouteRequest.current;
      const now = Date.now();

      if (!previous) {
        calculateRoute(origin, target);
      } else {
        const distanceMoved = getDistanceInMeters(
          previous.location,
          origin
        );

        if (distanceMoved >= 60 && now - previous.time >= 10000) {
          calculateRoute(origin, target);
        }
      }
    }

    return () => {
      cancelled = true;
    };
  }, [
    captainLocation,
    passengerLocation,
    pickupCoordinates,
    destinationCoordinates,
    rideStage,
  ]);

  const isAccepted = rideStage === "accepted";
  const isOngoing = rideStage === "ongoing";

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#F4F6F2] text-[#17211D]">
      {/* Live map */}
      <div className="absolute inset-0 z-0 md:right-[390px] xl:right-[430px]">
        <RideMap
          currentLocation={captainLocation}
          passengerLocation={isAccepted ? passengerLocation : null}
          captainLocation={captainLocation}
          isCaptainLocation={true}
          pickupCoordinates={pickupCoordinates}
          destinationCoordinates={destinationCoordinates}
          routeCoordinates={routeCoordinates}
          rideStage={rideStage}
        />
      </div>

      {/* Ride status */}
      <div className="absolute left-1/2 top-4 z-20 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full border border-white/10 bg-[#17211D] px-5 py-3 shadow-xl md:left-[calc((100%-390px)/2)] xl:left-[calc((100%-430px)/2)]">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D7F36A] opacity-70" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#D7F36A]" />
        </span>

        <p className="text-sm font-semibold text-white">
          {isAccepted ? "Captain is on the way" : "Ride in progress"}
        </p>
      </div>

      {/* Live navigation information */}
      {isOngoing && (
        <div className="absolute left-4 right-4 top-[76px] z-20 md:left-6 md:right-[414px] xl:right-[454px]">
          <div className="mx-auto flex max-w-xl items-center justify-between gap-4 rounded-2xl border border-[#E4E9E3] bg-white p-4 shadow-lg">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#68746E]">
                Remaining distance
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#17211D]">
                {remainingDistance !== null
                  ? `${remainingDistance} km`
                  : "Calculating..."}
              </h2>
            </div>

            <div className="h-10 w-px shrink-0 bg-[#E4E9E3]" />

            <div className="min-w-0">
              <p className="text-xs font-medium text-[#68746E]">
                Estimated arrival
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#17211D]">
                {remainingDuration !== null
                  ? `${remainingDuration} min`
                  : "Calculating..."}
              </h2>
            </div>
          </div>
        </div>
      )}

      {/* Ride details panel */}
      <section className="absolute bottom-0 left-0 z-10 flex max-h-[68dvh] w-full flex-col overflow-hidden rounded-t-[28px] border border-[#E4E9E3] bg-white shadow-[0_-12px_40px_rgba(23,33,29,0.12)] md:bottom-0 md:left-auto md:right-0 md:top-0 md:max-h-none md:w-[390px] md:rounded-none md:rounded-l-[28px] xl:w-[430px]">
        {/* Panel header */}
        <div className="shrink-0 border-b border-[#E4E9E3] px-5 pb-4 pt-5 md:px-6 md:pb-5 md:pt-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#849087]">
                TEXI / YOUR RIDE
              </p>
              <h1 className="mt-2 text-xl font-bold tracking-tight text-[#17211D] md:text-2xl">
                {isAccepted ? "Your driver is coming" : "Enjoy your ride"}
              </h1>
              <p className="mt-1 text-sm text-[#68746E]">
                {isAccepted
                  ? "Your booking is confirmed"
                  : "You're on your way to your destination"}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2 rounded-full bg-[#EFF7D9] px-3 py-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#8AAE27]" />
              <span className="text-xs font-bold text-[#526D18]">
                Live
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-[#F5F7F3] px-3 py-2.5">
            <FaShieldAlt className="text-sm text-[#758C32]" />
            <p className="text-xs font-medium text-[#536057]">
              Your ride is being tracked in real time
            </p>
          </div>
        </div>

        {/* Scrollable ride content */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 md:px-6 md:py-5">
          {/* Captain card */}
          <div className="rounded-2xl border border-[#E4E9E3] bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-2xl bg-[#F3F6EF] p-2">
                  <img
                    src={vehicleImage}
                    alt={vehicleName}
                    className="h-full w-full object-contain"
                  />
                </div>

                <div className="min-w-0">
                  <h2 className="truncate text-base font-bold text-[#17211D]">
                    {captainName}
                  </h2>
                  <p className="mt-1 text-sm text-[#68746E]">
                    {vehicleName}
                  </p>
                  <p className="mt-2 break-words text-sm font-extrabold uppercase tracking-wider text-[#17211D]">
                    {vehicleNumber}
                  </p>
                </div>
              </div>

              <div className="flex min-w-[82px] shrink-0 flex-col items-center rounded-xl bg-[#F5F7F3] px-3 py-3">
                <FaClock className="mb-2 text-sm text-[#758C32]" />
                <span className="text-[10px] font-medium text-[#849087]">
                  {isAccepted ? "Arriving" : "Status"}
                </span>
                <span className="mt-1 text-xs font-bold text-[#17211D]">
                  {isAccepted ? "2 mins away" : "On trip"}
                </span>
              </div>
            </div>

            {/* Captain stats */}
            <div className="mt-4 flex items-center justify-between rounded-xl bg-[#F5F7F3] px-3 py-3">
              <div className="flex items-center gap-2">
                <FaStar className="text-sm text-[#D5A72E]" />
                <span className="text-xs font-bold text-[#17211D]">
                  4.9
                </span>
              </div>

              <div className="h-4 w-px bg-[#DCE2DA]" />

              <span className="text-xs font-medium text-[#68746E]">
                324 Trips
              </span>

              <div className="h-4 w-px bg-[#DCE2DA]" />

              <span className="text-xs font-bold text-[#6C8D22]">
                Verified
              </span>
            </div>
          </div>

          {/* OTP */}
          {isAccepted && (
            <div className="mt-4 overflow-hidden rounded-2xl bg-[#17211D] p-4 text-white">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-white/60">
                    Share this OTP with your driver
                  </p>
                  <h2 className="mt-2 text-3xl font-black tracking-[0.3em] text-[#D7F36A]">
                    {ride?.otp || "----"}
                  </h2>
                </div>

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10">
                  <FaShieldAlt className="text-lg text-[#D7F36A]" />
                </div>
              </div>
              <p className="mt-3 border-t border-white/10 pt-3 text-[11px] text-white/50">
                Never share your OTP before meeting your driver
              </p>
            </div>
          )}

          {/* Pickup and destination */}
          <div className="mt-4 rounded-2xl border border-[#E4E9E3] bg-white p-4">
            <h3 className="mb-4 text-sm font-bold text-[#17211D]">
              Trip details
            </h3>

            <div className="relative space-y-5">
              <div className="absolute bottom-3 left-[9px] top-3 border-l border-dashed border-[#C9D4C4]" />

              <div className="relative flex items-start gap-3">
                <div className="z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#17211D] ring-4 ring-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D7F36A]" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#849087]">
                    Pickup location
                  </p>
                  <p className="mt-1 break-words text-sm font-semibold leading-relaxed text-[#17211D]">
                    {pickup || ride?.pickup || "Pickup unavailable"}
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
                    {destination || ride?.destination || "Destination unavailable"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Payment status */}
          <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#E4E9E3] bg-[#F8FAF6] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF0E4]">
                <FaMoneyBillWave className="text-[#526D18]" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#17211D]">
                  Payment
                </p>
                <p className="mt-0.5 text-xs text-[#849087]">
                  Complete after your ride
                </p>
              </div>
            </div>

            <span className="rounded-full bg-[#FFF2D8] px-3 py-1.5 text-[11px] font-bold text-[#946A1C]">
              Pending
            </span>
          </div>
        </div>

        {/* Bottom actions */}
        <div className="shrink-0 border-t border-[#E4E9E3] bg-white px-5 py-4 pb-[max(16px,env(safe-area-inset-bottom))] md:px-6 md:py-5">
          <button
            onClick={() => navigate("/UserHome")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D7F36A] px-4 py-3.5 text-sm font-bold text-[#17211D] transition-colors hover:bg-[#C9E85A] active:scale-[0.99]"
          >
            <FaHome className="text-base" />
            Back to home
          </button>
        </div>
      </section>
    </div>
  );
};

export default Riding;