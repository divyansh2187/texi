const axios = require("axios");

const mapApi = axios.create({
    baseURL: process.env.NOMINATIM_BASE_URL,
    headers: {
        "User-Agent": "RideBookingApp/1.0"
    }
});

module.exports = mapApi;