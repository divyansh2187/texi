
const express = require("express");
const router = express.Router();

const mapController = require("../Controllers/map.controller");
const validate = require("../middlewares/validation.middleware");

const {
    addressSchema,
    distanceAndTimeSchema,
    suggestionsSchema,
    reverseGeocodeSchema,
    captainRouteSchema,
} = require("../validator/map.validator");

const { authUser } = require("../middlewares/auth.middleware");

router.get(
    "/coordinates",
    authUser,
    validate(addressSchema),
    mapController.getCoordinates
);

router.get("/test", (req, res) => {
    res.send("Map routes working");
});

router.get(
    "/get-distance&time",
    validate(distanceAndTimeSchema),
    mapController.getDistanceAndTime
);

router.get(
    "/suggestions",
    validate(suggestionsSchema),
    mapController.getAddressSuggestions
);

router.get(
    "/reverse-geocode",
    validate(reverseGeocodeSchema),
    mapController.reverseGeocode
);

router.get(
    "/captain-route",
    validate(captainRouteSchema),
    mapController.getCaptainRoute
);

module.exports = router;
