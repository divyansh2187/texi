
import React from "react";
import {
  FaUser,
  FaTimes,
  FaRoute,
  FaClock,
  FaCheck,
  FaArrowRight,
} from "react-icons/fa";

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
    if (minutes == null || minutes === 0) return "--";

    if (minutes < 60) return `${Math.round(minutes)} mins`;

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.round(minutes % 60);

    if (!remainingMinutes) {
      return `${hours} hr${hours > 1 ? "s" : ""}`;
    }

    return `${hours} hr${hours > 1 ? "s" : ""} ${remainingMinutes} min`;
  };

  const vehicles = [
    {
      id: "car",
      name: "TexiGo",
      description: "Affordable, comfortable rides",
      capacity: 4,
      fare: rideEstimate?.data?.fare?.car,
      image: "https://tb-static.uber.com/prod/udam-assets/50b5e341-5426-42fd-acfe-037d63333de5.png",
      tag: "COMFORT",
    },
    {
      id: "motorcycle",
      name: "Moto",
      description: "Quick rides through the city",
      capacity: 1,
      fare: rideEstimate?.data?.fare?.motorcycle,
      image: "https://cn-geo1.uber.com/image-proc/crop/resizecrop/udam/format=auto/width=956/height=538/srcb64=aHR0cHM6Ly90Yi1zdGF0aWMudWJlci5jb20vcHJvZC91ZGFtLWFzc2V0cy85MjAwMTg5YS03MWMwLTRmNmQtYTlkZS0xYjZhODUyMzkwNzkucG5n",
      tag: "FAST",
    },
    {
      id: "auto",
      name: "Auto",
      description: "Budget-friendly everyday rides",
      capacity: 3,
      fare: rideEstimate?.data?.fare?.auto,
      image: "https://tb-static.uber.com/prod/udam-assets/4e718d5c-e431-59c5-acb5-ac40c26c24df.webp",
      tag: "ECONOMY",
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
      className="
        fixed bottom-0 left-0 z-20 flex w-full flex-col
        max-h-[88dvh] overflow-hidden
        rounded-t-[30px] border border-gray-200
        bg-white px-5 pt-5
        pb-[max(18px,env(safe-area-inset-bottom))]
        text-gray-900 shadow-[0_-15px_60px_rgba(0,0,0,0.12)]
        md:left-1/2 md:bottom-5 md:w-[440px]
        md:-translate-x-1/2 md:rounded-[28px]
        md:max-h-[85vh]
      "
    >
      {/* Header */}
      <div className="mb-5 flex shrink-0 items-center justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#8BC34A]" />
            <p className="text-[10px] font-bold uppercase tracking-[2px] text-gray-500">
              Texi mobility
            </p>
          </div>

          <h2 className="text-[26px] font-extrabold tracking-tight text-gray-900">
            Choose your ride<span className="text-[#8BC34A]">.</span>
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Select a vehicle that fits your journey
          </p>
        </div>

        <button
          type="button"
          aria-label="Close vehicle selection"
          onClick={() => {
            setvehicalpanel(false);
            setpanelOpen(true);
          }}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-gray-100 text-gray-600 transition hover:bg-gray-200 active:scale-95"
        >
          <FaTimes size={14} />
        </button>
      </div>

      {/* Trip information */}
      <div className="mb-5 grid shrink-0 grid-cols-2 gap-3">
        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-3.5">
          <div className="mb-2 flex items-center gap-2 text-gray-500">
            <FaRoute size={12} className="text-[#79A936]" />
            <span className="text-[10px] font-semibold uppercase tracking-wider">
              Distance
            </span>
          </div>

          <p className="text-xl font-bold tracking-tight text-gray-900">
            {rideEstimate?.data?.distance?.kilometers ?? "--"}
            <span className="ml-1 text-xs font-medium text-gray-500">km</span>
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-3.5">
          <div className="mb-2 flex items-center gap-2 text-gray-500">
            <FaClock size={12} className="text-[#79A936]" />
            <span className="text-[10px] font-semibold uppercase tracking-wider">
              Duration
            </span>
          </div>

          <p className="text-xl font-bold tracking-tight text-gray-900">
            {formatDuration(rideEstimate?.data?.duration?.minutes)}
          </p>
        </div>
      </div>

      {/* Vehicle list */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-2">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-[1.5px] text-gray-500">
            Available vehicles
          </p>

        </div>

        <div className="flex flex-col gap-3">
          {vehicles.map((vehicle) => {
            const isSelected = selectedVehicle === vehicle.id;

            return (
              <button
                key={vehicle.id}
                type="button"
                onClick={() => selectVehicle(vehicle.id)}
                aria-pressed={isSelected}
                className={`
                  group relative flex min-h-[104px] w-full
                  items-center gap-3 overflow-hidden rounded-[20px]
                  border p-3 text-left transition-all duration-200
                  active:scale-[0.99]
                  ${
                    isSelected
                      ? "border-[#8BC34A] bg-[#F5F9EF] shadow-[0_0_0_1px_rgba(139,195,74,0.12)]"
                      : "border-gray-200 bg-white hover:border-gray-400 hover:bg-gray-50"
                  }
                `}
              >
                {isSelected && (
                  <span className="absolute bottom-0 left-0 top-0 w-1 bg-[#8BC34A]" />
                )}

                {/* Vehicle image */}
                <div className="flex h-[76px] w-[88px] shrink-0 items-center justify-center rounded-2xl bg-gray-100 ">
                  <img
                    src={vehicle.image}
                    alt={vehicle.name}
                    className="h-full w-full object-contain "
                    loading="lazy"
                  />
                </div>

                {/* Vehicle details */}
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <h3 className="text-[15px] font-bold text-gray-900">
                      {vehicle.name}
                    </h3>

                    <span className="rounded-md bg-gray-100 px-1.5 py-0.5 text-[8px] font-bold tracking-wider text-gray-500">
                      {vehicle.tag}
                    </span>
                  </div>

                  <p className="mb-2 text-[11px] leading-4 text-gray-500">
                    {vehicle.description}
                  </p>

                  <div className="flex items-center gap-1.5 text-[#719E35]">
                    <FaUser size={9} />
                    <span className="text-[10px] font-semibold">
                      {vehicle.capacity} seats
                    </span>
                  </div>
                </div>

                {/* Fare */}
                <div className="flex shrink-0 flex-col items-end justify-center">
                  <p className="text-lg font-extrabold tracking-tight text-gray-900">
                    ₹{vehicle.fare ?? "--"}
                  </p>

                  <span
                    className={`mt-2 flex items-center gap-1 text-[9px] font-bold tracking-wider ${
                      isSelected ? "text-[#719E35]" : "text-gray-400"
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <FaCheck size={9} />
                        SELECTED
                      </>
                    ) : (
                      <>
                        CHOOSE
                        <FaArrowRight size={8} />
                      </>
                    )}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-3 shrink-0 border-t border-gray-200 pt-3">
        <p className="text-center text-[10px] text-gray-500">
          Select a vehicle to continue with your booking
        </p>
      </div>
    </div>
  );
};

export default VehiclePanel;
