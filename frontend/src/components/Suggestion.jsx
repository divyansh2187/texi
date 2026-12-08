
import React from "react";
import { FaMapMarkerAlt } from "react-icons/fa";

const Suggestion = ({
  suggestions = [],
  activeField,
  setPickup,
  setDestination,
  setpanelOpen,
}) => {
  const handleSelect = (item) => {
    if (activeField === "pickup") {
      setPickup(item.title);
    } else if (activeField === "destination") {
      setDestination(item.title);
    }

    setpanelOpen(false);
  };

  return (
    <div className="w-full">

      {suggestions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mb-3">
            <FaMapMarkerAlt className="text-gray-500 text-lg" />
          </div>

          <p className="text-sm font-semibold text-gray-800">
            No locations found
          </p>

          <p className="text-xs text-gray-400 mt-1">
            Start typing to find a location
          </p>
        </div>
      ) : (
        <div className="w-full divide-y divide-gray-100">

          {suggestions.map((item) => (
            <button
              key={item.place_id}
              type="button"
              onClick={() => handleSelect(item)}
              className="group w-full flex items-center gap-3 px-2 py-3 text-left transition-colors hover:bg-gray-50 active:bg-gray-100 md:px-3 md:py-3"
            >

              {/* Location Icon */}
              <div className="w-10 h-10 shrink-0 rounded-xl bg-gray-100 flex items-center justify-center text-gray-700 group-hover:bg-gray-900 group-hover:text-white transition-colors">
                <FaMapMarkerAlt className="text-sm" />
              </div>

              {/* Location Details */}
              <div className="flex-1 min-w-0">
                <h2 className="text-sm font-semibold text-gray-900 truncate">
                  {item.title}
                </h2>

                <p className="text-xs text-gray-500 truncate mt-1">
                  {item.address}
                </p>
              </div>

              {/* Arrow */}
              <span className="text-gray-300 text-lg shrink-0 group-hover:text-gray-700">
                ›
              </span>

            </button>
          ))}

        </div>
      )}

    </div>
  );
};

export default Suggestion;
