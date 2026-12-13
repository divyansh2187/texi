
const express = require("express");
const router = express.Router();

const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const userModel = require("../models/UserModel");
const captainModel = require("../models/CaptianModel");
const blacklistTokenModel = require("../models/blacklistToken.model");

// Validate one session independently.
async function validateSession(token, expectedRole) {
    if (!token) {
        return null;
    }

    try {
        const isBlacklisted = await blacklistTokenModel.findOne({ token });

        if (isBlacklisted) {
            return null;
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role !== expectedRole) {
            return null;
        }

        if (expectedRole === "user") {
          if (!decoded.id || !mongoose.isValidObjectId(decoded.id)) {
    return null;
}

            const user = await userModel
                .findById(decoded.id)
                .select("-password");

            if (!user) {
                return null;
            }

            return user;
        }

        if (expectedRole === "captain") {
           if (!decoded._id || !mongoose.isValidObjectId(decoded._id)) {
    return null;
}

            const captain = await captainModel
                .findById(decoded._id)
                .select("-password");

            if (!captain) {
                return null;
            }

            return captain;
        }

        return null;

    } catch (err) {
        // Invalid, expired, or otherwise unverifiable token.
        return null;
    }
}

// Check both authentication sessions.
router.get("/check", async (req, res, next) => {
    try {
        const userToken = req.cookies?.userToken;
        const captainToken = req.cookies?.captainToken;

        const [user, captain] = await Promise.all([
            validateSession(userToken, "user"),
            validateSession(captainToken, "captain"),
        ]);

        return res.status(200).json({
            authenticated: Boolean(user || captain),
            sessions: {
                user: {
                    authenticated: Boolean(user),
                    user: user || null,
                },
                captain: {
                    authenticated: Boolean(captain),
                    captain: captain || null,
                },
            },
        });

    } catch (err) {
        next(err);
    }
});

module.exports = router;
