import express from "express";
import { verifyUser } from "../middleware/authorization.js";
import { generateSoapNote, getNoteById, getUserNotes, updateSoapbyId } from "../controllers/soap.js";

const router = express.Router();

// Uses your verifyUser middleware to authenticate the request.
router.post('/', verifyUser, generateSoapNote);

router.get('/', verifyUser, getUserNotes);

router.get('/:_id', verifyUser, getNoteById);

router.patch('/:_id', verifyUser, updateSoapbyId);

export default router;