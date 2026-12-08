
import React from "react";
import { FaSpinner } from "react-icons/fa";

const LookingForDriver = ({
  selectedVehicle,
  setLookingForDriver,
}) => {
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

  const currentVehicle =
    vehicleData[selectedVehicle] || vehicleData.car;

  return (
    <div className="
      relative
      w-full h-full min-h-0
      bg-[#171A18]
      text-white
      rounded-t-[30px]
      px-5 pt-5 pb-6
      shadow-[0_-12px_50px_rgba(0,0,0,0.25)]
      flex flex-col justify-between
      overflow-hidden
      border border-white/[0.06]
      md:rounded-[28px]
      md:px-6 md:py-6
      md:shadow-none
    ">

      {/* Background decoration */}
      <div className="
        absolute -top-24 -right-20
        w-64 h-64
        rounded-full
        bg-[#B7F34A]/[0.06]
        blur-3xl
        pointer-events-none
      " />

      {/* Header */}
      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[2px] text-[#B7F34A]">
            Ride request
          </p>

          <h1 className="text-2xl font-bold tracking-tight mt-1">
            Finding your ride
          </h1>

          <p className="text-xs text-[#929B94] mt-1">
            Connecting you with a nearby captain
          </p>
        </div>

        <div className="
          w-11 h-11
          rounded-2xl
          bg-[#B7F34A]/10
          border border-[#B7F34A]/20
          flex items-center justify-center
        ">
          <FaSpinner className="text-[#B7F34A] text-lg animate-spin" />
        </div>
      </div>

      {/* Main content */}
      <div className="relative flex-1 flex flex-col items-center justify-center py-8">

        {/* Animated search rings */}
        <div className="relative w-[230px] h-[230px] flex items-center justify-center">

          <div className="
            absolute inset-0
            rounded-full
            border border-[#B7F34A]/10
          " />

          <div className="
            absolute inset-5
            rounded-full
            border border-[#B7F34A]/15
          " />

          <div className="
            absolute inset-10
            rounded-full
            border border-[#B7F34A]/20
          " />

          <div className="
            absolute w-36 h-36
            rounded-full
            bg-[#B7F34A]/[0.07]
            blur-xl
          " />

          {/* Vehicle */}
          <div className="
            relative z-10
            w-36 h-28
            flex items-center justify-center
          ">
            <img
              src={currentVehicle.image}
              alt={currentVehicle.name}
              className="
                w-full h-full
                object-contain
                drop-shadow-[0_12px_18px_rgba(0,0,0,0.35)]
              "
            />
          </div>

          {/* Radar points */}
          <div className="
            absolute top-8 right-9
            w-3 h-3 rounded-full
            bg-[#B7F34A]
            shadow-[0_0_15px_rgba(183,243,74,0.8)]
          " />

          <div className="
            absolute bottom-10 left-8
            w-2 h-2 rounded-full
            bg-[#B7F34A]/70
          " />

          <div className="
            absolute top-1/2 -right-1
            w-2 h-2 rounded-full
            bg-[#B7F34A]/50
          " />
        </div>

        {/* Status */}
        <div className="text-center mt-7">
          <div className="
            inline-flex items-center gap-2
            px-3 py-1.5
            rounded-full
            bg-[#B7F34A]/10
            border border-[#B7F34A]/15
          ">
            <span className="
              w-1.5 h-1.5
              rounded-full
              bg-[#B7F34A]
              animate-pulse
            " />

            <span className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#B7F34A]">
              Searching nearby
            </span>
          </div>

          <h2 className="text-xl font-bold mt-4">
            Looking for a captain
          </h2>

          <p className="
            text-sm text-[#929B94]
            mt-2
            max-w-[270px]
            mx-auto
            leading-relaxed
          ">
            We're checking nearby availability to find a captain for your trip.
          </p>
        </div>

        {/* Selected vehicle */}
        <div className="
          mt-7
          flex items-center gap-3
          bg-[#222723]
          border border-white/[0.07]
          rounded-2xl
          px-4 py-3
          w-full max-w-[280px]
        ">
          <div className="
            w-10 h-10
            rounded-xl
            bg-[#B7F34A]/10
            flex items-center justify-center
          ">
            <span className="text-[#B7F34A] text-lg">✓</span>
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-[10px] text-[#89928B] uppercase tracking-wider font-semibold">
              Selected vehicle
            </p>

            <p className="text-sm font-bold text-white mt-0.5">
              {currentVehicle.name}
            </p>
          </div>

          <span className="text-[10px] text-[#B7F34A] font-semibold">
            Selected
          </span>
        </div>
      </div>

      {/* Bottom action */}
      <div className="relative shrink-0">
        <div className="
          flex items-start gap-2
          mb-4 px-1
        ">
          <span className="text-[#B7F34A] text-sm">ⓘ</span>

          <p className="text-[11px] text-[#89928B] leading-relaxed">
            Please keep your phone available. We'll update you when a captain accepts your request.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLookingForDriver(false)}
          className="
            w-full min-h-[54px]
            rounded-2xl
            bg-white/[0.06]
            border border-white/[0.1]
            text-[#F1F4F1]
            text-sm font-bold
            hover:bg-red-500/10
            hover:border-red-400/30
            hover:text-red-400
            active:scale-[0.98]
            transition-all duration-200
          "
        >
          Cancel ride
        </button>
      </div>
    </div>
  );
};

export default LookingForDriver;