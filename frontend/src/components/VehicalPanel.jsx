
import React from "react";
import { FaUser, FaTimes, FaRoute, FaClock } from "react-icons/fa";

const VehiclePanel = ({
  vehicalpanelref,
  setvehicalpanel,
  selectedVehicle,
  setSelectedVehicle,
  confirmRide,
  setConfirmRide,
  rideEstimate,
  setpanelOpen,
}) => {
  const formatDuration = (minutes) => {
    if (!minutes) return "--";

    if (minutes < 60) return `${Math.round(minutes)} mins`;

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.round(minutes % 60);

    if (!remainingMinutes) return `${hours} hr${hours > 1 ? "s" : ""}`;

    return `${hours} hr${hours > 1 ? "s" : ""} ${remainingMinutes} min`;
  };

  const vehicles = [
    {
      id: "car",
      name: "TexiGo",
      description: "Affordable, comfortable rides",
      capacity: 4,
      fare: rideEstimate?.data?.fare?.car,
      image:
        "https://tb-static.uber.com/prod/udam-assets/50b5e341-5426-42fd-acfe-037d63333de5.png",
    },
    {
      id: "motorcycle",
      name: "Moto",
      description: "Quick rides through the city",
      capacity: 1,
      fare: rideEstimate?.data?.fare?.motorcycle,
      image:
        "https://cn-geo1.uber.com/image-proc/crop/resizecrop/udam/format=auto/width=552/height=552/srcb64=aHR0cHM6Ly90Yi1zdGF0aWMudWJlci5jb20vcHJvZC91ZGFtLWFzc2V0cy85NTM4NTEyZC1mNzMtYmQ1MS05Y2VmZjRlMjU0ZjEucG5n",
    },
    {
      id: "auto",
      name: "Auto",
      description: "Budget-friendly everyday rides",
      capacity: 3,
      fare: rideEstimate?.data?.fare?.auto,
      image:
        "https://tb-static.uber.com/prod/udam-assets/4e718d5c-e431-59c5-acb5-ac40c26c24df.webp",
    },
  ];

  const selectVehicle = (vehicleId) => {
    setSelectedVehicle(vehicleId);
    setConfirmRide(true);
    setvehicalpanel(false);
  };

  return (
    <div
      ref={vehicalpanelref}
      style={{ transform: "translateY(100%)" }}
      className="fixed bottom-0 left-0 z-20 w-full
                 max-h-[85dvh] overflow-hidden
                 rounded-t-[28px] bg-white shadow-2xl
                 flex flex-col
                 px-5 pt-5 pb-[max(16px,env(safe-area-inset-bottom))]
                 md:max-h-[90vh] md:rounded-2xl md:px-5 md:py-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5 shrink-0">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-gray-400">
            Find your ride
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Choose a vehicle
          </h1>
        </div>

        <button
          type="button"
          aria-label="Close vehicle selection"
          onClick={() => {
            setvehicalpanel(false);
            setpanelOpen(true);
          }}
          className="w-10 h-10 flex items-center justify-center rounded-full
                     bg-gray-100 text-gray-700 hover:bg-gray-200
                     active:scale-95 transition"
        >
          <FaTimes />
        </button>
      </div>

      {/* Trip information */}
      <div className="grid grid-cols-2 gap-3 mb-5 shrink-0">
        <div className="rounded-2xl bg-gray-50 border border-gray-100 p-3">
          <div className="flex items-center gap-2 text-gray-400 mb-1">
            <FaRoute className="text-xs" />
            <span className="text-xs font-medium">Distance</span>
          </div>
          <p className="text-lg font-bold text-gray-900">
            {rideEstimate?.data?.distance?.kilometers ?? "--"} km
          </p>
        </div>

        <div className="rounded-2xl bg-gray-50 border border-gray-100 p-3">
          <div className="flex items-center gap-2 text-gray-400 mb-1">
            <FaClock className="text-xs" />
            <span className="text-xs font-medium">Estimated time</span>
          </div>
          <p className="text-lg font-bold text-gray-900">
            {formatDuration(rideEstimate?.data?.duration?.minutes)}
          </p>
        </div>
      </div>

      {/* Vehicle list */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-2">
        <div className="flex flex-col gap-3">
          {vehicles.map((vehicle) => {
            const isSelected = selectedVehicle === vehicle.id;

            return (
              <button
                key={vehicle.id}
                type="button"
                onClick={() => selectVehicle(vehicle.id)}
                aria-pressed={isSelected}
                className={`w-full min-h-[94px] rounded-2xl p-3
                            flex items-center gap-3 text-left
                            transition-all duration-200
                            active:scale-[0.99]
                            ${
                              isSelected
                                ? "border-2 border-[#B94E0B] bg-orange-50/50"
                                : "border border-gray-200 bg-white hover:border-gray-400"
                            }`}
              >
                <div className="w-[76px] h-[68px] shrink-0 flex items-center justify-center">
                  <img
                    src={vehicle.image}
                    alt={vehicle.name}
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base font-bold text-gray-900">
                      {vehicle.name}
                    </h2>

                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-500">
                      <FaUser className="text-[10px]" />
                      {vehicle.capacity}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-gray-500 leading-4">
                    {vehicle.description}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-lg font-bold text-gray-900">
                    ₹{vehicle.fare ?? "--"}
                  </p>

                  <p className={`mt-1 text-[10px] font-semibold ${
                    isSelected ? "text-[#B94E0B]" : "text-gray-400"
                  }`}>
                    {isSelected ? "SELECTED" : "CHOOSE"}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default VehiclePanel;
