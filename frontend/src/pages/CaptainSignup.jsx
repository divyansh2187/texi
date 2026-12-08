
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

  const inputClass =
    "w-full min-w-0 rounded-xl border border-[#E4E9E3] bg-[#FAFBF9] px-4 py-3.5 text-base sm:text-sm text-[#17211D] outline-none transition placeholder:text-[#A0AAA3] hover:border-[#C8D0C8] focus:border-[#A6C83E] focus:bg-white focus:ring-4 focus:ring-[#D7F36A]/20";

  return (
    <main className="min-h-screen min-h-[100dvh] w-full bg-[#F5F7F3] flex items-center justify-center px-4 py-6 sm:px-6 lg:px-8">
      <div className="w-full max-w-[1080px] overflow-hidden rounded-[28px] bg-white shadow-[0_20px_70px_rgba(23,33,29,0.09)] grid grid-cols-1 lg:grid-cols-2">

        {/* Brand Panel */}
        <section className="hidden lg:flex flex-col justify-between bg-[#17211D] p-12 xl:p-16 text-white relative overflow-hidden">
          <div className="absolute -right-24 -bottom-24 h-96 w-96 rounded-full border border-white/10" />
          <div className="absolute -right-12 -bottom-12 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute right-12 bottom-16 h-40 w-40 rounded-full bg-[#D7F36A]/10 blur-3xl" />

          <div className="relative z-10">
            <h1 className="text-4xl font-extrabold tracking-[-2px]">
              texi<span className="text-[#D7F36A]">.</span>
            </h1>
            <p className="mt-3 text-sm text-white/50 tracking-wide">
              CAPTAIN PARTNER PORTAL
            </p>
          </div>

          <div className="relative z-10 max-w-md">
            <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D7F36A] text-[#17211D]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-8 w-8"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="12" cy="8" r="3.5" />
                <path
                  d="M5 20v-1.5a7 7 0 0 1 14 0V20H5Z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <h2 className="text-4xl xl:text-5xl font-semibold leading-[1.15] tracking-[-1.8px]">
              Turn every
              <br />
              journey into
              <br />
              <span className="text-[#D7F36A]">an opportunity.</span>
            </h2>

            <p className="mt-6 max-w-sm text-base leading-7 text-white/60">
              Join the Texi captain community. Register your vehicle and get
              started on your driving journey.
            </p>
          </div>

          <p className="relative z-10 text-xs text-white/35">
            © {new Date().getFullYear()} Texi. All rights reserved.
          </p>
        </section>

        {/* Registration Panel */}
        <section className="flex flex-col justify-center px-5 py-8 sm:px-10 sm:py-12 lg:px-12 xl:px-16">
          <div className="mx-auto w-full max-w-[420px]">

            {/* Mobile Brand */}
            <div className="mb-8 lg:hidden">
              <h1 className="text-3xl font-extrabold tracking-[-1.5px] text-[#17211D]">
                texi<span className="text-[#A6C83E]">.</span>
              </h1>
              <p className="mt-1 text-xs font-medium tracking-[2px] text-[#929C96]">
                CAPTAIN PARTNER PORTAL
              </p>
            </div>

            {/* Heading */}
            <div className="mb-7">
              <div className="mb-3 inline-flex rounded-full bg-[#F0F5E5] px-3 py-1.5 text-xs font-semibold text-[#536A24]">
                CAPTAIN ACCOUNT
              </div>

              <h2 className="text-3xl sm:text-[34px] font-bold tracking-[-1.5px] text-[#17211D]">
                Become a captain
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#68746E]">
                Create your account and register your vehicle to get started.
              </p>
            </div>

            <form className="flex flex-col gap-5" onSubmit={submitHandler}>

              {/* Personal Details */}
              <div>
                <h3 className="mb-3 text-sm font-bold text-[#17211D]">
                  Personal information
                </h3>

                <div className="flex flex-col gap-3 sm:grid sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="captain-firstname"
                      className="mb-2 block text-sm font-semibold text-[#26332D]"
                    >
                      First name
                    </label>

                    <input
                      id="captain-firstname"
                      className={inputClass}
                      required
                      value={firstname}
                      onChange={(e) => setFirstname(e.target.value)}
                      type="text"
                      autoComplete="given-name"
                      placeholder="First name"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="captain-lastname"
                      className="mb-2 block text-sm font-semibold text-[#26332D]"
                    >
                      Last name
                    </label>

                    <input
                      id="captain-lastname"
                      className={inputClass}
                      required
                      value={lastname}
                      onChange={(e) => setLastname(e.target.value)}
                      type="text"
                      autoComplete="family-name"
                      placeholder="Last name"
                    />
                  </div>
                </div>
              </div>

              {/* Account Details */}
              <div>
                <h3 className="mb-3 text-sm font-bold text-[#17211D]">
                  Account information
                </h3>

                <div className="flex flex-col gap-3">
                  <div>
                    <label
                      htmlFor="captain-signup-email"
                      className="mb-2 block text-sm font-semibold text-[#26332D]"
                    >
                      Email address
                    </label>

                    <input
                      id="captain-signup-email"
                      className={inputClass}
                      required
                      value={email}
                      type="email"
                      autoComplete="email"
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="captain@example.com"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="captain-signup-password"
                      className="mb-2 block text-sm font-semibold text-[#26332D]"
                    >
                      Password
                    </label>

                    <input
                      id="captain-signup-password"
                      className={inputClass}
                      required
                      value={pass}
                      onChange={(e) => setPass(e.target.value)}
                      type="password"
                      autoComplete="new-password"
                      placeholder="Create a password"
                    />
                  </div>
                </div>
              </div>

              {/* Vehicle Selection */}
              <div>
                <div className="mb-3">
                  <h3 className="text-sm font-bold text-[#17211D]">
                    Select your vehicle
                  </h3>
                  <p className="mt-1 text-xs text-[#929C96]">
                    Choose the vehicle you will use for rides.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {vehicleOptions.map((vehicle) => {
                    const isSelected = vehicleType === vehicle.value;

                    return (
                      <label
                        key={vehicle.value}
                        className={`relative flex min-w-0 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border px-2 py-4 transition duration-200 ${
                          isSelected
                            ? "border-[#A6C83E] bg-[#F3F8E8] shadow-[0_0_0_2px_rgba(215,243,106,0.2)]"
                            : "border-[#E4E9E3] bg-white hover:border-[#C8D0C8] hover:bg-[#FAFBF9]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="vehicleType"
                          value={vehicle.value}
                          className="sr-only"
                          checked={isSelected}
                          onChange={(e) => setVehicleType(e.target.value)}
                          required
                        />

                        <span
                          className="text-3xl"
                          role="img"
                          aria-label={vehicle.label}
                        >
                          {vehicle.icon}
                        </span>

                        <span
                          className={`text-xs sm:text-sm font-semibold ${
                            isSelected
                              ? "text-[#536A24]"
                              : "text-[#68746E]"
                          }`}
                        >
                          {vehicle.label}
                        </span>

                        {isSelected && (
                          <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#D7F36A] text-[10px] font-bold text-[#17211D]">
                            ✓
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Vehicle Details */}
              {vehicleType && (
                <div className="rounded-2xl border border-[#E4E9E3] bg-[#FAFBF9] p-4 sm:p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-[#17211D]">
                        Vehicle details
                      </h3>
                      <p className="mt-1 text-xs text-[#929C96]">
                        Enter your vehicle information.
                      </p>
                    </div>

                    <span className="rounded-lg bg-[#F0F5E5] px-3 py-1.5 text-xs font-semibold capitalize text-[#536A24]">
                      {vehicleType}
                    </span>
                  </div>

                  <div className="flex flex-col gap-4">
                    <div>
                      <label
                        htmlFor="vehicle-color"
                        className="mb-2 block text-sm font-semibold text-[#26332D]"
                      >
                        Vehicle color
                      </label>

                      <input
                        id="vehicle-color"
                        className={inputClass}
                        required
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        type="text"
                        placeholder="e.g. White"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="vehicle-plate"
                        className="mb-2 block text-sm font-semibold text-[#26332D]"
                      >
                        Registration number
                      </label>

                      <input
                        id="vehicle-plate"
                        className={`${inputClass} uppercase`}
                        required
                        value={plate}
                        onChange={(e) => setPlate(e.target.value)}
                        type="text"
                        placeholder="e.g. RJ01AB1234"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="vehicle-capacity"
                        className="mb-2 block text-sm font-semibold text-[#26332D]"
                      >
                        Passenger capacity
                      </label>

                      <input
                        id="vehicle-capacity"
                        className={inputClass}
                        required
                        value={capacity}
                        onChange={(e) => setCapacity(e.target.value)}
                        type="number"
                        min="1"
                        step="1"
                        placeholder="Enter capacity"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div
                  className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3"
                  role="alert"
                >
                  <svg
                    className="mt-0.5 h-4 w-4 shrink-0 text-red-500"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 8v4m0 4h.01" strokeLinecap="round" />
                  </svg>

                  <p className="text-sm leading-5 text-red-600">
                    {error}
                  </p>
                </div>
              )}

              {/* Register Button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D7F36A] px-5 py-4 text-sm font-bold text-[#17211D] shadow-sm transition duration-200 hover:bg-[#C9E85A] hover:shadow-md active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <svg
                      className="h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        stroke="currentColor"
                        strokeWidth="3"
                        opacity="0.25"
                      />
                      <path
                        d="M21 12a9 9 0 0 0-9-9"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                    Creating account...
                  </>
                ) : (
                  <>
                    Register as captain
                    <span aria-hidden="true">→</span>
                  </>
                )}
              </button>

              {/* Login Link */}
              <p className="text-center text-sm text-[#68746E]">
                Already have a captain account?{" "}
                <NavLink
                  className="font-semibold text-[#536A24] transition hover:text-[#17211D]"
                  to="/captain-login"
                >
                  Login
                </NavLink>
              </p>

              {/* Social Login */}
              <div className="flex items-center gap-3 py-1">
                <div className="h-px flex-1 bg-[#E4E9E3]" />
                <span className="text-xs font-medium text-[#929C96]">
                  OR
                </span>
                <div className="h-px flex-1 bg-[#E4E9E3]" />
              </div>

              <button
                type="button"
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#E4E9E3] bg-white px-4 py-3.5 text-sm font-semibold text-[#26332D] transition hover:border-[#C8D0C8] hover:bg-[#FAFBF9]"
              >
                <FcGoogle size={21} />
                Continue with Google
              </button>

              <button
                type="button"
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#E4E9E3] bg-white px-4 py-3.5 text-sm font-semibold text-[#26332D] transition hover:border-[#C8D0C8] hover:bg-[#FAFBF9]"
              >
                <FaApple size={21} />
                Continue with Apple
              </button>
            </form>

            <p className="mt-7 text-center text-xs leading-5 text-[#A0AAA3]">
              By registering, you agree to Texi's terms and privacy policy.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default CaptainSignup;