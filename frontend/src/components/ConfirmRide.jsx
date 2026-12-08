
import React from "react";
import {
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaLocationArrow,
} from "react-icons/fa";

const ConfirmRide = ({
  setConfirmRide,
  selectedVehicle,
  creatingRide,
  pickup,
  destination,
  rideEstimate,
  setLookingForDriver,
  handleCreateRide,
  setvehicalpanel,
}) => {
  const vehicleData = {
    car: {
      name: "TexiGo",
      type: "Comfortable ride",
      price: `₹${rideEstimate?.data?.fare?.car ?? "--"}`,
      image:
        "https://tb-static.uber.com/prod/udam-assets/50b5e341-5426-42fd-acfe-037d63333de5.png",
    },

    motorcycle: {
      name: "Motorcycle",
      type: "Quick and affordable",
      price: `₹${rideEstimate?.data?.fare?.motorcycle ?? "--"}`,
      image:
        "https://cn-geo1.uber.com/image-proc/crop/resizecrop/udam/format=auto/width=552/height=552/srcb64=aHR0cHM6Ly90Yi1zdGF0aWMudWJlci5jb20vcHJvZC91ZGFtLWFzc2V0cy85NTM4NTEyZC1mZGUxLTRmNzMtYmQ1MS05Y2VmZjRlMjU0ZjEucG5n",
    },

    auto: {
      name: "Auto",
      type: "Everyday ride",
      price: `₹${rideEstimate?.data?.fare?.auto ?? "--"}`,
      image:
        "https://tb-static.uber.com/prod/udam-assets/4e718d5c-e431-59c5-acb5-ac40c26c24df.webp",
    },
  };

  const currentVehicle =
    vehicleData[selectedVehicle] || vehicleData.car;

  const handleClose = () => {
    setConfirmRide(false);
    setvehicalpanel(true);
  };

  return (
    <div className="
      w-full h-full min-h-0
      bg-[#171A18] text-white
      rounded-t-[30px]
      flex flex-col overflow-hidden
      px-5 pt-5 pb-0
      shadow-[0_-12px_50px_rgba(0,0,0,0.25)]
      border border-white/[0.06]
      md:rounded-[28px]
      md:px-5 md:py-5
      md:shadow-none
    ">

      {/* Scrollable content */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[2px] text-[#B7F34A]">
              Booking summary
            </p>

            <h1 className="text-[25px] md:text-2xl font-bold tracking-tight mt-1">
              Confirm your ride
            </h1>

            <p className="text-xs text-[#929B94] mt-1">
              Review your trip details before booking
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close confirmation"
            className="
              w-10 h-10 shrink-0
              flex items-center justify-center
              rounded-full
              bg-white/[0.07]
              border border-white/[0.08]
              text-[#D1D8D2]
              text-2xl
              hover:bg-white/[0.12]
              active:scale-95
              transition
            "
          >
            ×
          </button>
        </div>

        {/* Vehicle card */}
        <div className="
          relative overflow-hidden
          rounded-[24px]
          bg-[#222723]
          border border-white/[0.07]
          p-4
        ">
          <div className="absolute -right-10 -top-12 w-40 h-40 rounded-full bg-[#B7F34A]/[0.07] blur-2xl" />

          <div className="relative flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F34A]/10 px-2.5 py-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B7F34A]" />
                <span className="text-[9px] font-bold uppercase tracking-[1.3px] text-[#B7F34A]">
                  Selected vehicle
                </span>
              </div>

              <h2 className="text-xl font-bold mt-3">
                {currentVehicle.name}
              </h2>

              <p className="text-xs text-[#929B94] mt-1">
                {currentVehicle.type}
              </p>
            </div>

            <div className="w-[125px] h-[95px] shrink-0 flex items-center justify-center">
              <img
                src={currentVehicle.image}
                alt={currentVehicle.name}
                className="w-full h-full object-contain drop-shadow-xl"
              />
            </div>
          </div>
        </div>

        {/* Trip details */}
        <div className="mt-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-white">
              Your trip
            </h3>

            <span className="text-[10px] text-[#858F87] font-medium">
              Route details
            </span>
          </div>

          <div className="
            rounded-[22px]
            bg-[#222723]
            border border-white/[0.07]
            overflow-hidden
          ">

            {/* Pickup */}
            <div className="flex items-start gap-3 p-4">
              <div className="
                w-10 h-10 shrink-0
                flex items-center justify-center
                rounded-xl
                bg-[#B7F34A]/10
                text-[#B7F34A]
              ">
                <FaLocationArrow className="text-sm" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-[#89928B] mb-1">
                  Pickup location
                </p>

                <p className="text-sm font-semibold leading-5 text-[#F1F4F1] break-words">
                  {pickup || "Current Location"}
                </p>
              </div>
            </div>

            {/* Route connector */}
            <div className="flex items-center gap-3 px-4">
              <div className="w-10 flex justify-center">
                <div className="h-5 border-l border-dashed border-[#69736B]" />
              </div>

              <div className="flex-1 border-t border-white/[0.06]" />
            </div>

            {/* Destination */}
            <div className="flex items-start gap-3 p-4">
              <div className="
                w-10 h-10 shrink-0
                flex items-center justify-center
                rounded-xl
                bg-[#B7F34A]/10
                text-[#B7F34A]
              ">
                <FaMapMarkerAlt className="text-base" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-[#89928B] mb-1">
                  Destination
                </p>

                <p className="text-sm font-semibold leading-5 text-[#F1F4F1] break-words">
                  {destination || "Enter Destination"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Payment summary */}
        <div className="mt-5 rounded-[22px] bg-[#222723] border border-white/[0.07] p-4">
          <div className="flex items-center gap-3">
            <div className="
              w-10 h-10 shrink-0
              rounded-xl
              bg-[#B7F34A]/10
              flex items-center justify-center
              text-[#B7F34A]
            ">
              <FaMoneyBillWave className="text-base" />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white">
                Cash payment
              </p>

              <p className="text-[11px] text-[#929B94] mt-0.5">
                Pay the captain after your ride
              </p>
            </div>

            <div className="text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#89928B]">
                Estimated fare
              </p>

              <p className="text-2xl font-extrabold text-[#B7F34A] mt-0.5">
                {currentVehicle.price}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2 mt-4 mb-5 px-1">
          <span className="text-[#B7F34A] text-sm">✓</span>

          <p className="text-[11px] text-[#89928B] leading-relaxed">
            Please verify your pickup, destination and estimated fare before confirming your booking.
          </p>
        </div>
      </div>

      {/* Fixed bottom action */}
      <div className="
        shrink-0
        bg-[#171A18]
        pt-3
        pb-[max(16px,env(safe-area-inset-bottom))]
        border-t border-white/[0.07]
        md:border-0
        md:pt-4 md:pb-0
      ">
        <button
          type="button"
          onClick={handleCreateRide}
          disabled={creatingRide}
          className="
            w-full min-h-[56px]
            rounded-2xl
            bg-[#B7F34A]
            text-[#171A18]
            text-sm font-extrabold
            flex items-center justify-center gap-2
            hover:bg-[#C8F875]
            active:scale-[0.98]
            transition-all duration-200
            disabled:opacity-60
            disabled:cursor-not-allowed
          "
        >
          {creatingRide ? (
            <>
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

              Creating your ride...
            </>
          ) : (
            <>
              Confirm booking

              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-5 h-5"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m13 6 6 6-6 6" />
              </svg>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default ConfirmRide;