
const mapApi = require("../config/mapApi");
const axios = require("axios");
const captainModel = require("../models/CaptianModel");

// ==========================================
// NOMINATIM REQUEST QUEUE + CACHE
// ==========================================

const nominatimCache = new Map();

let nominatimQueue = Promise.resolve();
let lastNominatimRequest = 0;

const NOMINATIM_MIN_INTERVAL = 1100;
const NOMINATIM_CACHE_TTL = 24 * 60 * 60 * 1000;
const NOMINATIM_MAX_CACHE_SIZE = 2000;

const nominatimRequest = (endpoint, params) => {
    const cacheKey = `${endpoint}:${JSON.stringify(params)}`;

    const cached = nominatimCache.get(cacheKey);

    if (cached && cached.expiresAt > Date.now()) {
        return Promise.resolve(cached.data);
    }

    const request = nominatimQueue.then(async () => {
        // Check cache again because another queued request
        // may have already fetched the same address.
        const existing = nominatimCache.get(cacheKey);

        if (existing && existing.expiresAt > Date.now()) {
            return existing.data;
        }

        const remaining =
            NOMINATIM_MIN_INTERVAL -
            (Date.now() - lastNominatimRequest);

        if (remaining > 0) {
            await new Promise(resolve =>
                setTimeout(resolve, remaining)
            );
        }

        lastNominatimRequest = Date.now();

        const response = await mapApi.get(endpoint, {
            params,
            timeout: 15000,
        });

        // Cache only successful responses.
        if (nominatimCache.size >= NOMINATIM_MAX_CACHE_SIZE) {
            const oldestKey = nominatimCache.keys().next().value;
            nominatimCache.delete(oldestKey);
        }

        nominatimCache.set(cacheKey, {
            data: response.data,
            expiresAt: Date.now() + NOMINATIM_CACHE_TTL,
        });

        return response.data;
    });

    // A failed request must not break subsequent queue operations.
    nominatimQueue = request.catch(() => {});

    return request;
};


// ==========================================
// ADDRESS -> COORDINATES
// ==========================================

const getAddressCoordinates = async (address) => {
    if (!address?.trim()) {
        throw new Error("Address is required");
    }

    const data = await nominatimRequest("/search", {
        format: "jsonv2",
        q: address.trim(),
        limit: 1,
        countrycodes: "in",
    });

    if (!Array.isArray(data) || !data.length) {
        throw new Error("Address not found");
    }

    const coordinates = {
        lat: Number(data[0].lat),
        lon: Number(data[0].lon),
    };

    if (
        !Number.isFinite(coordinates.lat) ||
        !Number.isFinite(coordinates.lon)
    ) {
        throw new Error("Invalid coordinates returned by Nominatim");
    }

    return coordinates;
};


// ==========================================
// DISTANCE + TIME USING ORS
// ==========================================

const getDistanceAndTimeService = async (origin, destination) => {
    try {
        const originCoords = await getAddressCoordinates(origin);

        const destinationCoords = await getAddressCoordinates(destination);

        const response = await axios.post(
            "https://api.heigit.org/openrouteservice/v2/directions/driving-car/geojson",
            {
                coordinates: [
                    [originCoords.lon, originCoords.lat],
                    [destinationCoords.lon, destinationCoords.lat],
                ],
            },
            {
                headers: {
                    Authorization: process.env.ORS_API_KEY,
                    "Content-Type": "application/json",
                    Accept: "application/geo+json",
                },
                timeout: 15000,
            }
        );

        const route = response.data.features?.[0];

        if (!route) {
            throw new Error("No route found");
        }

        const summary = route.properties.summary;

        return {
            distance: {
                meters: summary.distance,
                kilometers: (summary.distance / 1000).toFixed(2),
            },
            duration: {
                seconds: summary.duration,
                minutes: Math.ceil(summary.duration / 60),
            },
            pickupCoordinates: {
                lat: originCoords.lat,
                lng: originCoords.lon,
            },
            destinationCoordinates: {
                lat: destinationCoords.lat,
                lng: destinationCoords.lon,
            },
            routeCoordinates: route.geometry.coordinates.map(
                ([longitude, latitude]) => [latitude, longitude]
            ),
        };

    } catch (error) {
        console.error("DISTANCE SERVICE FAILED:", {
            message: error.message,
            status: error.response?.status,
            url: error.config?.url,
            response: error.response?.data,
        });

        throw error;
    }
};


