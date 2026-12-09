
import React, { useState } from "react";
import { motion, useMotionValue, animate } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { startRide } from "../api/ride.api";

const ConfirmRidePOP = ({
  setridePOPup,
  setConfirmRidePanel,
  ride,
}) => {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const x = useMotionValue(0);
  const navigate = useNavigate();

  const handleRideStart = async () => {
    if (otp.length !== 4 || !/^\d{4}$/.test(otp)) {
      setError("Enter a valid 4-digit OTP");
      animate(x, 0, { type: "spring", stiffness: 300 });
      return;
    }

    if (!ride?._id) {
      setError("Ride information is missing");
      animate(x, 0, { type: "spring", stiffness: 300 });
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await startRide(ride._id, otp);

      if (!response?.success || !response?.data) {
        throw new Error(response?.message || "Unable to start ride");
      }

      navigate("/captain-OngoingRide", {
        state: {
          ride: response.data,
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "OTP verification failed"
      );

      animate(x, 0, { type: "spring", stiffness: 300 });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setridePOPup(false);
    setConfirmRidePanel(false);
  };

  return (
    <div
      className="
        relative isolate
        w-full
        overflow-hidden
        bg-[#171A18]/75
        backdrop-blur-2xl
        backdrop-saturate-150
        text-white
        rounded-t-[30px]
        px-5 pt-4 pb-6
        shadow-[0_-12px_60px_rgba(0,0,0,0.35)]
        border border-white/15
        md:rounded-[28px]
        md:px-6 md:py-6
        md:max-h-[calc(100vh-2.5rem)]
        md:overflow-y-auto
      "
    >
      {/* GLASS BACKGROUND */}
      <div className="absolute inset-0 -z-10 pointer-events-none bg-gradient-to-br from-white/[0.10] via-white/[0.03] to-transparent" />

      {/* LIME GLOW */}
      <div className="absolute -top-24 -right-16 -z-10 w-56 h-56 rounded-full bg-[#B7F34A]/10 blur-[80px] pointer-events-none" />

      {/* SECOND GLASS GLOW */}
      <div className="absolute -bottom-24 -left-16 -z-10 w-48 h-48 rounded-full bg-[#B7F34A]/[0.06] blur-[70px] pointer-events-none" />

      {/* DRAG HANDLE */}
      <div className="w-12 h-1.5 bg-white/25 rounded-full mx-auto md:hidden" />

      {/* HEADER */}
      <div className="mt-4 md:mt-0">
        <div className="flex items-center justify-between">
          <div>
          
<h1 className="text-2xl !text-white md:text-[26px] font-bold tracking-tight mt-1">
  Start your ride
</h1>
          </div>

          {/* CLOSE BUTTON */}
          <button
            type="button"
            onClick={handleCancel}
            aria-label="Cancel ride confirmation"
            className="
              w-12 h-12 rounded-2xl
              bg-white/[0.07]
              backdrop-blur-xl
              border border-white/15
              hover:bg-white/[0.12]
              active:scale-95
              transition-all duration-200
              flex items-center justify-center
              cursor-pointer
            "
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-6 h-6 text-[#B7F34A]"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m13 6 6 6-6 6" />
            </svg>
          </button>
        </div>

     
      </div>

      {/* OTP SECTION */}
      <div className="mt-7">
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-semibold text-white">
            Passenger OTP
          </label>

          <span className="text-[11px] text-white/50 font-medium">
            4-digit verification
          </span>
        </div>

        {/* OTP INPUT */}
        <div className="relative">
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={4}
            value={otp}
            onChange={(e) => {
              setOtp(e.target.value.replace(/\D/g, "").slice(0, 4));
              setError("");
            }}
            placeholder="0000"
            aria-label="Enter passenger OTP"
            aria-invalid={Boolean(error)}
            className="
              w-full h-[76px]
              bg-white/[0.06]
              backdrop-blur-xl
              border border-white/15
              shadow-inner shadow-white/[0.03]
              focus:border-[#B7F34A]/70
              focus:ring-4 focus:ring-[#B7F34A]/10
              outline-none
              rounded-2xl
              px-5
              text-center
              text-[28px]
              font-bold
              tracking-[16px]
              text-white
              placeholder:text-white/25
              placeholder:tracking-[16px]
              transition-all duration-200
            "
          />

          {/* SUCCESS INDICATOR */}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
            {otp.length === 4 && (
              <div className="w-7 h-7 rounded-full bg-[#B7F34A] flex items-center justify-center shadow-[0_0_18px_rgba(183,243,74,0.25)]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-4 h-4 text-[#171A18]"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m5 12 4 4L19 6" />
                </svg>
              </div>
            )}
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-red-400 text-xs font-medium mt-3"
            role="alert"
          >
            {error}
          </motion.p>
        )}
      </div>

      {/* CONFIRMATION HEADER */}
      <div className="mt-7 mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-white">
          Confirm and begin
        </p>

        <span className="text-[11px] text-white/50">
          {otp.length}/4 digits
        </span>
      </div>

      {/* SWIPE BUTTON */}
      <div
        className={`
          relative w-full h-[62px]
          rounded-full overflow-hidden
          border
          backdrop-blur-xl
          transition-colors duration-200
          ${
            otp.length === 4 && !loading
              ? "bg-[#B7F34A]/10 border-[#B7F34A]/30"
              : "bg-white/[0.05] border-white/10"
          }
        `}
      >
        <div className="absolute inset-0 flex items-center justify-center px-14 pointer-events-none">
          <p className="text-sm font-bold text-center text-white-white/90">
            {loading
              ? "Verifying OTP..."
              : otp.length === 4
                ? "Swipe to start ride"
                : "Enter OTP to continue"}
          </p>
        </div>

        <motion.div
          drag={loading || otp.length !== 4 ? false : "x"}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.08}
          style={{ x }}
          whileTap={
            !loading && otp.length === 4
              ? { scale: 1.05 }
              : {}
          }
          onDragEnd={(event, info) => {
            if (info.offset.x > 110) {
              handleRideStart();
            } else {
              animate(x, 0, {
                type: "spring",
                stiffness: 300,
              });
            }
          }}
          className={`
            absolute left-1 top-1
            w-[54px] h-[54px]
            rounded-full
            flex items-center justify-center
            shadow-[0_4px_20px_rgba(183,243,74,0.18)]
            transition-colors
            ${
              otp.length === 4 && !loading
                ? "bg-[#B7F34A] text-[#171A18] cursor-grab active:cursor-grabbing"
                : "bg-[#414A43] text-white/60 cursor-not-allowed"
            }
          `}
        >
          {loading ? (
            <svg
              className="w-5 h-5 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeWidth="3"
                opacity=".25"
              />
              <path
                d="M21 12a9 9 0 0 0-9-9"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-6 h-6"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m13 6 6 6-6 6" />
            </svg>
          )}
        </motion.div>
      </div>

      {/* HELPER TEXT */}
      <div className="flex items-start gap-2 mt-4">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-4 h-4 text-[#B7F34A] shrink-0 mt-0.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5" />
          <path d="M12 8h.01" />
        </svg>

        <p className="text-[11px] text-white/60 leading-relaxed">
          Only start the ride after verifying the OTP provided by your passenger.
        </p>
      </div>
    </div>
  );
};

export default ConfirmRidePOP;
