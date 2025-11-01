import express from "express";
import { verifyUser } from "../middleware/authorization.js";
import { generateSoapNote } from "../controllers/soap.js";

const router = express.Router();

// Uses your verifyUser middleware to authenticate the request.
router.post('/generate-soap', verifyUser, generateSoapNote);

export default router;