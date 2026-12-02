const mapService = require("../services/map.service");
const fareService = require("../services/fare.service");



const getCoordinates = async (req, res) => {
    try {
        const { address } = req.query;

        const coordinates = await mapService.getAddressCoordinates(address);

        return res.status(200).json({
            success: true,
            data: coordinates,
        });
    } catch (error) {
        console.error("Get coordinates error:", error);

        return res.status(error.statusCode || 502).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to fetch coordinates. Please try again later.",
        });
    }
};



const getDistanceAndTime = async (req, res) => {
    try {
        const { origin, destination } = req.query;

        const result = await mapService.getDistanceAndTimeService(
            origin,
            destination
        );

        const fare = await fareService.calculateFare(
            result.distance.kilometers,
            result.duration.minutes
        );

        return res.status(200).json({
            success: true,
            data: { ...result, fare },
        });
    } catch (error) {
        console.error("Get distance and time error:", error);

        return res.status(error.statusCode || 502).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to calculate distance and time. Please try again later.",
        });
    }
};




const getAddressSuggestions = async (req, res) => {
    try {
        const { input } = req.query;

        const suggestions = await mapService.getAddressSuggestions(
            input.trim()
        );

        return res.status(200).json({
            success: true,
            data: suggestions,
        });
    } catch (error) {
        console.error("Address suggestions error:", error);

        return res.status(error.statusCode || 502).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to fetch address suggestions. Please try again later.",
        });
    }
};




const reverseGeocode = async (req, res) => {
    try {
        const { lat, lng } = req.query;

        const address = await mapService.reverseGeocode(
            Number(lat),
            Number(lng)
        );

        return res.status(200).json({
            success: true,
            data: address,
        });
    } catch (error) {
        console.error("Reverse geocode error:", error);

        return res.status(error.statusCode || 502).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to find the address for these coordinates. Please try again later.",
        });
    }
};




const getCaptainRoute = async (req, res) => {
    try {
        const {
            originLat,
            originLng,
            destinationLat,
            destinationLng,
        } = req.query;

        const result = await mapService.getRouteBetweenCoordinates(
            Number(originLat),
            Number(originLng),
            Number(destinationLat),
            Number(destinationLng)
        );

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        console.error("Get captain route error:", error);

        return res.status(error.statusCode || 502).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to calculate the captain route. Please try again later.",
        });
    }
};





module.exports = {
    getCoordinates,
    getDistanceAndTime,
    getAddressSuggestions,
    reverseGeocode,
    getCaptainRoute
};
