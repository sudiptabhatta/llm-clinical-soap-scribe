import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const FASTAPI_URL = process.env.FASTAPI_SERVER_URL;

// Forwards SOAP generation requests to the FastAPI service.
const generateSoapNote = async (req, res) => {
    try {
        const { transcript, model_id } = req.body;

        const response = await axios.post(`${FASTAPI_URL}/generate-soap`, {transcript, model_id});

        // Send FastAPI's response back to the frontend
        res.status(200).json(response.data);
    } catch(error) {
        res.status(500).json({ error: error.toString() });
    }
}

export { generateSoapNote };