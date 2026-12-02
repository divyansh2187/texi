
const Joi = require("joi");

const addressSchema = Joi.object({
    address: Joi.string().trim().min(3).max(100).required(),
});

const distanceAndTimeSchema = Joi.object({
    origin: Joi.string().trim().min(3).max(100).required(),
    destination: Joi.string().trim().min(3).max(100).required(),
});

const suggestionsSchema = Joi.object({
    input: Joi.string().trim().min(2).max(100).required(),
});

const reverseGeocodeSchema = Joi.object({
    lat: Joi.number().min(-90).max(90).required(),
    lng: Joi.number().min(-180).max(180).required(),
});

const captainRouteSchema = Joi.object({
    originLat: Joi.number().min(-90).max(90).required(),
    originLng: Joi.number().min(-180).max(180).required(),
    destinationLat: Joi.number().min(-90).max(90).required(),
    destinationLng: Joi.number().min(-180).max(180).required(),
});

module.exports = {
    addressSchema,
    distanceAndTimeSchema,
    suggestionsSchema,
    reverseGeocodeSchema,
    captainRouteSchema,
};
