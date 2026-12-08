
import React from "react";
import {
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaCircle,
  FaClock,
  FaStar,
  FaShieldAlt,
} from "react-icons/fa";

const WaitingForDriver = ({
  ride,
  setDriverFound,
}) => {
  const currentVehicle = {
    driver: `${ride?.captainId?.fullname?.firstname || ""} ${
      ride?.captainId?.fullname?.lastname || ""
    }`.trim() || "Your Captain",

    name: ride?.vehicleType || "Car",
    number: ride?.captainId?.vehicle?.plate || "Plate unavailable",
    otp: ride?.otp || "----",

    arriving: "2 mins away",
    rating: "4.9",
    trips: "324 Trips",

    image:
      ride?.vehicleType === "car"
        ? "https://tb-static.uber.com/prod/udam-assets/50b5e341-5426-42fd-acfe-037d63333de5.png"
        : ride?.vehicleType === "motorcycle"
        ? "https://cn-geo1.uber.com/image-proc/crop/resizecrop/udam/format=auto/width=552/height=552/srcb64=aHR0cHM6Ly90Yi1zdGF0aWMudWJlci5jb20vcHJvZC91ZGFtLWFzc2V0cy85NTM4NTEyZC1mZGUxLTRmNzMtYmQ1MS05Y2VmZjRlMjU0ZjEucG5n"
        : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTiYZNGPspo5yDiYR9DP05wsjLh1skE79Jfng&s",
  };

  return (
    <div className="
      w-full h-full min-h-0
      bg-[#171A18]
      text-white
      rounded-t-[30px]
      flex flex-col
      overflow-hidden
      border border-white/[0.06]
      shadow-[0_-12px_50px_rgba(0,0,0,0.25)]
      md:rounded-[28px]
    ">

      {/* Scrollable content */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 pt-5 pb-5">

        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[2px] text-[#B7F34A]">
              Ride confirmed
            </p>

            <h1 className="text-2xl font-bold tracking-tight mt-1">
              Captain is on the way
            </h1>

            <p className="text-xs text-[#929B94] mt-1">
              Your captain has accepted your ride
            </p>
          </div>

          <div className="
            flex items-center gap-2
            bg-[#B7F34A]/10
            border border-[#B7F34A]/20
            px-3 py-2
            rounded-full
          ">
            <FaCircle className="text-[#B7F34A] text-[7px] animate-pulse" />

            <span className="text-[10px] font-bold text-[#B7F34A]">
              Live
            </span>
          </div>
        </div>

        {/* Arrival card */}
        <div className="
          rounded-[22px]
          bg-[#B7F34A]
          text-[#171A18]
          p-4
          flex items-center justify-between
          gap-3
        ">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[1.5px] opacity-70">
              Estimated arrival
            </p>

            <h2 className="text-2xl font-extrabold mt-1">
              {currentVehicle.arriving}
            </h2>

            <p className="text-[11px] font-medium mt-1 opacity-75">
              Your captain is heading to pickup
            </p>
          </div>

          <div className="
            w-12 h-12
            rounded-2xl
            bg-black/10
            flex items-center justify-center
          ">
            <FaClock className="text-xl" />
          </div>
        </div>

        {/* Captain card */}
        <div className="mt-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold">
              Your captain
            </h3>

            <span className="text-[10px] text-[#929B94]">
              Ride partner
            </span>
          </div>

          <div className="
            rounded-[22px]
            bg-[#222723]
            border border-white/[0.07]
            p-4
          ">
            <div className="flex items-center gap-3">
              <div className="
                w-[76px] h-[76px]
                shrink-0
                rounded-2xl
                bg-[#303831]
                flex items-center justify-center
                overflow-hidden
              ">
                <img
                  src={currentVehicle.image}
                  alt={currentVehicle.name}
                  className="w-full h-full object-contain p-1"
                />
              </div>

              <div className="flex-1 min-w-0">
                <h2 className="text-base font-bold capitalize break-words">
                  {currentVehicle.driver}
                </h2>

                <p className="text-xs text-[#929B94] capitalize mt-1">
                  {currentVehicle.name}
                </p>

                <div className="
                  inline-flex items-center gap-1.5
                  mt-2
                  bg-[#B7F34A]/10
                  rounded-lg
                  px-2.5 py-1
                ">
                  <FaStar className="text-[#B7F34A] text-[10px]" />

                  <span className="text-[10px] font-bold text-[#B7F34A]">
                    {currentVehicle.rating}
                  </span>
                </div>
              </div>
            </div>

            {/* Vehicle number */}
            <div className="
              mt-4
              rounded-xl
              bg-[#171A18]
              border border-white/[0.06]
              px-4 py-3
              flex items-center justify-between
              gap-2
            ">
              <div>
                <p className="text-[9px] uppercase tracking-[1.5px] font-semibold text-[#89928B]">
                  Vehicle number
                </p>

                <p className="text-sm font-extrabold tracking-[1.5px] uppercase mt-1">
                  {currentVehicle.number}
                </p>
              </div>

              <div className="
                px-2.5 py-1.5
                rounded-lg
                bg-[#B7F34A]/10
                text-[#B7F34A]
                text-[10px]
                font-bold
              ">
                {currentVehicle.trips}
              </div>
            </div>

            {/* Verification status */}
            <div className="flex items-center gap-2 mt-3">
              <FaShieldAlt className="text-[#B7F34A] text-xs" />

              <p className="text-[10px] text-[#929B94]">
                Captain details are available for your ride
              </p>
            </div>
          </div>
        </div>

        {/* OTP card */}
        <div className="
          mt-5
          rounded-[22px]
          bg-[#222723]
          border border-[#B7F34A]/20
          p-4
          relative overflow-hidden
        ">
          <div className="
            absolute -right-8 -top-10
            w-32 h-32
            rounded-full
            bg-[#B7F34A]/[0.06]
            blur-2xl
          " />

          <div className="relative flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <FaShieldAlt className="text-[#B7F34A] text-sm" />

                <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#B7F34A]">
                  Ride verification
                </p>
              </div>

              <h2 className="text-sm font-bold mt-3">
                Your ride OTP
              </h2>

              <p className="text-[10px] text-[#929B94] mt-1">
                Share this code with your captain
              </p>
            </div>

            <div className="
              bg-[#171A18]
              border border-white/[0.08]
              rounded-2xl
              px-4 py-3
            ">
              <p className="
                text-2xl
                font-extrabold
                tracking-[5px]
                text-[#B7F34A]
              ">
                {currentVehicle.otp}
              </p>
            </div>
          </div>

          <div className="relative mt-4 border-t border-white/[0.07] pt-3">
            <p className="text-[10px] text-[#929B94] leading-relaxed">
              Do not share your OTP until your captain arrives and you are ready to start the ride.
            </p>
          </div>
        </div>

        {/* Route details */}
        <div className="mt-5">
          <h3 className="text-sm font-bold mb-3">
            Your route
          </h3>

          <div className="
            rounded-[22px]
            bg-[#222723]
            border border-white/[0.07]
            overflow-hidden
          ">
            {/* Pickup */}
            <div className="flex items-start gap-3 p-4">
              <div className="
                w-9 h-9 shrink-0
                rounded-xl
                bg-[#B7F34A]/10
                flex items-center justify-center
              ">
                <FaCircle className="text-[#B7F34A] text-[10px]" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-[1px] text-[#89928B] mb-1">
                  Pickup location
                </p>

                <p className="text-sm font-semibold text-[#F1F4F1] leading-5 break-words">
                  {ride?.pickup || "Pickup location unavailable"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 px-4">
              <div className="w-9 flex justify-center">
                <div className="h-5 border-l border-dashed border-[#69736B]" />
              </div>

              <div className="flex-1 border-t border-white/[0.06]" />
            </div>

            {/* Destination */}
            <div className="flex items-start gap-3 p-4">
              <div className="
                w-9 h-9 shrink-0
                rounded-xl
                bg-[#B7F34A]/10
                flex items-center justify-center
              ">
                <FaMapMarkerAlt className="text-[#B7F34A] text-sm" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-[1px] text-[#89928B] mb-1">
                  Destination
                </p>

                <p className="text-sm font-semibold text-[#F1F4F1] leading-5 break-words">
                  {ride?.destination || "Destination unavailable"}
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Fixed bottom actions */}
      <div className="
        shrink-0
        px-5 pt-3
        pb-[max(16px,env(safe-area-inset-bottom))]
        bg-[#171A18]
        border-t border-white/[0.07]
        flex gap-3
      ">
        <button
          type="button"
          className="
            flex-1 min-h-[52px]
            bg-[#B7F34A]
            text-[#171A18]
            rounded-2xl
            text-sm font-extrabold
            flex items-center justify-center gap-2
            hover:bg-[#C8F875]
            active:scale-[0.98]
            transition-all duration-200
          "
        >
          <FaPhoneAlt className="text-xs" />
          Call captain
        </button>

        <button
          type="button"
          onClick={() => setDriverFound(false)}
          className="
            px-5 min-h-[52px]
            rounded-2xl
            bg-white/[0.06]
            border border-white/[0.1]
            text-[#D1D8D2]
            text-sm font-bold
            hover:bg-red-500/10
            hover:text-red-400
            hover:border-red-400/30
            active:scale-[0.98]
            transition-all duration-200
          "
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default WaitingForDriver;