import express from "express";
import { verifyUser } from "../middleware/authorization.js";
import {
  notesOverTime,
  modelUsage,
  approvalRate,
  responseTimeByModel,
  transcriptLengthDistribution,
  transcriptVsNoteLength,
  conditionTreatmentFrequency,
  sectionWordFrequency,
} from "../controllers/analytics.js";

const router = express.Router();

// All analytics endpoints are scoped to the authenticated user's notes.
router.get("/notes-over-time", verifyUser, notesOverTime);
router.get("/model-usage", verifyUser, modelUsage);
router.get("/approval-rate", verifyUser, approvalRate);
router.get("/response-time-by-model", verifyUser, responseTimeByModel);
router.get("/transcript-length-distribution", verifyUser, transcriptLengthDistribution);
router.get("/transcript-vs-note-length", verifyUser, transcriptVsNoteLength);
router.get("/condition-treatment-frequency", verifyUser, conditionTreatmentFrequency);
router.get("/section-word-frequency", verifyUser, sectionWordFrequency);

export default router;
