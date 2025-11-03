import express from "express";
import { verifyUser } from "../middleware/authorization.js";
import { generateSoapNote, getUserNotes } from "../controllers/soap.js";

const router = express.Router();

// Uses your verifyUser middleware to authenticate the request.
router.post('/generate-note', verifyUser, generateSoapNote);

router.get('/my-notes', verifyUser, getUserNotes);

export default router;