import mongoose from "mongoose";
import SoapNote from "../models/soapnote.js";

// Common English + clinical filler words to exclude from word-frequency charts.
const STOP_WORDS = new Set([
  "the", "and", "for", "with", "was", "were", "has", "have", "had", "that",
  "this", "from", "are", "but", "not", "you", "your", "his", "her", "she",
  "him", "they", "them", "their", "its", "our", "out", "who", "will", "can",
  "all", "any", "may", "due", "per", "via", "than", "then", "into", "onto",
  "over", "under", "after", "before", "during", "while", "also", "such",
  "patient", "patients", "reports", "report", "noted", "states", "denies",
  "presents", "history", "exam", "examination", "mg", "ml", "year", "years",
  "old", "day", "days", "week", "weeks", "month", "months", "left", "right",
  "no", "yes", "on", "in", "of", "to", "is", "as", "at", "by", "an", "or",
  "be", "if", "it", "a", "given", "started", "continue", "follow", "up",
]);

// Tokenize text into lowercase alphabetic words, dropping stop words / short tokens.
const tokenize = (text) => {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
};

// Build a sorted [{ term, count }] list of the top-N tokens from a list of words.
const topTerms = (words, limit = 15) => {
  const counts = new Map();
  for (const w of words) {
    counts.set(w, (counts.get(w) || 0) + 1);
  }
  return [...counts.entries()]
    .map(([term, count]) => ({ term, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
};

// Notes generated over time (grouped by calendar day).
const notesOverTime = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.verified._id);
    const data = await SoapNote.aggregate([
      { $match: { user_id: userId } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, date: "$_id", count: 1 } },
    ]);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.toString() });
  }
};

// Model usage split (count of notes per model_id).
const modelUsage = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.verified._id);
    const data = await SoapNote.aggregate([
      { $match: { user_id: userId } },
      { $group: { _id: "$model_id", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { _id: 0, model_id: "$_id", count: 1 } },
    ]);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.toString() });
  }
};

// Approval rate overall and broken down by model.
const approvalRate = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.verified._id);
    const byModelRaw = await SoapNote.aggregate([
      { $match: { user_id: userId } },
      {
        $group: {
          _id: "$model_id",
          total: { $sum: 1 },
          approved: { $sum: { $cond: ["$approved", 1, 0] } },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const byModel = byModelRaw.map((m) => ({
      model_id: m._id,
      total: m.total,
      approved: m.approved,
      unapproved: m.total - m.approved,
      rate: m.total ? +(m.approved / m.total).toFixed(4) : 0,
    }));

    const total = byModel.reduce((s, m) => s + m.total, 0);
    const approved = byModel.reduce((s, m) => s + m.approved, 0);

    res.status(200).json({
      overall: {
        total,
        approved,
        unapproved: total - approved,
        rate: total ? +(approved / total).toFixed(4) : 0,
      },
      byModel,
    });
  } catch (error) {
    res.status(500).json({ error: error.toString() });
  }
};

// Transcript length distribution (histogram of word counts).
const transcriptLengthDistribution = async (req, res) => {
  try {
    const userId = req.verified._id;
    const notes = await SoapNote.find({ user_id: userId }).select("transcript");

    const boundaries = [0, 100, 200, 300, 400, 500, 750, 1000];
    const buckets = [];
    for (let i = 0; i < boundaries.length; i++) {
      const lower = boundaries[i];
      const upper = boundaries[i + 1];
      buckets.push({
        label: upper ? `${lower}-${upper}` : `${lower}+`,
        lower,
        upper: upper ?? Infinity,
        count: 0,
      });
    }

    for (const note of notes) {
      const len = note.transcript ? note.transcript.trim().split(/\s+/).length : 0;
      const bucket = buckets.find((b) => len >= b.lower && len < b.upper);
      if (bucket) bucket.count++;
    }

    res.status(200).json(
      buckets.map(({ label, count }) => ({ label, count }))
    );
  } catch (error) {
    res.status(500).json({ error: error.toString() });
  }
};

// Transcript length vs generated note length (scatter points).
const transcriptVsNoteLength = async (req, res) => {
  try {
    const userId = req.verified._id;
    const notes = await SoapNote.find({ user_id: userId }).select(
      "transcript Subjective Objective Assessment Plan"
    );

    const wordCount = (text) =>
      text ? text.trim().split(/\s+/).filter(Boolean).length : 0;

    const points = notes.map((note) => ({
      transcriptLength: wordCount(note.transcript),
      noteLength:
        wordCount(note.Subjective) +
        wordCount(note.Objective) +
        wordCount(note.Assessment) +
        wordCount(note.Plan),
    }));

    res.status(200).json(points);
  } catch (error) {
    res.status(500).json({ error: error.toString() });
  }
};

// Frequency of conditions & treatments (Assessment + Plan).
const conditionTreatmentFrequency = async (req, res) => {
  try {
    const userId = req.verified._id;
    const notes = await SoapNote.find({ user_id: userId }).select(
      "Assessment Plan"
    );

    const words = [];
    for (const note of notes) {
      words.push(...tokenize(note.Assessment));
      words.push(...tokenize(note.Plan));
    }

    res.status(200).json(topTerms(words, 15));
  } catch (error) {
    res.status(500).json({ error: error.toString() });
  }
};

// Feature 11 — Common words per SOAP section.
const sectionWordFrequency = async (req, res) => {
  try {
    const userId = req.verified._id;
    const notes = await SoapNote.find({ user_id: userId }).select(
      "Subjective Objective Assessment Plan"
    );

    const sections = ["Subjective", "Objective", "Assessment", "Plan"];
    const result = {};
    for (const section of sections) {
      const words = [];
      for (const note of notes) {
        words.push(...tokenize(note[section]));
      }
      result[section] = topTerms(words, 10);
    }

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error.toString() });
  }
};

// LLM response time by model (avg / min / max over generation_ms).
const responseTimeByModel = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.verified._id);
    const data = await SoapNote.aggregate([
      { $match: { user_id: userId, generation_ms: { $ne: null } } },
      {
        $group: {
          _id: "$model_id",
          avgMs: { $avg: "$generation_ms" },
          minMs: { $min: "$generation_ms" },
          maxMs: { $max: "$generation_ms" },
          count: { $sum: 1 },
        },
      },
      { $sort: { avgMs: -1 } },
      {
        $project: {
          _id: 0,
          model_id: "$_id",
          avgMs: { $round: ["$avgMs", 0] },
          minMs: 1,
          maxMs: 1,
          count: 1,
        },
      },
    ]);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.toString() });
  }
};

export {
  notesOverTime,
  modelUsage,
  approvalRate,
  responseTimeByModel,
  transcriptLengthDistribution,
  transcriptVsNoteLength,
  conditionTreatmentFrequency,
  sectionWordFrequency,
};
