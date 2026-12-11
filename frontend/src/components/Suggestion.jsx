
import React from "react";
import { FaMapMarkerAlt, FaArrowRight } from "react-icons/fa";

const Suggestion = ({
  suggestions = [],
  activeField,
  setPickup,
  setDestination,
  setpanelOpen,
}) => {
  const handleSelect = (item) => {
    const selectedAddress = item?.title?.trim();

    if (!selectedAddress) return;

    if (activeField === "pickup") {
      setPickup(selectedAddress);
    } else if (activeField === "destination") {
      setDestination(selectedAddress);
    } else {
      return;
    }

    setpanelOpen(false);
  };

  return (
    <div className="w-full">
      {suggestions.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFF7D9]">
            <FaMapMarkerAlt className="text-xl text-[#526D18]" />
          </div>

          <h3 className="text-sm font-bold text-[#17211D]">
            No locations found
          </h3>

          <p className="mt-1.5 max-w-[220px] text-xs leading-relaxed text-[#849087]">
            Search for a location to see available suggestions.
          </p>
        </div>
      ) : (
        <div className="w-full divide-y divide-[#EDF0EA]">
          {suggestions.map((item) => (
            <button
              key={item.place_id}
              type="button"
              onClick={() => handleSelect(item)}
              className="group flex w-full items-center gap-3 rounded-xl px-3 py-3.5 text-left transition-all duration-200 hover:bg-[#F5F8EF] active:scale-[0.99] md:px-4"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0F3ED] text-[#526D18] transition-colors duration-200 group-hover:bg-[#D7F36A] group-hover:text-[#17211D]">
                <FaMapMarkerAlt className="text-base" />
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="truncate text-sm font-bold text-[#17211D]">
                  {item.title}
                </h2>

                <p className="mt-1 truncate text-xs text-[#849087]">
                  {item.address || item.type || "Location"}
                </p>
              </div>

              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#A0AAA0] transition-all group-hover:bg-[#D7F36A] group-hover:text-[#17211D]">
                <FaArrowRight className="text-xs" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Suggestion;
