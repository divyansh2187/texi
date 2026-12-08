
import React, { useState } from "react";
import { motion, useMotionValue, animate } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  FaUser,
  FaMoneyBillWave,
  FaShieldAlt,
  FaCheck,
  FaArrowRight,
} from "react-icons/fa";

const CaptainPickupPOP = () => {
  const [otp, setOtp] = useState("");

  const navigate = useNavigate();
  const x = useMotionValue(0);

  const handleRideStart = () => {
    if (!/^\d{4}$/.test(otp)) {
      alert("Please enter valid OTP");

      animate(x, 0, {
        type: "spring",
        stiffness: 300,
      });

      return;
    }

    navigate("/captain-riding");
  };

  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 4);
    setOtp(value);
  };

  return (
    <div className="flex h-full w-full flex-col rounded-t-[28px] border border-[#E4E9E3] bg-white px-5 pb-5 pt-4 shadow-[0_-12px_40px_rgba(23,33,29,0.14)] md:mx-auto md:max-h-[calc(100dvh-2.5rem)] md:w-full md:max-w-[420px] md:overflow-y-auto md:overscroll-contain md:rounded-3xl md:p-6 md:shadow-2xl">
      {/* Mobile drag handle */}
      <div className="mx-auto h-1.5 w-12 rounded-full bg-[#DCE2DA] md:hidden" />

      {/* Heading */}
      <div className="mt-4 text-center md:mt-0">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF7D9]">
          <FaMapMarkerAltFallback />
        </div>

        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#758C32]">
          Pickup verification
        </p>

        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#17211D]">
          Arrived at pickup
        </h1>

        <p className="mt-1 text-sm text-[#849087]">
          Verify the passenger OTP to start the ride
        </p>
      </div>

      {/* Passenger card */}
      <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-[#E4E9E3] bg-[#F5F7F3] p-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#17211D] text-[#D7F36A]">
            <FaUser className="text-lg" />
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-[#17211D]">
              Tanu Sharma
            </h2>

            <p className="mt-1 text-xs text-[#849087]">
              Passenger
            </p>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-xl font-extrabold text-[#17211D]">
            ₹193
          </p>

          <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-[#849087]">
            Estimated fare
          </p>
        </div>
      </div>

      {/* OTP section */}
      <form
        onSubmit={(e) => e.preventDefault()}
        className="mt-6"
      >
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="ride-otp"
            className="text-sm font-bold text-[#17211D]"
          >
            Enter ride OTP
          </label>

          <span className="text-xs font-medium text-[#849087]">
            {otp.length}/4 digits
          </span>
        </div>

        <input
          id="ride-otp"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={4}
          value={otp}
          onChange={handleOtpChange}
          placeholder="••••"
          className="mt-3 w-full rounded-2xl border-2 border-[#E4E9E3] bg-[#F8FAF6] px-4 py-4 text-center text-2xl font-extrabold tracking-[0.8em] text-[#17211D] outline-none transition placeholder:text-[#C5CEC0] focus:border-[#A8C747] focus:bg-white"
        />

        <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#F5F8EF] p-3">
          <FaShieldAlt className="mt-0.5 shrink-0 text-sm text-[#758C32]" />
          <p className="text-xs leading-relaxed text-[#68746E]">
            Ask the passenger for their four-digit OTP before starting the trip
          </p>
        </div>

        {/* Swipe to start */}
        <div className="relative mt-6 h-14 w-full overflow-hidden rounded-full bg-[#17211D]">
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <p className="text-sm font-bold text-white/80">
              Swipe to start ride
            </p>
          </div>

          <motion.div
            drag="x"
            style={{ x }}
            dragConstraints={{ left: 0, right: 260 }}
            dragElastic={0}
            whileTap={{ scale: 1.05 }}
            onDragEnd={(event, info) => {
              if (info.offset.x > 180) {
                handleRideStart();
              } else {
                animate(x, 0, {
                  type: "spring",
                  stiffness: 300,
                });
              }
            }}
            className="absolute left-1 top-1 flex h-12 w-12 cursor-grab items-center justify-center rounded-full bg-[#D7F36A] text-[#17211D] shadow-lg active:cursor-grabbing"
          >
            {otp.length === 4 ? (
              <FaCheck className="text-lg" />
            ) : (
              <FaArrowRight className="text-lg" />
            )}
          </motion.div>
        </div>
      </form>

      {/* Cancel */}
      <button
        type="button"
        onClick={() => navigate("/captain-home")}
        className="mt-4 w-full rounded-xl border border-[#E4E9E3] bg-[#F5F7F3] py-3.5 text-sm font-bold text-[#68746E] transition hover:bg-[#E9EEE5] active:scale-[0.99]"
      >
        Cancel ride
      </button>
    </div>
  );
};

const FaMapMarkerAltFallback = () => (
  <span className="text-xl text-[#526D18]">⌖</span>
);

export default CaptainPickupPOP;