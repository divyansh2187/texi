
import React, { useState, useRef, useEffect, useContext } from "react";
import { CiUser } from "react-icons/ci";
import {
  FaMapMarkerAlt,
  FaLocationArrow,
  FaClock,
  FaCar,
  FaMotorcycle,
  FaBars,
  FaTimes,
} from "react-icons/fa";

import { useNavigate } from "react-router-dom";
import { logoutUser } from "../api/AuthApi";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { SlArrowDown } from "react-icons/sl";
import axiosInstance from "../api/axiosInstance";

import Suggestion from "../components/Suggestion";
import VehiclePanel from "../components/VehicalPanel";
import ConfirmRide from "../components/ConfirmRide";
import LookingForDriver from "../components/Looking";

import { getRideEstimate } from "../api/map.api";
import { createRide } from "../api/ride.api";

import { UserDataContext } from "../context/UserContext";
import { SocketContext } from "../context/SocketContext";

import Riding from "./Riding";
import RideMap from "../components/RideMap";

const Homepage = () => {
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [currentLocation, setCurrentLocation] = useState(null);

  const [panelOpen, setpanelOpen] = useState(false);
  const [vehicalpanel, setvehicalpanel] = useState(false);
  const [gettingPickup, setGettingPickup] = useState(false);

  const [selectedVehicle, setSelectedVehicle] = useState("car");

  const [confirmRide1, setConfirmRide1] = useState(false);
  const [lookingForDriver, setLookingForDriver] = useState(false);
  const [driverFound, setDriverFound] = useState(false);

  const [suggestions, setSuggestions] = useState([]);
  const [activeField, setActiveField] = useState("");


  const suggestionRequestRef = useRef(null);
  const lastSuggestionQueryRef = useRef("");

  const handleSearchSuggestions = async (field) => {
    const value = (
      field === "pickup" ? pickup : destination
    ).trim();

    if (value.length < 3) {
      setSuggestions([]);
      return;
    }

    const queryKey = `${field}:${value.toLowerCase()}`;

    // Prevent duplicate requests for the same search.
    if (lastSuggestionQueryRef.current === queryKey) {
      return;
    }

    // Cancel any previous request.
    suggestionRequestRef.current?.abort();

    const controller = new AbortController();
    suggestionRequestRef.current = controller;

    setActiveField(field);
    setpanelOpen(true);
    setSuggestions([]);
    setError(null);

    try {
      const res = await axiosInstance.get("/map/suggestions", {
        params: { input: value },
        signal: controller.signal,
        timeout: 15000,
      });

      if (!controller.signal.aborted) {
        setSuggestions(res.data?.data || []);
        lastSuggestionQueryRef.current = queryKey;
      }
    } catch (err) {
      if (err.code !== "ERR_CANCELED") {
        console.error("Suggestion request failed:", {
          status: err.response?.status,
          message: err.response?.data?.message || err.message,
        });

        setError(
          err.response?.data?.message ||
          "Unable to search addresses. Please try again."
        );
      }
    }
  };


  const [rideEstimate, setRideEstimate] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [creatingRide, setCreatingRide] = useState(false);
  const creatingRideRef = useRef(false);

  const [Ride, setRide] = useState(null);
  const [rideStage, setRideStage] = useState("searching");

  const panelref = useRef(null);
  const vehicalpanelref = useRef(null);
  const panelcloseref = useRef(null);
  const confirmrideref = useRef(null);
  const lookingref = useRef(null);

  const { user: User, setUser } = useContext(UserDataContext);
  const navigate = useNavigate();
  const { socket, sendMessage, receiveMessage, disconnectSocket } = useContext(SocketContext);

  const handleLogout = async () => {
    try {
      await logoutUser();

      disconnectSocket();
      setUser(null);

      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Logout error:", err);

      setError(
        err.response?.data?.message || "Unable to log out. Please try again."
      );
    }
  };


  // Mobile booking sheet animation
  useGSAP(() => {
    if (!panelref.current) return;

    gsap.to(panelref.current, {
      height: panelOpen ? "70dvh" : "260px",
      duration: 0.4,
      ease: "power2.inOut",
    });

    gsap.to(panelcloseref.current, {
      opacity: panelOpen ? 1 : 0,
      duration: 0.25,
    });
  }, [panelOpen]);


  // Vehicle panel animation - mobile
  useGSAP(() => {
    if (vehicalpanel) {
      gsap.to(vehicalpanelref.current, {
        y: "0%",
        duration: 0.5,
        ease: "power2.out",
      });
    } else {
      gsap.to(vehicalpanelref.current, {
        y: "100%",
        duration: 0.5,
        ease: "power2.in",
      });
    }
  }, [vehicalpanel]);

  // Confirm ride panel animation - mobile
  useGSAP(() => {
    if (confirmRide1) {
      gsap.to(confirmrideref.current, {
        y: "0%",
        duration: 0.5,
        ease: "power2.out",
      });
    } else {
      gsap.to(confirmrideref.current, {
        y: "100%",
        duration: 0.5,
        ease: "power2.in",
      });
    }
  }, [confirmRide1]);

  // Looking for driver panel animation - mobile
  useGSAP(() => {
    if (lookingForDriver) {
      gsap.to(lookingref.current, {
        y: "0%",
        duration: 0.5,
        ease: "power2.out",
      });
    } else {
      gsap.to(lookingref.current, {
        y: "100%",
        duration: 0.5,
        ease: "power2.in",
      });
    }
  }, [lookingForDriver]);


  // Clear suggestions and reset search tracking when panel closes.
useEffect(() => {
  if (!panelOpen) {
    suggestionRequestRef.current?.abort();
    suggestionRequestRef.current = null;

    setSuggestions([]);

    // Allow the same address to be searched again.
    lastSuggestionQueryRef.current = "";
  }
}, [panelOpen]);

  // Get fare, duration and distance
  const handleFindRide = async () => {
    if (!pickup.trim() || !destination.trim()) {
      setError("Please enter both pickup and destination.");
      return;
    }

    try {
      setError(null);
      setLoading(true);

      const estimate = await getRideEstimate(pickup, destination);

      setRideEstimate(estimate);
      setvehicalpanel(true);
      console.log("Vehicle panel should open:", true);
      setpanelOpen(false);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to calculate ride estimate.");
    } finally {
      setLoading(false);
    }
  };

  // Create ride
  const handleCreateRide = async () => {

    if (creatingRideRef.current) return;

    if (!currentLocation) {
      setError("Your GPS location is not available. Please allow location access.");
      return;
    }

    const destinationCoords = rideEstimate?.data?.destinationCoordinates;

    if (
      !destinationCoords ||
      !Number.isFinite(Number(destinationCoords.lat)) ||
      !Number.isFinite(Number(destinationCoords.lng))
    ) {
      setError("Destination coordinates are unavailable. Please search again.");
      return;
    }

    const rideData = {
      pickup,
      pickupCoordinates: {
        lat: currentLocation.lat,
        lng: currentLocation.lng,
      },
      destination,
      destinationCoordinates: {
        lat: Number(destinationCoords.lat),
        lng: Number(destinationCoords.lng),
      },
      vehicleType: selectedVehicle,
      fare: rideEstimate?.data?.fare?.[selectedVehicle] || 0,
    };

    try {
      creatingRideRef.current = true;
      setCreatingRide(true);
      setError(null);

      const result = await createRide(rideData);

      setLookingForDriver(true);
      setError(null);
    } catch (err) {
      console.error("Create ride error:", err);

      if (!err.response) {
        setError("Unable to connect to the server. Check your internet connection and try again.");
      } else {
        setError(
          err.response.data?.message ||
          "Unable to create your ride. Please try again."
        );
      }
    } finally {
      creatingRideRef.current = false;
      setCreatingRide(false);
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setGettingPickup(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        try {
          // Update current GPS location
          setCurrentLocation({
            lat: latitude,
            lng: longitude,
          });

          // Fetch address only after button click
          const res = await axiosInstance.get(
            "/map/reverse-geocode",
            {
              params: {
                lat: latitude,
                lng: longitude,
              },
              timeout: 20000,
            }
          );

          const address = res.data.data?.address;

          if (!address) {
            throw new Error("Unable to identify your current address.");
          }

          setPickup(address);
          setActiveField("pickup");
          setpanelOpen(false);

        } catch (err) {
          console.error("Current location lookup failed:", {
            status: err.response?.status,
            message: err.response?.data?.message || err.message,
          });

          setError(
            err.response?.data?.message ||
            "Unable to fetch your address. Please try again."
          );
        } finally {
          setGettingPickup(false);
        }
      },
      (geoError) => {
        setGettingPickup(false);

        const messages = {
          1: "Please allow location access to use your current location.",
          2: "Your location is unavailable. Please check your device location settings.",
          3: "Location request timed out. Please enable GPS or try again."
        };

        setError(
          messages[geoError.code] ||
          "Unable to access your current location."
        );
      },
      {
        enableHighAccuracy: false,
        timeout: 30000,
        maximumAge: 60000,
      }
    );
  };


  // Passenger receives ride confirmation
  useEffect(() => {
    const cleanup = receiveMessage("ride-confirmed", (data) => {
      console.log("Ride confirmed:", data);

      setRide(data.ride);
      setRideStage("accepted");

      setLookingForDriver(false);
      setConfirmRide1(false);
      setvehicalpanel(false);
      setDriverFound(true);
    });

    return cleanup;
  }, [receiveMessage]);

  // Passenger receives ride started event
  useEffect(() => {
    const cleanup = receiveMessage("ride-started", (data) => {
      console.log("Ride started:", data);

      setRide(data.ride);
      setRideStage("ongoing");
      setDriverFound(false);
    });

    return cleanup;
  }, [receiveMessage]);

  // Passenger receives ride completed event
  useEffect(() => {
    const cleanup = receiveMessage("ride-completed", (data) => {
      console.log("Ride completed:", data);

      setRide(data.ride);
      setRideStage("completed");
      setDriverFound(false);
    });

    return cleanup;
  }, [receiveMessage]);


  // Passenger GPS tracking (coordinates only; no automatic reverse geocoding)
  useEffect(() => {
    if (!navigator.geolocation) {
      console.error("Geolocation is not supported");
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setCurrentLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        console.error("Passenger GPS error:", error.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 1000,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, []);




  // Join passenger socket room and handle reconnection
  useEffect(() => {
    if (!User?._id) return;

    const joinPassengerRoom = () => {
      console.log("Joining passenger room:", User._id);

      // Backend identifies the passenger using verified JWT data.
      socket.emit("joinRoom");
    };

    socket.on("connect", joinPassengerRoom);

    // Handle an already-connected socket.
    if (socket.connected) {
      joinPassengerRoom();
    }

    return () => {
      socket.off("connect", joinPassengerRoom);
    };
  }, [User?._id, socket]);


 
  // Share passenger live GPS with assigned captain
  useEffect(() => {
    const canShareLocation =
      (rideStage === "accepted" || rideStage === "ongoing") &&
      Boolean(Ride?._id) &&
      Boolean(User?._id) &&
      Boolean(currentLocation);

    if (!canShareLocation) return;

    const sendPassengerLocation = () => {
      if (!socket.connected) return;

      console.log("Sharing passenger GPS:", currentLocation);

      sendMessage("update-location-user", {
        rideId: Ride._id,
        location: {
          lat: currentLocation.lat,
          lng: currentLocation.lng,
        },
      });
    };

    // Send whenever the location changes.
    sendPassengerLocation();

    // Resend the latest location after reconnection.
    socket.on("connect", sendPassengerLocation);

    return () => {
      socket.off("connect", sendPassengerLocation);
    };
  }, [
    rideStage,
    Ride?._id,
    User?._id,
    currentLocation,
    socket,
    sendMessage,
  ]);

  // Render passenger ride screen after acceptance
  if (rideStage === "accepted" || rideStage === "ongoing") {
    return (
      <Riding
        pickup={Ride?.pickup}
        destination={Ride?.destination}
        selectedVehicle={Ride?.vehicleType}
        ride={Ride}
        rideStage={rideStage}
        pickupCoordinates={
          Ride?.pickupCoordinates || rideEstimate?.data?.pickupCoordinates
        }
        destinationCoordinates={
          Ride?.destinationCoordinates ||
          rideEstimate?.data?.destinationCoordinates
        }
        passengerLocation={currentLocation}
      />
    );
  }

  // Ride completed screen
  if (rideStage === "completed") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F1F5EF] p-5">
        <div className="bg-white rounded-3xl shadow-lg p-8 text-center w-full max-w-md">
          <div className="w-20 h-20 bg-green-100 flex items-center justify-center rounded-full mx-auto mb-5">
            <span className="text-[#63851E] text-4xl">✓</span>
          </div>

          <h1 className="text-2xl font-bold text-[#17211D]">
            Ride Completed!
          </h1>

          <p className="text-[#68746E] mt-2">
            You have successfully reached your destination.
          </p>

          <div className="bg-[#F1F5EF] rounded-2xl p-4 mt-6 text-left">
            <p className="text-sm text-[#68746E]">Pickup</p>
            <p className="font-semibold">{Ride?.pickup}</p>

            <p className="text-sm text-[#68746E] mt-4">Destination</p>
            <p className="font-semibold">{Ride?.destination}</p>

            <div className="border-t border-[#D8E0D8] mt-4 pt-4 flex justify-between">
              <span className="font-semibold">Total Fare</span>
              <span className="font-bold text-lg">₹{Ride?.fare}</span>
            </div>
          </div>

          <button
            onClick={() => {
              setRide(null);
              setRideStage("searching");
              setDriverFound(false);

              setLookingForDriver(false);
              setConfirmRide1(false);
              setvehicalpanel(false);
              setpanelOpen(false);

              setPickup("");
              setDestination("");
              setRideEstimate(null);
              setError(null);
            }}
            className="w-full bg-[#17211D] text-white py-4 rounded-2xl font-semibold mt-6"
          >
            Book Another Ride
          </button>
        </div>
      </div>
    );
  }

  const formatDuration = (minutes) => {
    if (minutes == null) return "--";

    if (minutes < 60) {
      return `${Math.round(minutes)} min`;
    }

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.round(minutes % 60);

    return remainingMinutes
      ? `${hours} hr ${remainingMinutes} min`
      : `${hours} hr`;
  };

  const vehicleOptions = [
    {
      id: "car",
      name: "TexiGo",
      description: "Affordable, comfortable rides",
      capacity: "4 seats",
      image:
        "https://tb-static.uber.com/prod/udam-assets/50b5e341-5426-42fd-acfe-037d63333de5.png",
    },
    {
      id: "motorcycle",
      name: "Moto",
      description: "Quick and affordable bike rides",
      capacity: "1 seat",
      image:
        "https://cn-geo1.uber.com/image-proc/crop/resizecrop/udam/format=auto/width=552/height=552/srcb64=aHR0cHM6Ly90Yi1zdGF0aWMudWJlci5jb20vcHJvZC91ZGFtLWFzc2V0cy85NTM4NTEyZC1mZGUxLTRmNzMtYmQ1MS05Y2VmZjRlMjU0ZjEucG5n",
    },
    {
      id: "auto",
      name: "Auto",
      description: "Budget-friendly everyday rides",
      capacity: "3 seats",
      image:
        "https://tb-static.uber.com/prod/udam-assets/4e718d5c-e431-59c5-acb5-ac40c26c24df.webp",
    },
  ];

  return (
    <>
      {/* ================================================== */}
      {/* DESKTOP AND TABLET LAYOUT */}
      {/* ================================================== */}

      <div className="hidden md:flex flex-col h-screen w-full overflow-hidden bg-[#F5F7F3]">
        {/* Top navigation */}
        <header className="h-[76px] shrink-0 bg-white border-b border-[#E4E9E3] flex items-center justify-between px-7 lg:px-10 z-30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D7F36A] flex items-center justify-center shadow-sm">
              <FaLocationArrow className="text-[#17211D] text-lg" />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#17211D]">
                texi
              </h1>
              <p className="text-[10px] tracking-[0.2em] text-[#87928B] uppercase">
                Move freely
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <span className="text-sm text-[#68746E] hidden lg:block">
              Your everyday ride, made simple.
            </span>

            <button
              onClick={handleLogout}
              className="px-5 py-2.5 rounded-xl bg-black text-white hover:bg-[#26352E] transition font-semibold text-sm"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Main workspace */}
        <main className="flex-1 min-h-0 flex">
          {/* Map area */}
          <section className="relative flex-1 min-w-0">
            <div className="absolute inset-0">
              <RideMap
                currentLocation={currentLocation}
                pickupCoordinates={rideEstimate?.data?.pickupCoordinates}
                destinationCoordinates={
                  rideEstimate?.data?.destinationCoordinates
                }
                routeCoordinates={rideEstimate?.data?.routeCoordinates || []}
              />
            </div>

            {/* Map label */}
            <div className="absolute top-5 left-5 z-[500] bg-white/95 backdrop-blur-md rounded-xl px-4 py-3 shadow-lg border border-white/70">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-[#8BAF35] rounded-full animate-pulse" />
                <span className="text-sm font-semibold text-[#26352E]">
                  Live map
                </span>
              </div>
              <p className="text-xs text-[#68746E] mt-1">
                Your location and route
              </p>
            </div>
          </section>

          {/* Right-side booking panel */}
          <aside className="w-[320px] lg:w-[380px] xl:w-[420px] shrink-0 bg-[#F5F7F3] border-l border-[#E4E9E3] flex flex-col overflow-y-auto">
            <div className="p-5 lg:p-6 space-y-5">
              {/* Panel heading */}
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#87928B] font-semibold">
                    Passenger
                  </p>
                  <h2 className="text-2xl font-bold text-[#17211D] mt-1">
                    {lookingForDriver
                      ? "Finding your ride"
                      : confirmRide1
                        ? "Confirm your ride"
                        : vehicalpanel
                          ? "Choose your ride"
                          : "Where to?"}
                  </h2>
                  <p className="text-sm text-[#68746E] mt-1">
                    {lookingForDriver
                      ? "We're looking for a nearby captain."
                      : "Plan your journey with Texi."}
                  </p>
                </div>

                <button
                  onClick={() => {
                    setPickup("");
                    setDestination("");
                    setRideEstimate(null);
                    setvehicalpanel(false);
                    setConfirmRide1(false);
                    setLookingForDriver(false);
                    setError(null);
                  }}
                  className="w-9 h-9 rounded-full bg-white border border-[#E4E9E3] flex items-center justify-center text-[#68746E] hover:text-black"
                  title="Reset booking"
                >
                  <FaTimes />
                </button>
              </div>

              {/* Error message */}
              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* Looking for driver */}
              {lookingForDriver ? (
                <div className="bg-white rounded-2xl border border-[#E4E9E3] p-4 shadow-sm">
                  <LookingForDriver
                    selectedVehicle={selectedVehicle}
                    setLookingForDriver={setLookingForDriver}
                  />
                </div>
              ) : confirmRide1 ? (
                /* Confirm ride card */
                <div className="bg-white rounded-2xl border border-[#E4E9E3] p-4 shadow-sm min-h-[400px]">
                  <ConfirmRide
                    setConfirmRide={setConfirmRide1}
                    selectedVehicle={selectedVehicle}
                    setLookingForDriver={setLookingForDriver}
                    pickup={pickup}
                    destination={destination}
                    creatingRide={creatingRide}
                    rideEstimate={rideEstimate}
                    handleCreateRide={handleCreateRide}
                    setvehicalpanel={setvehicalpanel}
                  />
                </div>
              ) : vehicalpanel ? (
                /* Vehicle selection cards */
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white border border-[#E4E9E3] rounded-xl p-3">
                      <p className="text-xs text-[#68746E]">Distance</p>
                      <p className="font-bold text-[#17211D] mt-1">
                        {rideEstimate?.data?.distance?.kilometers ?? "--"} km
                      </p>
                    </div>

                    <div className="bg-white border border-[#E4E9E3] rounded-xl p-3">
                      <p className="text-xs text-[#68746E]">Estimated time</p>
                      <p className="font-bold text-[#17211D] mt-1">
                        {formatDuration(
                          rideEstimate?.data?.duration?.minutes
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {vehicleOptions.map((vehicle) => {

                      const isSelected = selectedVehicle === vehicle.id;

                      return (
                        <button
                          key={vehicle.id}
                          type="button"
                          onClick={() => {
                            setSelectedVehicle(vehicle.id);
                            setConfirmRide1(true);
                            setvehicalpanel(false);
                          }}
                          className={`w-full flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition ${isSelected
                            ? "border-[#B7D65B] bg-[#F4F9E4] shadow-[0_8px_24px_rgba(120,150,45,0.12)]"
                            : "border-[#E4E9E3] bg-white hover:border-[#A8B39F]"
                            }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-20 h-16 shrink-0 flex items-center justify-center">
                              <img
                                src={vehicle.image}
                                alt={vehicle.name}
                                className="w-full h-full object-contain"
                              />
                            </div>

                            <div className="min-w-0">
                              <h3 className="font-bold text-[#17211D]">
                                {vehicle.name}
                              </h3>
                              <p className="text-xs text-[#68746E] mt-1">
                                {vehicle.description}
                              </p>
                              <p className="text-[11px] text-[#87928B] mt-1">
                                {vehicle.capacity}
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="font-bold text-[#17211D]">
                              ₹
                              {rideEstimate?.data?.fare?.[vehicle.id] ?? "--"}
                            </p>
                            <p className="text-[10px] text-[#87928B] mt-1">
                              Estimated
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => {
                      setvehicalpanel(false);
                      setpanelOpen(true);
                    }}
                    className="w-full py-3 rounded-xl border border-[#E4E9E3] bg-white text-sm font-semibold text-[#58665E] hover:bg-[#F8FAF7]"
                  >
                    Edit locations
                  </button>
                </div>
              ) : (
                /* Booking form */
                <div className="space-y-4">
                  <div className="bg-white border border-[#E4E9E3] rounded-2xl p-4 shadow-sm">
                    <div className="flex gap-3">
                      <div className="flex flex-col items-center pt-3">
                        <span className="w-3 h-3 rounded-full border-[3px] border-[#26352E] bg-white" />
                        <span className="w-px h-12 bg-[#D8E0D8]" />
                        <span className="w-3 h-3 rounded-full bg-red-500" />
                      </div>

                      <div className="flex-1 space-y-3 min-w-0">
                        <div>
                          <label className="block text-xs font-semibold text-[#68746E] mb-2">
                            PICKUP LOCATION
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={pickup}
                              onChange={(e) => {
  setPickup(e.target.value);
  lastSuggestionQueryRef.current = "";
}}
                              onFocus={() => {
                                setActiveField("pickup");
                                setpanelOpen(true);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleSearchSuggestions("pickup");
                                }
                              }}
                              placeholder="Enter pickup location"
                              className="flex-1 min-w-0 bg-[#F8FAF7] border border-[#E4E9E3] rounded-xl px-3 py-3 text-sm text-[#17211D] outline-none focus:border-[#A8C85A] focus:ring-2 focus:ring-[#EEF5D8]"
                            />
                            <button
                              type="button"
                              onClick={handleUseCurrentLocation}
                              disabled={gettingPickup}
                              title="Use my current location"
                              className="shrink-0 px-3 rounded-xl bg-[#D7F36A] hover:bg-[#C9E85A] disabled:opacity-50 text-[#17211D] flex items-center justify-center gap-2 transition"
                            >
                              <FaLocationArrow className={gettingPickup ? "animate-pulse" : ""} />
                              <span className="text-xs font-semibold whitespace-nowrap">
                                {gettingPickup ? "Locating..." : "My location"}
                              </span>
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#68746E] mb-2">
                            DESTINATION
                          </label>
                          <input
                            type="text"
                            value={destination}
                            onChange={(e) => {
  setDestination(e.target.value);
  lastSuggestionQueryRef.current = "";
}}
                            onFocus={() => {
                              setActiveField("destination");
                              setpanelOpen(true);
                            }}
                            onKeyDown={(e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    handleSearchSuggestions("destination");
  }
}}
                            placeholder="Where are you going?"
                            className="w-full bg-[#F8FAF7] border border-[#E4E9E3] rounded-xl px-3 py-3 text-sm text-[#17211D] outline-none focus:border-[#A8C85A] focus:ring-2 focus:ring-[#EEF5D8]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Desktop suggestions */}
                  {panelOpen && suggestions.length > 0 && (
                    <div className="bg-white rounded-2xl border border-[#E4E9E3] shadow-sm overflow-hidden max-h-64 overflow-y-auto">
                      <Suggestion
                        suggestions={suggestions}
                        activeField={activeField}
                        setPickup={setPickup}
                        setDestination={setDestination}
                        setpanelOpen={setpanelOpen}
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleFindRide}
                    className="w-full bg-[#D7F36A] hover:bg-[#C9E85A] disabled:opacity-50 text-[#17211D] py-4 rounded-xl font-semibold transition flex items-center justify-center gap-2 shadow-sm"
                  >
                    {loading ? "Calculating route..." : "Find a ride"}
                    {!loading && <FaLocationArrow />}
                  </button>

                  <div className="bg-white rounded-2xl border border-[#E4E9E3] p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#F1F5EF] rounded-xl flex items-center justify-center">
                        <FaMapMarkerAlt className="text-[#3E4C44]" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-[#17211D]">
                          Live location
                        </h3>
                        <p className="text-xs text-[#68746E] mt-1">
                          {currentLocation
                            ? "Your GPS location is available"
                            : "Waiting for location permission"}
                        </p>
                      </div>
                      <span
                        className={`ml-auto w-2.5 h-2.5 rounded-full ${currentLocation ? "bg-[#8BAF35]" : "bg-[#D7F36A]"
                          }`}
                      />
                    </div>
                  </div>

                  <p className="text-xs text-center text-[#87928B]">
                    Safe, simple and reliable rides with Texi.
                  </p>
                </div>
              )}
            </div>
          </aside>
        </main>
      </div>


      {/* ================================================== */}
      {/* REDESIGNED MOBILE LAYOUT */}
      {/* ================================================== */}

      <div className="md:hidden fixed inset-0 h-[100dvh] w-full overflow-hidden bg-[#F5F7F3]">

        {/* Interactive Map */}
        <div className="absolute inset-0 z-0">
          <RideMap
            currentLocation={currentLocation}
            pickupCoordinates={rideEstimate?.data?.pickupCoordinates}
            destinationCoordinates={
              rideEstimate?.data?.destinationCoordinates
            }
            routeCoordinates={rideEstimate?.data?.routeCoordinates || []}
          />
        </div>

        {/* Top Navigation */}
        <header
          className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-5 pb-4"
          style={{ paddingTop: "max(env(safe-area-inset-top), 14px)" }}
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#D7F36A] flex items-center justify-center shadow-lg">
              <FaLocationArrow className="text-[#17211D] text-lg" />
            </div>

            <div>
              <h1 className="text-[26px] font-bold tracking-tight text-[#17211D] leading-none">
                texi
              </h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#68746E] mt-1">
                Move freely
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2.5 rounded-xl bg-white/95 backdrop-blur-md border border-[#E4E9E3] shadow-sm text-sm font-semibold text-[#17211D] active:scale-95 transition"
          >
            Logout
          </button>
        </header>


        {/* Bottom Booking Interface */}
        <div className="absolute inset-0 z-10 flex flex-col justify-end pointer-events-none">

          {/* Unified Expanding Booking Sheet */}
          <section
            ref={panelref}
            className="h-[260px] max-h-[85dvh] shrink-0 w-full flex flex-col overflow-hidden bg-white rounded-t-[30px] shadow-[0_-8px_35px_rgba(0,0,0,0.10)] pointer-events-auto"
          >
            {/* Heading */}
            <div className="shrink-0 px-5 pt-5 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#87928B]">
                    Your next journey
                  </p>
                  <h2 className="text-[23px] font-bold tracking-tight text-[#17211D] mt-1">
                    Where to?
                  </h2>
                </div>

                <button
                  type="button"
                  ref={panelcloseref}
                  onClick={() => setpanelOpen(false)}
                  aria-label="Close suggestions"
                  className="w-9 h-9 rounded-full bg-[#F1F5EF] flex items-center justify-center text-[#3E4C44] opacity-0"
                >
                  <SlArrowDown />
                </button>
              </div>
            </div>

            {/* Location Inputs */}
            <div className="shrink-0 px-5 pb-4">
              <div className="relative">
                <div className="absolute left-[13px] top-[22px] bottom-[22px] w-px border-l-2 border-dashed border-[#D8E0D8]" />

                <form
                  onSubmit={(e) => e.preventDefault()}
                  className="flex flex-col gap-2"
                >
                  {/* Pickup */}
                  <div className="relative flex items-center gap-3">
                    <div className="w-[27px] h-[27px] shrink-0 rounded-full border-[2.5px] border-[#17211D] bg-white flex items-center justify-center z-10">
                      <div className="w-2 h-2 rounded-full bg-[#17211D]" />
                    </div>

                    <div className="flex-1 min-w-0 flex gap-2">
                      <input
                        type="text"
                        value={pickup}
                        onChange={(e) => {
  setPickup(e.target.value);
  lastSuggestionQueryRef.current = "";
}}
                        onFocus={() => {
                          setActiveField("pickup");
                          setpanelOpen(true);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleSearchSuggestions("pickup");
                          }
                        }}
                        placeholder="Enter pickup location"
                        className="flex-1 min-w-0 h-[46px] px-4 bg-[#F5F7F3] rounded-xl text-sm font-medium text-[#17211D] placeholder:text-[#87928B] outline-none border border-transparent focus:border-[#A8C85A] focus:bg-white transition"
                      />
                      <button
                        type="button"
                        onClick={handleUseCurrentLocation}
                        disabled={gettingPickup}
                        title="Use my current location"
                        aria-label="Use my current location"
                        className="shrink-0 w-[46px] h-[46px] rounded-xl bg-[#D7F36A] text-[#17211D] flex items-center justify-center disabled:opacity-50 active:scale-95 transition"
                      >
                        <FaLocationArrow className={gettingPickup ? "animate-pulse" : ""} />
                      </button>
                    </div>
                  </div>

                  {/* Destination */}
                  <div className="relative flex items-center gap-3">
                    <div className="w-[27px] h-[27px] shrink-0 rounded-full bg-[#D7F36A] flex items-center justify-center z-10">
                      <div className="w-2 h-2 rounded-full bg-white" />
                    </div>

                    <input
                      type="text"
                      value={destination}
                      onChange={(e) => {
                        setDestination(e.target.value);
                        lastSuggestionQueryRef.current = "";
                      }}
                      onFocus={() => {
                        setActiveField("destination");
                        setpanelOpen(true);
                      }}
                      onKeyDown={(e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    handleSearchSuggestions("destination");
  }
}}
                      placeholder="Where are you going?"
                      className="flex-1 min-w-0 h-[46px] px-4 bg-[#F5F7F3] rounded-xl text-sm font-medium text-[#17211D] placeholder:text-[#87928B] outline-none border border-transparent focus:border-[#A8C85A] focus:bg-white transition"
                    />
                  </div>

                  {/* Find Ride */}
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      handleFindRide();
                      setpanelOpen(false);
                    }}
                    className="w-full h-[46px] mt-1 rounded-xl bg-[#D7F36A] hover:bg-[#C9E85A] text-[#17211D] text-sm font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition disabled:opacity-50"
                  >
                    {loading ? "Calculating your route..." : "Find a ride"}
                    {!loading && <FaLocationArrow className="text-xs" />}
                  </button>
                </form>
              </div>

              {error && (
                <p className="text-xs text-red-600 mt-2 px-1">
                  {error}
                </p>
              )}
            </div>

            {/* Suggestions inside the same sheet */}
            {panelOpen && (
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain border-t border-[#EEF1EC] px-4 pt-3 pb-5">
                <div className="w-10 h-1 rounded-full bg-[#D8E0D8] mx-auto mb-4" />

                <div className="mb-3 px-1">
                  <h3 className="text-base font-bold text-[#17211D]">
                    {activeField === "pickup"
                      ? "Choose pickup location"
                      : "Choose destination"}
                  </h3>
                  <p className="text-xs text-[#68746E] mt-1">
                    Select a suggested address
                  </p>
                </div>

                <Suggestion
                  suggestions={suggestions}
                  activeField={activeField}
                  setPickup={setPickup}
                  setDestination={setDestination}
                  setpanelOpen={setpanelOpen}
                />
              </div>
            )}
          </section>
        </div>


        {/* Vehicle Selection */}
        <VehiclePanel
          vehicalpanelref={vehicalpanelref}
          setvehicalpanel={setvehicalpanel}
          selectedVehicle={selectedVehicle}
          setSelectedVehicle={setSelectedVehicle}
          confirmRide={confirmRide1}
          setConfirmRide={setConfirmRide1}
          rideEstimate={rideEstimate}
          setpanelOpen={setpanelOpen}
        />

        {/* Confirm Ride */}
        <div
          ref={confirmrideref}
          className="fixed w-full h-[60%] z-20 bottom-0 translate-y-full px-3 pb-3"
        >
          <ConfirmRide
            setConfirmRide={setConfirmRide1}
            creatingRide={creatingRide}
            selectedVehicle={selectedVehicle}
            setLookingForDriver={setLookingForDriver}
            pickup={pickup}
            destination={destination}
            rideEstimate={rideEstimate}
            handleCreateRide={handleCreateRide}
            setvehicalpanel={setvehicalpanel}
          />
        </div>

        {/* Looking For Driver */}
        <div
          ref={lookingref}
          className="fixed bottom-0 left-0 w-full h-[52%] z-30 translate-y-full px-3 pb-3"
        >
          <LookingForDriver
            selectedVehicle={selectedVehicle}
            setLookingForDriver={setLookingForDriver}
          />
        </div>

      </div>

    </>
  );
};

export default Homepage;