// ==========================================
// ROUTE BETWEEN GPS COORDINATES
// ==========================================

const getRouteBetweenCoordinates = async (
    originLat,
    originLng,
    destinationLat,
    destinationLng
) => {
    const coordinates = [
        originLat,
        originLng,
        destinationLat,
        destinationLng,
    ];

    if (
        coordinates.some(value => !Number.isFinite(Number(value))) ||
        Number(originLat) < -90 ||
        Number(originLat) > 90 ||
        Number(destinationLat) < -90 ||
        Number(destinationLat) > 90 ||
        Number(originLng) < -180 ||
        Number(originLng) > 180 ||
        Number(destinationLng) < -180 ||
        Number(destinationLng) > 180
    ) {
        throw new Error("Valid GPS coordinates are required");
    }

    const response = await axios.post(
        "https://api.heigit.org/openrouteservice/v2/directions/driving-car/geojson",
        {
            coordinates: [
                [Number(originLng), Number(originLat)],
                [Number(destinationLng), Number(destinationLat)],
            ],
        },
        {
            headers: {
                Authorization: process.env.ORS_API_KEY,
                "Content-Type": "application/json",
                Accept: "application/geo+json",
            },
            timeout: 15000,
        }
    );

    const route = response.data.features?.[0];

    if (!route) {
        throw new Error("No route found");
    }

    const summary = route.properties.summary;

    return {
        distance: {
            meters: summary.distance,
            kilometers: (summary.distance / 1000).toFixed(2),
        },
        duration: {
            seconds: summary.duration,
            minutes: Math.ceil(summary.duration / 60),
        },
        routeCoordinates: route.geometry.coordinates.map(
            ([longitude, latitude]) => [latitude, longitude]
        ),
    };
};


// ==========================================
// ADDRESS SUGGESTIONS
// ==========================================

const getAddressSuggestions = async (input) => {
    if (!input?.trim()) {
        throw new Error("Input parameter is required");
    }

    const data = await nominatimRequest("/search", {
        format: "jsonv2",
        q: input.trim(),
        limit: 5,
        addressdetails: 1,
        countrycodes: "in",
    });

    if (!Array.isArray(data)) {
        return [];
    }

    return data.map(item => ({
        place_id: item.place_id,
        title: item.display_name,
        type: item.type,
        location: {
            lat: Number(item.lat),
            lon: Number(item.lon),
        },
    }));
};


// ==========================================
// REVERSE GEOCODING
// ==========================================

const reverseGeocode = async (lat, lng) => {
    const latitude = Number(lat);
    const longitude = Number(lng);

    if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
    ) {
        const error = new Error(
            "Valid latitude and longitude are required"
        );
        error.statusCode = 400;
        throw error;
    }

    try {
        // FIX: Use the returned data consistently.
        const data = await nominatimRequest("/reverse", {
            format: "jsonv2",
            lat: latitude,
            lon: longitude,
            addressdetails: 1,
        });

        if (!data?.display_name) {
            const error = new Error(
                "No address found for these coordinates"
            );
            error.statusCode = 404;
            throw error;
        }

        return {
            address: data.display_name,
            lat: Number(data.lat),
            lng: Number(data.lon),
        };

    } catch (error) {
        console.error("NOMINATIM REVERSE FAILURE:", {
            message: error.message,
            status: error.response?.status,
            body: error.response?.data,
        });

        if (error.statusCode) {
            throw error;
        }

        const serviceError = new Error(
            error.response?.status === 429 ||
            error.response?.status === 629
                ? "Location service is temporarily rate-limited."
                : "Unable to retrieve your current address."
        );

        serviceError.statusCode =
            error.response?.status === 429 ||
            error.response?.status === 629
                ? 503
                : 502;

        throw serviceError;
    }
};


// ==========================================
// CAPTAINS IN RADIUS
// ==========================================

const getCaptainInRadius = async (lat, lon, radius) => {
    return await captainModel.find({
        status: "active",
        activeRideId: null,
        location: {
            $geoWithin: {
                $centerSphere: [[lon, lat], radius / 6378.1],
            },
        },
    });
};


// ==========================================
// EXPORTS
// ==========================================

module.exports = {
    getAddressCoordinates,
    getDistanceAndTimeService,
    getAddressSuggestions,
    reverseGeocode,
    getCaptainInRadius,
    getRouteBetweenCoordinates,
};
