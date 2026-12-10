const axios = require("axios");

const mapApi = axios.create({
    baseURL: process.env.NOMINATIM_BASE_URL,
    headers: {
          "User-Agent": "TexiRideBooking/1.0 (contact: divyanshbhati1227@gmail.com)",
        "Accept": "application/json",
        "Referer": "https://texi-frontend.onrender.com/"
    }
});

module.exports = mapApi;