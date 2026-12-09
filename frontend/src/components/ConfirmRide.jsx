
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
      seats: "4 seats",
      price: `₹${rideEstimate?.data?.fare?.car ?? "--"}`,
      image:
        "https://tb-static.uber.com/prod/udam-assets/50b5e341-5426-42fd-acfe-037d63333de5.png",
    },
    motorcycle: {
      name: "Moto",
      type: "Quick and affordable",
      seats: "1 seat",
      price: `₹${rideEstimate?.data?.fare?.motorcycle ?? "--"}`,
      image:
        "https://cn-geo1.uber.com/image-proc/crop/resizecrop/udam/format=auto/width=956/height=538/srcb64=aHR0cHM6Ly90Yi1zdGF0aWMudWJlci5jb20vcHJvZC91ZGFtLWFzc2V0cy85MjAwMTg5YS03MWMwLTRmNmQtYTlkZS0xYjZhODUyMzkwNzkucG5n",
    },
    auto: {
      name: "Auto",
      type: "Everyday ride",
      seats: "3 seats",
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
    <div
      className="
        relative flex flex-col
        w-full h-full min-h-0 min-w-0
        overflow-hidden
        bg-white text-gray-900
        rounded-t-[26px] md:rounded-[26px]
        px-4 sm:px-5
        pt-3 sm:pt-4
        pb-0
        shadow-[0_-8px_30px_rgba(0,0,0,0.07)]
      "
    >
      {/* HEADER */}
      <div className="
        flex shrink-0 items-center justify-between
        gap-3 mb-1
      ">
        <h2 className="
          text-lg sm:text-xl
          font-extrabold tracking-tight
        ">
          Confirm your ride
        </h2>

        <button
          type="button"
          onClick={handleClose}
          aria-label="Close confirmation"
          className="
            flex shrink-0 items-center justify-center
            w-9 h-9 rounded-full
            bg-gray-100 text-gray-600
            text-xl hover:bg-gray-200
            active:scale-95 transition
          "
        >
          ×
        </button>
      </div>

      {/* VEHICLE IMAGE - ADAPTIVE HEIGHT */}
      <div className="
        relative flex-1 min-h-[75px] min-w-0
        flex items-center justify-center
        overflow-hidden
      ">
        <img
          src={currentVehicle.image}
          alt={currentVehicle.name}
          className="
            w-full h-full
            max-h-[190px]
            object-contain
            pointer-events-none
          "
        />
      </div>

      {/* VEHICLE INFORMATION */}
      <div className="
        shrink-0 flex items-center justify-between
        gap-3 py-2
        border-b border-gray-100
      ">
        <div className="min-w-0">
          <h3 className="text-lg font-extrabold text-gray-900">
            {currentVehicle.name}
          </h3>

          <p className="text-xs text-gray-500">
            {currentVehicle.type}
          </p>
        </div>

        <span className="
          shrink-0 rounded-full
          bg-[#EFF5E7]
          px-3 py-1.5
          text-[11px] font-semibold
          text-[#638D2D]
        ">
          {currentVehicle.seats}
        </span>
      </div>

      {/* TRIP DETAILS */}
      <div className="shrink-0 py-2">
        <h3 className="text-sm font-bold mb-2">
          Trip details
        </h3>

        <div className="flex flex-col gap-2.5">

          {/* PICKUP */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="
              w-9 h-9 shrink-0
              rounded-xl
              bg-[#EFF5E7] text-[#719E35]
              flex items-center justify-center
            ">
              <FaLocationArrow size={13} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="
                text-[9px] uppercase
                tracking-wider text-gray-400 font-bold
              ">
                Pickup
              </p>

              <p className="
                text-xs font-semibold text-gray-800
                truncate
              ">
                {pickup || "Current Location"}
              </p>
            </div>
          </div>

          {/* DESTINATION */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="
              w-9 h-9 shrink-0
              rounded-xl
              bg-[#EFF5E7] text-[#719E35]
              flex items-center justify-center
            ">
              <FaMapMarkerAlt size={14} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="
                text-[9px] uppercase
                tracking-wider text-gray-400 font-bold
              ">
                Destination
              </p>

              <p className="
                text-xs font-semibold text-gray-800
                truncate
              ">
                {destination || "Enter Destination"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* PAYMENT AND FARE */}
      <div className="
        shrink-0 flex items-center justify-between
        gap-2
        bg-[#F8F9F6]
        rounded-2xl
        p-3
        border border-gray-100
      ">
        <div className="flex items-center gap-2 min-w-0">
          <div className="
            w-9 h-9 shrink-0
            rounded-xl bg-[#EFF5E7]
            flex items-center justify-center
            text-[#719E35]
          ">
            <FaMoneyBillWave size={16} />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-bold text-gray-800">
              Cash payment
            </p>

            <p className="text-[10px] text-gray-500">
              Pay after your ride
            </p>
          </div>
        </div>

        <div className="text-right shrink-0">
          <p className="
            text-[9px] font-bold
            uppercase tracking-wider text-gray-400
          ">
            Estimated fare
          </p>

          <p className="
            text-xl font-extrabold
            text-[#719E35]
          ">
            {currentVehicle.price}
          </p>
        </div>
      </div>

      {/* BOTTOM BUTTON */}
      <div className="
        shrink-0 mt-2
        pt-2
        pb-[max(10px,env(safe-area-inset-bottom))]
        bg-white
      ">
        <button
          type="button"
          onClick={handleCreateRide}
          disabled={creatingRide}
          className="
            w-full min-h-[48px]
            rounded-2xl
            bg-[#B7F34A]
            text-gray-900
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
              <span className="
                w-5 h-5
                border-2 border-gray-700/30
                border-t-gray-800
                rounded-full animate-spin
              " />
              Creating your ride...
            </>
          ) : (
            <>
              Confirm booking
              <span className="text-lg">→</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default ConfirmRide;
