import express from "express";
import { googleloginUser } from "../controllers/user.js";

const router = express.Router();

router.post(
  "/google/callback",
  googleloginUser
);

export default router;