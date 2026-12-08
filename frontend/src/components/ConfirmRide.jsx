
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
      price: `₹${rideEstimate?.data?.fare?.car ?? "--"}`,
      image:
        "https://tb-static.uber.com/prod/udam-assets/50b5e341-5426-42fd-acfe-037d63333de5.png",
    },

    motorcycle: {
      name: "Motorcycle",
      price: `₹${rideEstimate?.data?.fare?.motorcycle ?? "--"}`,
      image:
        "https://cn-geo1.uber.com/image-proc/crop/resizecrop/udam/format=auto/width=552/height=552/srcb64=aHR0cHM6Ly90Yi1zdGF0aWMudWJlci5jb20vcHJvZC91ZGFtLWFzc2V0cy85NTM4NTEyZC1mZGUxLTRmNzMtYmQ1MS05Y2VmZjRlMjU0ZjEucG5n",
    },

    auto: {
      name: "Auto",
      price: `₹${rideEstimate?.data?.fare?.auto ?? "--"}`,
      image:
        "https://tb-static.uber.com/prod/udam-assets/4e718d5c-e431-59c5-acb5-ac40c26c24df.webp",
    },
  };

  const currentVehicle = vehicleData[selectedVehicle] || vehicleData.car;

  const handleClose = () => {
    setConfirmRide(false);
    setvehicalpanel(true);
  };

  return (
    <div className="w-full h-full min-h-0 bg-white rounded-t-3xl shadow-2xl flex flex-col overflow-hidden
                    px-5 pt-5 pb-0
                    md:rounded-2xl md:px-4 md:py-4 md:shadow-none">

      {/* Scrollable content */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">

        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-gray-400">
              Almost there
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-gray-900 md:text-xl">
              Confirm your ride
            </h1>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close confirmation"
            className="w-10 h-10 shrink-0 flex items-center justify-center rounded-full
                       bg-gray-100 text-gray-800 text-xl
                       hover:bg-gray-200 active:scale-95 transition
                       md:w-9 md:h-9"
          >
            ×
          </button>
        </div>

        {/* Vehicle */}
        <div className="flex flex-col items-center justify-center py-2">
          <img
            src={currentVehicle.image}
            alt={currentVehicle.name}
            className="w-32 h-24 object-contain md:w-36 md:h-28"
          />

          <h2 className="mt-1 text-base font-bold text-gray-900">
            {currentVehicle.name}
          </h2>
        </div>

        {/* Ride details */}
        <div className="mt-3 rounded-2xl border border-gray-200 bg-white overflow-hidden">

          {/* Pickup */}
          <div className="flex items-start gap-3 p-4 border-b border-gray-100">
            <div className="w-9 h-9 shrink-0 flex items-center justify-center rounded-xl bg-gray-100">
              <FaLocationArrow className="text-gray-800 text-sm" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-gray-500 mb-1">
                Pickup location
              </p>

              <p className="text-sm font-semibold leading-5 text-gray-900 break-words">
                {pickup || "Current Location"}
              </p>
            </div>
          </div>

          {/* Destination */}
          <div className="flex items-start gap-3 p-4 border-b border-gray-100">
            <div className="w-9 h-9 shrink-0 flex items-center justify-center rounded-xl bg-gray-100">
              <FaMapMarkerAlt className="text-gray-800 text-sm" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-gray-500 mb-1">
                Destination
              </p>

              <p className="text-sm font-semibold leading-5 text-gray-900 break-words">
                {destination || "Enter Destination"}
              </p>
            </div>
          </div>

          {/* Payment */}
          <div className="flex items-center gap-3 p-4">
            <div className="w-9 h-9 shrink-0 flex items-center justify-center rounded-xl bg-gray-100">
              <FaMoneyBillWave className="text-gray-800 text-sm" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-gray-500 mb-1">
                Payment method
              </p>

              <p className="text-sm font-semibold text-gray-900">
                Cash
              </p>
            </div>

            <p className="text-xl font-bold text-gray-900">
              {currentVehicle.price}
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4 mb-4">
          Please check your ride details before confirming.
        </p>
      </div>

      {/* Fixed bottom action */}
      <div className="shrink-0 bg-white pt-3 pb-[max(16px,env(safe-area-inset-bottom))]
                      border-t border-gray-100
                      md:border-0 md:pt-4 md:pb-0">

        <button
          type="button"
          onClick={handleCreateRide}
          disabled={creatingRide}
          className={`w-full min-h-[54px] rounded-xl text-base font-semibold
                      flex items-center justify-center
                      transition-all duration-200 active:scale-[0.98]
                      disabled:opacity-60 disabled:cursor-not-allowed
                      bg-[#B94E0B] text-white hover:bg-[#A94308]
                      md:bg-green-500 md:hover:bg-green-600
                      md:rounded-2xl md:py-3 md:text-base`}
        >
          {creatingRide ? "Creating your ride..." : "Confirm Booking"}
        </button>
      </div>
    </div>
  );
};

export default ConfirmRide;
