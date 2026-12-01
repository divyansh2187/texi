const { Server } = require("socket.io");
const userModel = require("./models/UserModel");
const captainModel = require("./models/CaptianModel");
const rideModel = require("./models/rideModel");

let io;

function initializeSocket(server) {
    const allowedOrigins = [
        "http://localhost:5173",
        "https://kcfkz06n-5173.inc1.devtunnels.ms",
        process.env.FRONTEND_URL
    ].filter(Boolean);

    io = new Server(server, {
        cors: {
            origin: allowedOrigins,
            methods: ["GET", "POST"],
            credentials: true
        }
    });

    io.on("connection", (socket) => {
        console.log(`socket connected: ${socket.id}`);

        socket.on("joinRoom", async (data) => {
            const { userId, userType } = data;

            if (userType === "user") {
                await userModel.findByIdAndUpdate(userId, { socketId: socket.id });
            } else if (userType === "captain") {
                await captainModel.findByIdAndUpdate(userId, { socketId: socket.id });
            }
        });


        socket.on("update-location-captain", async (data) => {
            try {
                const { captainId, rideId, location } = data;

                if (
                    !captainId ||
                    !location ||
                    !Number.isFinite(Number(location.lat)) ||
                    !Number.isFinite(Number(location.lng)) ||
                    Number(location.lat) < -90 ||
                    Number(location.lat) > 90 ||
                    Number(location.lng) < -180 ||
                    Number(location.lng) > 180
                ) {
                    return socket.emit("error", {
                        message: "Invalid captain location data",
                    });
                }

                // 1. Always update captain's GPS location
                await captainModel.findByIdAndUpdate(captainId, {
                    location: {
                        type: "Point",
                        coordinates: [
                            Number(location.lng),
                            Number(location.lat),
                        ],
                    },
                });



                // 2. No active ride means no passenger notification is needed
                if (!rideId) return;

                // 3. Find captain's accepted or ongoing ride
                const activeRide = await rideModel.findOne({
                    _id: rideId,
                    captainId,
                    status: { $in: ["accepted", "ongoing"] },
                }).select("userId captainId status");

                if (!activeRide) return;

                // 4. Send location to assigned passenger
                const passenger = await userModel
                    .findById(activeRide.userId)
                    .select("socketId");

                if (passenger?.socketId) {
                    io.to(passenger.socketId).emit("captain-location-updated", {
                        rideId: activeRide._id,
                        captainId,
                        location: {
                            lat: Number(location.lat),
                            lng: Number(location.lng),
                        },
                    });
                } else {
                    console.log("Passenger socket not connected or socketId missing");
                }

            } catch (err) {
                console.error("Captain location update error:", err);

                socket.emit("error", {
                    message: "Failed to update location",
                });
            }
        });



        socket.on("update-location-user", async (data) => {
            try {
                const { userId, rideId, location } = data;

                if (
                    !userId ||
                    !rideId ||
                    !location ||
                    !Number.isFinite(Number(location.lat)) ||
                    !Number.isFinite(Number(location.lng)) ||
                    Number(location.lat) < -90 ||
                    Number(location.lat) > 90 ||
                    Number(location.lng) < -180 ||
                    Number(location.lng) > 180
                ) {
                    return socket.emit("error", {
                        message: "Invalid passenger location data",
                    });
                }

                // Verify that this passenger belongs to this active ride
                const activeRide = await rideModel.findOne({
                    _id: rideId,
                    userId,
                    status: { $in: ["accepted", "ongoing"] },
                }).select("userId captainId status");

                if (!activeRide) {
                    return;
                }

                // Find the assigned captain
                const captain = await captainModel
                    .findById(activeRide.captainId)
                    .select("socketId");

                if (captain?.socketId) {
                    io.to(captain.socketId).emit("user-location-updated", {
                        rideId: activeRide._id,
                        userId,
                        location: {
                            lat: Number(location.lat),
                            lng: Number(location.lng),
                        },
                    });

                    console.log("Passenger location sent to captain:", location);
                }

            } catch (err) {
                console.error("Passenger location update error:", err);

                socket.emit("error", {
                    message: "Failed to update passenger location",
                });
            }
        });



        socket.on("disconnect", () => {
            console.log(`socket disconnected: ${socket.id}`);
        });
    });

    return io;

}

function sendMessageToSocketID(socketId, eventName, data) {
    if (!io) {
        throw new Error("Socket server has not been initialized yet.");
    }

    io.to(socketId).emit(eventName, data);
}

module.exports = {
    initializeSocket,
    sendMessageToSocketID
};