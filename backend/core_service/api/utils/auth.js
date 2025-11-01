import jwt from 'jsonwebtoken';
import { OAuth2Client } from "google-auth-library";
import dotenv from "dotenv";

dotenv.config()

const JWT_SECRET = process.env.JWT_SECRET;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const client = new OAuth2Client(GOOGLE_CLIENT_ID);

// Generate JWT token for logged-in user
const generateToken = (user) => {
    const payload = { _id: user._id, email: user.email, name: user.name }
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' })
};

const decodeToken = async (token) => {
    try {
        // Verifies the token with Google's servers
        const ticket = await client.verifyIdToken({
            idToken: token, 
            audience: GOOGLE_CLIENT_ID  // Your app's client ID to ensure token was meant for your app
        });
        // Gets the decoded user information after verification
        const payload = ticket.getPayload();
        return payload;
    } catch(error) {
        console.log('Error verifying Google token:', error);
        return null;
    }
}

// Verify JWT token for protected routes
const verifyToken = (token) => {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        return null;
    }
};

export { generateToken, verifyToken, decodeToken };