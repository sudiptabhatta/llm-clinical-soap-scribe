import User from "../models/user.js";
import { decodeToken, generateToken } from "../utils/auth.js";
import dotenv from "dotenv";

dotenv.config();

const googleloginUser = async (req, res) => {
    try {
        const { credential } = req.body;

        // Decode the Google OAuth token
        const decoded = await decodeToken(credential);
        if (!decoded) {
            return res.status(401).json({ error: "Invalid token" });
        }

        // Extract user info from decoded token
        const { email, name } = decoded;

        // Check if user exists in database
        let user = await User.findOne({ email });
        if(!user) {
            // Create new user if not found to User collection
            user = await User.create({
                email,
                name
            });
        }
        
        const token = generateToken(user);
        res.status(200).json({token, user: {_id: user._id, email: user.email, name: user.name}});
    } catch(error) {
        res.status(500).json({ error: error.toString() });
    }
}

export { googleloginUser };