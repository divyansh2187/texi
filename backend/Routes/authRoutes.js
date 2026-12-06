
const express = require("express");
const router = express.Router();

const jwt = require("jsonwebtoken");

const userModel = require("../models/UserModel");
const captainModel = require("../models/CaptianModel");
const blacklistTokenModel = require("../models/blacklistToken.model");

router.get("/check", async (req, res) => {
    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({
            authenticated: false
        });
    }

    try {
        // Check whether the token has been invalidated
        const isBlacklisted = await blacklistTokenModel.findOne({ token });

        if (isBlacklisted) {
            return res.status(401).json({
                authenticated: false,
                message: "Token has been revoked"
            });
        }

        // Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // USER AUTHENTICATION
        if (decoded.role === "user") {
            if (!decoded.id) {
                return res.status(401).json({
                    authenticated: false,
                    message: "Invalid user token"
                });
            }

            const user = await userModel
                .findById(decoded.id)
                .select("-password");

            if (!user) {
                return res.status(401).json({
                    authenticated: false,
                    message: "User not found"
                });
            }

            return res.status(200).json({
                authenticated: true,
                role: "user",
                user
            });
        }

        // CAPTAIN AUTHENTICATION
        if (decoded.role === "captain") {
            if (!decoded._id) {
                return res.status(401).json({
                    authenticated: false,
                    message: "Invalid captain token"
                });
            }

            const captain = await captainModel
                .findById(decoded._id)
                .select("-password");

            if (!captain) {
                return res.status(401).json({
                    authenticated: false,
                    message: "Captain not found"
                });
            }

            return res.status(200).json({
                authenticated: true,
                role: "captain",
                captain
            });
        }

        return res.status(401).json({
            authenticated: false,
            message: "Invalid token role"
        });

    } catch (err) {
        return res.status(401).json({
            authenticated: false,
            message: "Authentication failed"
        });
    }
});

module.exports = router;
