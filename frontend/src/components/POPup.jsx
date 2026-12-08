
import React from "react";
import {
  FaLocationArrow,
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaClock,
  FaTimes,
  FaUser,
  FaArrowRight,
} from "react-icons/fa";

const POPup = ({ ride, setridePOPup, confirmRide }) => {
  const passengerName = `${ride?.userId?.fullname?.firstname || ""} ${
    ride?.userId?.fullname?.lastname || ""
  }`.trim();

  return (
    <div className="flex max-h-[90vh] w-full flex-col overflow-y-auto overscroll-contain rounded-t-[28px] border border-[#E4E9E3] bg-white px-5 py-5 shadow-[0_-12px_40px_rgba(23,33,29,0.14)] md:max-h-[calc(100dvh-2.5rem)] md:rounded-3xl md:p-6">
      {/* Mobile drag handle */}
      <div className="mx-auto mb-5 h-1.5 w-12 shrink-0 rounded-full bg-[#DCE2DA] md:hidden" />

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#8AAE27]" />
            <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-[#849087]">
              New ride request
            </p>
          </div>

          <h1 className="mt-2 text-4xl font-black tracking-tight text-[#17211D]">
            ₹{ride?.fare ?? "--"}
          </h1>

          <p className="mt-1 text-xs text-[#849087]">
            Estimated ride fare
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-[#F1D9D6] bg-[#FFF3F1] px-3 py-2.5 text-[#B64C40]">
            <FaClock className="text-xs" />
            <span className="text-sm font-bold">15s</span>
          </div>

          <button
            type="button"
            onClick={() => setridePOPup(false)}
            className="hidden h-9 w-9 items-center justify-center rounded-full bg-[#F1F3EF] text-[#68746E] transition hover:bg-[#E5E9E1] md:flex"
            aria-label="Close ride request"
          >
            <FaTimes className="text-sm" />
          </button>
        </div>
      </div>

      {/* Passenger information */}
      <div className="mt-5 flex items-center gap-3 rounded-2xl border border-[#E6EDDA] bg-[#F5F8EF] p-3">
        <img
          className="h-12 w-12 shrink-0 rounded-xl object-cover"
          src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400"
          alt="Passenger"
        />

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-bold capitalize text-[#17211D]">
            {passengerName || "Passenger"}
          </h2>

          <p className="mt-1 truncate text-xs text-[#849087]">
            {ride?.userId?.email || "Passenger"}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-2.5 py-2 text-[11px] font-semibold text-[#68746E]">
          <FaUser className="text-[#758C32]" />
          Passenger
        </div>
      </div>

      {/* Route details */}
      <div className="mt-5">
        <h3 className="mb-3 text-sm font-bold text-[#17211D]">
          Trip route
        </h3>

        <div className="rounded-2xl border border-[#E4E9E3] bg-white p-4">
          <div className="relative space-y-5">
            <div className="absolute bottom-3 left-[9px] top-3 border-l border-dashed border-[#C9D4C4]" />

            {/* Pickup */}
            <div className="relative flex items-start gap-3">
              <div className="z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#17211D] ring-4 ring-white">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D7F36A]" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#849087]">
                  Pickup location
                </p>

                <p className="mt-1 break-words text-sm font-semibold leading-relaxed text-[#17211D]">
                  {ride?.pickup || "Pickup location"}
                </p>
              </div>

              <FaLocationArrow className="mt-1 shrink-0 text-xs text-[#758C32]" />
            </div>

            {/* Destination */}
            <div className="relative flex items-start gap-3">
              <div className="z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D7F36A] ring-4 ring-white">
                <span className="h-1.5 w-1.5 rounded-full bg-[#17211D]" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#849087]">
                  Destination
                </p>

                <p className="mt-1 break-words text-sm font-semibold leading-relaxed text-[#17211D]">
                  {ride?.destination || "Destination"}
                </p>
              </div>

              <FaMapMarkerAlt className="mt-1 shrink-0 text-xs text-[#758C32]" />
            </div>
          </div>
        </div>
      </div>

      {/* Ride details */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="min-w-0 rounded-xl bg-[#17211D] px-2 py-3 text-center text-white">
          <h2 className="text-sm font-bold">
            {ride?.distance ?? "--"} KM
          </h2>
          <p className="mt-1 text-[10px] font-medium text-white/50">
            Distance
          </p>
        </div>

        <div className="min-w-0 rounded-xl bg-[#17211D] px-2 py-3 text-center text-white">
          <h2 className="text-sm font-bold">
            {ride?.duration ?? "--"} Min
          </h2>
          <p className="mt-1 text-[10px] font-medium text-white/50">
            Ride time
          </p>
        </div>

        <div className="min-w-0 rounded-xl bg-[#17211D] px-2 py-3 text-center text-white">
          <div className="flex items-center justify-center gap-1.5">
            <FaMoneyBillWave className="text-xs text-[#D7F36A]" />
            <h2 className="text-sm font-bold">Cash</h2>
          </div>
          <p className="mt-1 text-[10px] font-medium text-white/50">
            Payment
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-5 flex gap-3 border-t border-[#EDF0EA] pt-4">
        <button
          type="button"
          onClick={() => setridePOPup(false)}
          className="flex-1 rounded-xl border border-[#E4E9E3] bg-white px-4 py-3.5 text-sm font-bold text-[#68746E] transition hover:bg-[#F5F7F3] active:scale-[0.98]"
        >
          Ignore
        </button>

        <button
          type="button"
          onClick={() => {
            setridePOPup(false);
            confirmRide(ride?._id);
          }}
          className="flex flex-[1.5] items-center justify-center gap-2 rounded-xl bg-[#D7F36A] px-4 py-3.5 text-sm font-extrabold text-[#17211D] shadow-sm transition hover:bg-[#C9E85A] active:scale-[0.98]"
        >
          Accept Ride
          <FaArrowRight className="text-xs" />
        </button>
      </div>
    </div>
  );
};

export default POPup;