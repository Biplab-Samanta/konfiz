
const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        console.log("MongoDB environment check:", {
            uriExists: Boolean(process.env.MONGODB_URI),
            uriStartsCorrectly: process.env.MONGODB_URI
                ? process.env.MONGODB_URI.startsWith("mongodb")
                : false,
            nodeEnvironment: process.env.NODE_ENV || "not set"
        });

        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing in Hostinger environment variables");
        }

        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 15000
        });

        console.log("KONFiZ MongoDB Connected Successfully");
        console.log("Database:", mongoose.connection.name);

        return mongoose.connection;

    } catch (error) {
        console.error("MongoDB Connection Error:", error.message);
        throw error;
    }
};

module.exports = connectDB;
