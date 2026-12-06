const express = require("express");
const router = express.Router();
const { body } = require('express-validator');
const captainController = require('../Controllers/captain.controller')
const authMiddleware = require('../middlewares/auth.middleware')
const {
    loginLimiter,
    registerLimiter
} = require("../middlewares/rateLimit.middleware");


router.post("/register", registerLimiter, [
    body("email")
        .trim()
        .isEmail()
        .withMessage("Invalid email"),

    body("fullname.firstname")
        .trim()
        .notEmpty()
        .withMessage("First name is required")
        .isLength({ min: 3 })
        .withMessage("First name must be at least 3 characters"),

    body("password")
        .isLength({ min: 6 })
        .withMessage("Password must be at least 6 characters"),

    body("vehicle.color")
        .trim()
        .notEmpty()
        .withMessage("Vehicle color is required")
        .isLength({ min: 3 })
        .withMessage("Vehicle color must be at least 3 characters"),

    body("vehicle.plate")
        .trim()
        .notEmpty()
        .withMessage("Vehicle plate is required")
        .isLength({ min: 3 })
        .withMessage("Vehicle plate must be at least 3 characters"),

    body("vehicle.capacity")
        .isInt({ min: 1 })
        .withMessage("Vehicle capacity must be a positive number"),

    body("vehicle.vehicleType")
        .isIn(["car", "motorcycle", "auto"])
        .withMessage("Invalid vehicle type")

], captainController.registerCaptain);


router.post("/login", loginLimiter, [
    body("email")
        .trim()
        .isEmail()
        .withMessage("Invalid email"),

    body("password")
        .notEmpty()
        .withMessage("Password is required")

], captainController.loginCaptain);

router.get('/profile', authMiddleware.authCaptain, captainController.getCaptainProfile);

router.get('/logout', authMiddleware.authCaptain, captainController.logoutCaptain);

router.get("/auth-check", authMiddleware.authCaptain, (req, res) => {
           res.json({ message: "success", role: "captain", captain: req.captain });
})



module.exports = router;