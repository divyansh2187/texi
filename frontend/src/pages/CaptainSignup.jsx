
import React, { useState, useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import { CaptainDataContext } from "../context/CaptainContext";
import { registerCaptain } from "../api/captainApi";

const CaptainSignup = () => {
  const { setCaptain } = useContext(CaptainDataContext);
  const navigate = useNavigate();

  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [color, setColor] = useState("");
  const [plate, setPlate] = useState("");
  const [capacity, setCapacity] = useState("");
  const [vehicleType, setVehicleType] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submitHandler = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    if (!vehicleType) {
      setError("Please select a vehicle type.");
      return;
    }

    if (!firstname.trim() || !lastname.trim()) {
      setError("Please enter your first and last name.");
      return;
    }

    if (!color.trim() || !plate.trim() || !capacity) {
      setError("Please complete all vehicle details.");
      return;
    }

    if (Number(capacity) < 1 || !Number.isInteger(Number(capacity))) {
      setError("Please enter a valid vehicle capacity.");
      return;
    }

    setLoading(true);

    const captainData = {
      fullname: {
        firstname: firstname.trim(),
        lastname: lastname.trim(),
      },
      email: email.trim().toLowerCase(),
      password: pass,
      vehicle: {
        color: color.trim(),
        plate: plate.trim().toUpperCase(),
        capacity: Number(capacity),
        vehicleType,
      },
    };

    try {
      const response = await registerCaptain(captainData);

      if (response?.status === "success" && response?.captain) {
        setCaptain(response.captain);
        navigate("/CaptainHome", { replace: true });
      } else {
        setError(
          response?.message || "Registration failed. Please try again."
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to register. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const vehicleOptions = [
    { value: "car", icon: "🚗", label: "Car" },
    { value: "motorcycle", icon: "🏍️", label: "Motorcycle" },
    { value: "auto", icon: "🛺", label: "Auto" },
  ];

  return (
    <div className="max-full mx-auto min-h-screen flex flex-col gap-3 lg:w-full items-center">
      <div className="w-full bg-black px-4 py-4 text-white">
        <h1 className="text-3xl font-light">texi</h1>
      </div>

      <div className="lg:bg-white lg:w-[30%] w-full px-5 py-4 flex flex-col lg:rounded-xl lg:scale-85">
        <form className="flex flex-col gap-4" onSubmit={submitHandler}>
          <h3 className="text-2xl font-semibold">Register as Captain</h3>

          <div className="flex gap-3">
            <input
              className="w-1/2 py-2 bg-[#EEEEEE] px-4 rounded text-lg"
              required
              value={firstname}
              onChange={(e) => setFirstname(e.target.value)}
              type="text"
              autoComplete="given-name"
              placeholder="First name"
            />

            <input
              className="w-1/2 py-2 bg-[#EEEEEE] px-4 rounded text-lg"
              required
              value={lastname}
              onChange={(e) => setLastname(e.target.value)}
              type="text"
              autoComplete="family-name"
              placeholder="Last name"
            />
          </div>

          <input
            className="w-full py-2 bg-[#EEEEEE] px-4 rounded text-lg"
            required
            value={email}
            type="email"
            autoComplete="email"
            onChange={(e) => setEmail(e.target.value)}
            placeholder="captain@example.com"
          />

          <input
            className="w-full py-2 bg-[#EEEEEE] px-4 rounded text-lg"
            required
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            type="password"
            autoComplete="new-password"
            placeholder="password"
          />

          <div className="flex flex-col gap-2">
            <label className="text-lg font-medium mb-1">
              Vehicle Type
            </label>

            <div className="flex gap-6 justify-center text-5xl">
              {vehicleOptions.map((vehicle) => (
                <label
                  key={vehicle.value}
                  className={`p-3 rounded-xl cursor-pointer transition ${
                    vehicleType === vehicle.value
                      ? "bg-black scale-110 text-white"
                      : "bg-gray-100"
                  }`}
                >
                  <input
                    type="radio"
                    name="vehicleType"
                    value={vehicle.value}
                    className="sr-only"
                    checked={vehicleType === vehicle.value}
                    onChange={(e) => setVehicleType(e.target.value)}
                    required
                  />
                  <span role="img" aria-label={vehicle.label}>
                    {vehicle.icon}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {vehicleType && (
            <div className="bg-white shadow rounded-xl p-4 flex flex-col gap-3 border border-gray-200">
              <h4 className="text-lg font-semibold mb-2">
                Vehicle Details
              </h4>

              <input
                className="w-full py-2 bg-[#EEEEEE] px-4 rounded text-lg"
                required
                value={color}
                onChange={(e) => setColor(e.target.value)}
                type="text"
                placeholder="Vehicle color"
              />

              <input
                className="w-full py-2 bg-[#EEEEEE] px-4 rounded text-lg"
                required
                value={plate}
                onChange={(e) => setPlate(e.target.value)}
                type="text"
                placeholder="Plate number"
              />

              <input
                className="w-full py-2 bg-[#EEEEEE] px-4 rounded text-lg"
                required
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                type="number"
                min="1"
                step="1"
                placeholder="Capacity"
              />
            </div>
          )}

          {error && (
            <p className="text-red-600 text-sm" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded text-xl bg-black text-white hover:bg-gray-900 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Creating account..." : "Register Captain"}
          </button>

          <p className="text-center mt-2">
            Already have a captain account?{" "}
            <NavLink className="text-amber-400" to="/captain-login">
              Login
            </NavLink>
          </p>

          <div className="flex items-center gap-3 my-2">
            <div className="h-[1px] bg-gray-300 w-full"></div>
            <span className="text-gray-500 text-sm">OR</span>
            <div className="h-[1px] bg-gray-300 w-full"></div>
          </div>

          <button
            type="button"
            className="w-full py-3 bg-[#EEEEEE] rounded text-lg flex justify-center items-center gap-3 hover:bg-gray-100"
          >
            <FcGoogle size={22} />
            Continue with Google
          </button>

          <button
            type="button"
            className="w-full py-3 bg-[#EEEEEE] rounded text-lg flex justify-center items-center gap-3 hover:bg-gray-100"
          >
            <FaApple size={22} />
            Continue with Apple
          </button>
        </form>
      </div>
    </div>
  );
};

export default CaptainSignup;
