import React from "react";
import { FaSpinner } from "react-icons/fa";

const LookingForDriver = ({ selectedVehicle, setLookingForDriver }) => {
  const vehicleData = {
    car: {
      name: "TexiGo",
      image:
        "https://tb-static.uber.com/prod/udam-assets/50b5e341-5426-42fd-acfe-037d63333de5.png",
    },
    motorcycle: {
      name: "Motorcycle",
      image:
        "https://cn-geo1.uber.com/image-proc/crop/resizecrop/udam/format=auto/width=552/height=552/srcb64=aHR0cHM6Ly90Yi1zdGF0aWMudWJlci5jb20vcHJvZC91ZGFtLWFzc2V0cy85NTM4NTEyZC1mZGUxLTRmNzMtYmQ1MS05Y2VmZjRlMjU0ZjEucG5n",
    },
    auto: {
      name: "Auto",
      image:
        "https://tb-static.uber.com/prod/udam-assets/4e718d5c-e431-59c5-acb5-ac40c26c24df.webp",
    },
  };

  const currentVehicle = vehicleData[selectedVehicle] || vehicleData.car;

  return (
    <div
      className="
        relative isolate
        flex flex-col
        w-full h-full min-h-0 min-w-0
        overflow-hidden
        bg-white text-gray-900
        rounded-t-[26px] md:rounded-[28px]
        px-4 sm:px-5 md:px-6
        pt-4 sm:pt-5
        pb-[max(12px,env(safe-area-inset-bottom))]
        shadow-[0_-10px_35px_rgba(0,0,0,0.08)]
        border border-gray-100
      "
    >
      {/* Soft background decoration */}
      <div
        className="
          absolute -top-24 -right-20
          w-56 h-56
          rounded-full
          bg-[#B7F34A]/10
          blur-3xl
          pointer-events-none
        "
      />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <p className="text-xs text-gray-500 mt-1">
            Connecting you with a nearby captain
          </p>
        </div>

        <div
          className="
            shrink-0
            w-10 h-10 sm:w-11 sm:h-11
            rounded-2xl
            bg-[#B7F34A]/15
            border border-[#B7F34A]/30
            flex items-center justify-center
          "
        >
          <FaSpinner className="text-[#78A923] text-lg animate-spin" />
        </div>
      </div>

      {/* Main content */}
      <div
        className="
          relative z-10
          flex-1 min-h-0 min-w-0
          flex flex-col items-center justify-center
          py-2 sm:py-3
        "
      >
        {/* Animated search rings */}
        <div
          className="
    relative
    w-[min(62vw,260px)]
    h-[min(62vw,260px)]
    min-w-[155px] min-h-[155px]
    max-w-[260px] max-h-[260px]
    shrink
    flex items-center justify-center
  "
        >
          <div className="absolute inset-0 rounded-full border border-[#B7F34A]/20 animate-pulse" />

          <div className="absolute inset-[9%] rounded-full border border-[#B7F34A]/25" />

          <div className="absolute inset-[19%] rounded-full border border-[#B7F34A]/30" />

          <div className="absolute w-[65%] h-[65%] rounded-full bg-[#B7F34A]/10 blur-xl" />

          {/* Larger vehicle */}
          <div className="relative z-10 w-[78%] h-[65%] flex items-center justify-center">
            <img
              src={currentVehicle.image}
              alt={currentVehicle.name}
              className="
        w-full h-full
        object-contain
        scale-170
        drop-shadow-[0_10px_16px_rgba(0,0,0,0.18)]
      "
            />
          </div>

          {/* Radar points */}
          <div className="absolute top-[15%] right-[17%] w-2.5 h-2.5 rounded-full bg-[#B7F34A] shadow-[0_0_12px_rgba(183,243,74,0.7)]" />

          <div className="absolute bottom-[18%] left-[15%] w-2 h-2 rounded-full bg-[#8DBD36]" />

          <div className="absolute top-1/2 right-[1%] w-2 h-2 rounded-full bg-[#B7F34A]/70" />
        </div>

        {/* Status */}
        <div className="text-center mt-2 sm:mt-4 shrink-0">
          <div
            className="
              inline-flex items-center gap-2
              px-3 py-1.5
              rounded-full
              bg-[#B7F34A]/15
              border border-[#B7F34A]/30
            "
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#78A923] animate-pulse" />

            <span className="text-[10px] font-bold uppercase tracking-[1.3px] text-[#68951F]">
              Searching nearby
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold mt-2 sm:mt-3">
            Looking for a captain
          </h2>

          <p className="text-xs sm:text-sm text-gray-500 mt-1 max-w-[280px] mx-auto leading-relaxed">
            We're checking nearby availability to find a captain for your trip.
          </p>
        </div>
      </div>

      {/* Bottom action - always stays visible */}
      <div
        className="
          relative z-10
          shrink-0
          w-full
          pt-2
          bg-white
        "
      >
        <div className="flex items-start gap-2 mb-3 px-1">
          <span className="text-[#78A923] text-sm shrink-0">ⓘ</span>

          <p className="text-[10px] sm:text-[11px] text-gray-500 leading-relaxed">
            Please keep your phone available. We'll update you when a captain
            accepts your request.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLookingForDriver(false)}
          className="
  w-full
  min-h-[48px] sm:min-h-[52px]
  rounded-2xl
  bg-red-600
  border border-red-600
  text-white
  text-sm font-bold
  hover:bg-red-700
  hover:border-red-700
  active:scale-[0.98]
  transition-all duration-200
  focus:outline-none
  focus-visible:ring-2
  focus-visible:ring-red-400
  focus-visible:ring-offset-2
"
        >
          Cancel ride
        </button>
      </div>
    </div>
  );
};

export default LookingForDriver;
