
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");


const userModel = require("./models/UserModel");
const captainModel = require("./models/CaptianModel");
const rideModel = require("./models/rideModel");
const BlacklistToken = require("./models/blacklistToken.model");

let io;

const ACTIVE_RIDE_STATUSES = ["accepted", "ongoing"];

const allowedOrigins = [
    "http://localhost:5173",
    "https://kcfkz06n-5173.inc1.devtunnels.ms",
    process.env.FRONTEND_URL,
].filter(Boolean);

// Validate latitude and longitude.
function validateLocation(location) {
    if (!location || typeof location !== "object") {
        return null;
    }

    if (
        location.lat === null ||
        location.lat === undefined ||
        location.lat === "" ||
        location.lng === null ||
        location.lng === undefined ||
        location.lng === ""
    ) {
        return null;
    }

    const lat = Number(location.lat);
    const lng = Number(location.lng);

    if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
    ) {
        return null;
    }

    return { lat, lng };
}

// Validate MongoDB ObjectIds.
function isValidId(id) {
    return (
        typeof id === "string" &&
        mongoose.isValidObjectId(id)
    );
}

// Initialize Socket.IO.
function initializeSocket(server) {
    io = new Server(server, {
        cors: {
            origin: (origin, callback) => {
                // Allow requests without an Origin header, such as server-side clients.
                if (!origin || allowedOrigins.includes(origin)) {
                    return callback(null, true);
                }

                console.error("Socket CORS rejected origin:", origin);
                return callback(new Error("Not allowed by Socket.IO CORS"));
            },
            methods: ["GET", "POST"],
            credentials: true,
        },
        transports: ["polling", "websocket"],
    });

    // Authenticate socket connections.
    io.use(async (socket, next) => {
        try {
            const cookieHeader = socket.handshake.headers.cookie;

            console.log("========== SOCKET AUTH DEBUG ==========");
            console.log("Origin:", socket.handshake.headers.origin);
            console.log("Cookie received:", Boolean(cookieHeader));
            console.log(
                "Token cookie exists:",
                Boolean(
                    cookieHeader?.split(";").some(
                        (item) => item.trim().startsWith("token=")
                    )
                )
            );
            console.log("=======================================");

            console.log("Socket handshake origin:", socket.handshake.headers.origin);
            console.log("Socket handshake cookie received:", Boolean(cookieHeader));

            if (!cookieHeader) {
                console.error("Socket authentication failed: token cookie missing");
                return next(new Error("Unauthorized"));
            }

            const token = cookieHeader
                .split(";")
                .map((item) => item.trim())
                .find((item) => item.startsWith("token="))
                ?.slice("token=".length);

            if (!token) {
                return next(new Error("Unauthorized"));
            }
            if (!token) {
                return next(new Error("Unauthorized"));
            }

            // Check token blacklist.
            const blacklistedToken = await BlacklistToken
                .findOne({ token })
                .select("_id");

            if (blacklistedToken) {
                return next(new Error("Unauthorized"));
            }

            // Verify JWT.
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            let account;
            let userId;
            let userType;

            if (decoded.role === "user" && decoded.id) {
                if (!isValidId(decoded.id)) {
                    return next(new Error("Unauthorized"));
                }

                account = await userModel
                    .findById(decoded.id)
                    .select("_id");

                userId = decoded.id;
                userType = "user";

            } else if (
                decoded.role === "captain" &&
                decoded._id
            ) {
                if (!isValidId(decoded._id)) {
                    return next(new Error("Unauthorized"));
                }

                account = await captainModel
                    .findById(decoded._id)
                    .select("_id");

                userId = decoded._id;
                userType = "captain";

            } else {
                return next(new Error("Unauthorized"));
            }

            if (!account) {
                return next(new Error("Unauthorized"));
            }

            // Store authenticated identity.
            socket.data.userId = String(userId);
            socket.data.userType = userType;

            next();

        } catch (err) {
            console.error(
                "Socket authentication error:",
                err.message
            );

            next(new Error("Unauthorized"));
        }
    });

    // Handle authenticated socket connections.
    io.on("connection", (socket) => {
        console.log(`Socket connected: ${socket.id}`);

        const { userId, userType } = socket.data;

        // Register socket ID in the authenticated account.
        socket.on("joinRoom", async () => {
            try {
                if (!userId || !userType) {
                    return socket.disconnect(true);
                }

                if (userType === "user") {
                    await userModel.findByIdAndUpdate(userId, {
                        socketId: socket.id,
                    });
                } else if (userType === "captain") {
                    await captainModel.findByIdAndUpdate(userId, {
                        socketId: socket.id,
                    });
                } else {
                    return socket.disconnect(true);
                }

                console.log(
                    `${userType} registered successfully | ID: ${userId} | Socket: ${socket.id}`
                );

            } catch (err) {
                console.error("Socket registration error:", err);

                socket.emit("error", {
                    message: "Unable to register socket connection",
                });
            }
        });

        // Captain location updates.
        socket.on("update-location-captain", async (data) => {
            try {
                if (userType !== "captain") {
                    return socket.disconnect(true);
                }

                const captainId = userId;
                const { rideId } = data || {};
                const location = validateLocation(data?.location);

                if (!location) {
                    return socket.emit("error", {
                        message: "Invalid captain location data",
                    });
                }

                // Update authenticated captain's GPS location.
                const locationUpdateCutoff = new Date(Date.now() - 10_000);

                await captainModel.findOneAndUpdate(
                    {
                        _id: captainId,
                        $or: [
                            { locationUpdatedAt: { $exists: false } },
                            { locationUpdatedAt: null },
                            { locationUpdatedAt: { $lte: locationUpdateCutoff } },
                        ],
                    },
                    {
                        $set: {
                            location: {
                                type: "Point",
                                coordinates: [
                                    location.lng,
                                    location.lat,
                                ],
                            },
                            locationUpdatedAt: new Date(),
                        },
                    }
                );

                // No ride means no passenger notification.
                if (!rideId) {
                    return;
                }

                if (!isValidId(rideId)) {
                    return;
                }

                // Verify ride ownership and active status.
                const activeRide = await rideModel.findOne({
                    _id: rideId,
                    captainId,
                    status: {
                        $in: ACTIVE_RIDE_STATUSES,
                    },
                }).select("userId captainId status");

                if (!activeRide) {
                    return;
                }

                // Find assigned passenger.
                const passenger = await userModel
                    .findById(activeRide.userId)
                    .select("socketId");

                if (passenger?.socketId) {
                    io.to(passenger.socketId).emit(
                        "captain-location-updated",
                        {
                            rideId: activeRide._id,
                            captainId,
                            location,
                        }
                    );
                }

            } catch (err) {
                console.error(
                    "Captain location update error:",
                    err
                );

                socket.emit("error", {
                    message: "Failed to update location",
                });
            }
        });

        // Passenger location updates.
        socket.on("update-location-user", async (data) => {
            try {
                if (userType !== "user") {
                    return socket.disconnect(true);
                }

                const authenticatedUserId = userId;
                const { rideId } = data || {};
                const location = validateLocation(data?.location);

                if (
                    !isValidId(rideId) ||
                    !location
                ) {
                    return socket.emit("error", {
                        message: "Invalid passenger location data",
                    });
                }

                // Verify passenger owns the active ride.
                const activeRide = await rideModel.findOne({
                    _id: rideId,
                    userId: authenticatedUserId,
                    status: {
                        $in: ACTIVE_RIDE_STATUSES,
                    },
                }).select("userId captainId status");

                if (!activeRide || !activeRide.captainId) {
                    return;
                }

                // Find assigned captain.
                const captain = await captainModel
                    .findById(activeRide.captainId)
                    .select("socketId");

                if (captain?.socketId) {
                    io.to(captain.socketId).emit(
                        "user-location-updated",
                        {
                            rideId: activeRide._id,
                            userId: authenticatedUserId,
                            location,
                        }
                    );
                }

            } catch (err) {
                console.error(
                    "Passenger location update error:",
                    err
                );

                socket.emit("error", {
                    message: "Failed to update passenger location",
                });
            }
        });

        // Clean up disconnected socket IDs.
        socket.on("disconnect", async () => {
            try {
                if (userType === "user") {
                    await userModel.findOneAndUpdate(
                        {
                            _id: userId,
                            socketId: socket.id,
                        },
                        {
                            $unset: {
                                socketId: 1,
                            },
                        }
                    );

                } else if (userType === "captain") {
                    await captainModel.findOneAndUpdate(
                        {
                            _id: userId,
                            socketId: socket.id,
                        },
                        {
                            $unset: {
                                socketId: 1,
                            },
                        }
                    );
                }

                console.log(`Socket disconnected: ${socket.id}`);

            } catch (err) {
                console.error(
                    "Socket disconnect cleanup error:",
                    err
                );
            }
        });
    });

    return io;
}

// Send message to a specific socket.
function sendMessageToSocketID(socketId, eventName, data) {
    if (!io) {
        throw new Error(
            "Socket server has not been initialized yet."
        );
    }

    io.to(socketId).emit(eventName, data);
}

module.exports = {
    initializeSocket,
    sendMessageToSocketID,
};
