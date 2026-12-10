
import React, { useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Shared marker styling
const createDotMarker = (color, size = 20) =>
  new L.DivIcon({
    className: "texi-map-marker",
    html: `
      <div style="
        width:${size}px;
        height:${size}px;
        background:${color};
        border:3px solid #ffffff;
        border-radius:50%;
        box-shadow:0 2px 10px rgba(23,33,29,0.30);
      "></div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });

// Captain marker
const captainMarkerIcon = new L.DivIcon({
  className: "texi-map-marker",
  html: `
    <div style="
      width:46px;
      height:46px;
      background:#17211D;
      border:3px solid #D7F36A;
      border-radius:50%;
      display:flex;
      align-items:center;
      justify-content:center;
      font-size:23px;
      box-shadow:0 4px 16px rgba(23,33,29,0.28);
    ">
      🚕
    </div>
  `,
  iconSize: [46, 46],
  iconAnchor: [23, 23],
});

// Passenger's current location
const currentLocationIcon = new L.DivIcon({
  className: "texi-map-marker",
  html: `
    <div style="
      width:22px;
      height:22px;
      background:#D7F36A;
      border:4px solid #17211D;
      border-radius:50%;
      box-shadow:0 0 0 7px rgba(215,243,106,0.25),
                 0 2px 8px rgba(23,33,29,0.25);
    "></div>
  `,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

// Passenger marker
const passengerLocationIcon = createDotMarker("#17211D", 22);

// Pickup marker
const pickupIcon = createDotMarker("#8AAE27", 20);

// Destination marker
const destinationIcon = createDotMarker("#E09B36", 20);

// Fallback marker
const defaultIcon = new L.Icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// MAP RESIZE HANDLER
const MapResizeHandler = () => {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();

    const handleResize = () => {
      map.invalidateSize({
        animate: false,
        pan: false,
      });
    };

    let resizeObserver;

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
    }

    window.addEventListener("resize", handleResize);

    handleResize();

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, [map]);

  return null;
};

// MAP UPDATER
const MapUpdater = ({
  currentLocation,
  routeCoordinates,
  rideStage,
}) => {
  const map = useMap();

  const hasCenteredOnUser = useRef(false);
  const previousStage = useRef(null);

  useEffect(() => {
    if (currentLocation && !hasCenteredOnUser.current) {
      map.setView(
        [currentLocation.lat, currentLocation.lng],
        16
      );

      hasCenteredOnUser.current = true;
    }

    if (
      rideStage === "ongoing" &&
      previousStage.current !== "ongoing" &&
      routeCoordinates?.length > 0
    ) {
      map.fitBounds(routeCoordinates, {
        padding: [70, 70],
      });
    }

    previousStage.current = rideStage;
  }, [currentLocation, routeCoordinates, rideStage, map]);

  return null;
};

const RideMap = ({
  currentLocation,
  pickupCoordinates,
  passengerLocation,
  isCaptainLocation = false,
  destinationCoordinates,
  routeCoordinates = [],
  captainLocation,
  rideStage,
}) => {
  const center = currentLocation
    ? [currentLocation.lat, currentLocation.lng]
    : [26.4499, 74.6399];

  return (
    <div className="texi-map relative h-full w-full overflow-hidden bg-[#E9EEE7]">
      <MapContainer
        center={center}
        zoom={14}
        scrollWheelZoom={true}
        zoomControl={false}
        dragging={true}
        touchZoom={true}
        doubleClickZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Captain or current location */}
        {currentLocation && (
          <Marker
            position={center}
            icon={
              isCaptainLocation
                ? captainMarkerIcon
                : currentLocationIcon
            }
          />
        )}

        {/* Captain's live location during ongoing ride */}
        {rideStage === "ongoing" && captainLocation && (
          <Marker
            position={[
              captainLocation.lat,
              captainLocation.lng,
            ]}
            icon={captainMarkerIcon}
          />
        )}

        {/* Passenger live GPS marker */}
        {passengerLocation && (
          <Marker
            position={[
              passengerLocation.lat,
              passengerLocation.lng,
            ]}
            icon={passengerLocationIcon}
          />
        )}

        {/* Pickup location */}
        {pickupCoordinates && rideStage !== "accepted" && (
          <Marker
            position={[
              pickupCoordinates.lat,
              pickupCoordinates.lng,
            ]}
            icon={pickupIcon}
          />
        )}

        {/* Destination */}
        {destinationCoordinates && (
          <Marker
            position={[
              destinationCoordinates.lat,
              destinationCoordinates.lng,
            ]}
            icon={destinationIcon}
          />
        )}

        {/* Main blue route */}
        {routeCoordinates.length > 0 && (
          <>
            {/* Soft blue outer glow */}
            <Polyline
              positions={routeCoordinates}
              pathOptions={{
                color: "#3B82F6",
                weight: 10,
                opacity: 0.22,
                lineCap: "round",
                lineJoin: "round",
              }}
            />

            {/* Main blue route line */}
            <Polyline
              positions={routeCoordinates}
              pathOptions={{
                color: "#2563EB",
                weight: 5,
                opacity: 1,
                lineCap: "round",
                lineJoin: "round",
              }}
            />
          </>
        )}

        <MapUpdater
          currentLocation={currentLocation}
          routeCoordinates={routeCoordinates}
          rideStage={rideStage}
        />

        <MapResizeHandler />
      </MapContainer>

      <style>{`
        .texi-map .leaflet-container {
          width: 100%;
          height: 100%;
          background: #E9EEE7;
          font-family: Inter, sans-serif;
          z-index: 0;
        }

        .texi-map .leaflet-control-attribution {
          font-size: 9px;
          background: rgba(255,255,255,0.85);
          border-radius: 6px 0 0 0;
          padding: 3px 6px;
        }

        .texi-map .leaflet-control-attribution a {
          color: #536057;
        }

        .texi-map .leaflet-marker-icon {
          background: transparent;
          border: none;
        }

        .texi-map .leaflet-tile {
          filter: saturate(0.82) contrast(0.97);
        }

        .texi-map .leaflet-interactive {
          transition: opacity 0.2s ease;
        }
      `}</style>
    </div>
  );
};

export default RideMap;
