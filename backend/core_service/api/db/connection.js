import mongoose from 'mongoose';
import dotenv from "dotenv";

dotenv.config();

// Pull database credentials from .env file
const DB_USER = process.env.DB_USER;
const DB_PASSWORD = process.env.DB_PASSWORD;
const DB_ADDRESS = process.env.DB_ADDRESS;
const DB_NAME = process.env.DB_NAME;

// Function to connect to MongoDB Atlas
const connect = async () => {
    try {
        const MONGO_URI =  `mongodb+srv://${DB_USER}:${DB_PASSWORD}@${DB_ADDRESS}/?appName=Cluster0`;
        // Connect using mongoose
        await mongoose.connect(MONGO_URI, { dbName: DB_NAME});
        console.log('Connected to Mongo');
    } catch(error) {
        console.error(`Error connecting to Mongo: ${error.message}`);
    }
};
export default { connect };