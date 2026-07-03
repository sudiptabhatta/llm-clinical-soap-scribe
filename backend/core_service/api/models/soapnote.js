import mongoose from 'mongoose';

const soapNoteSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    transcript: {
      type: String,
      required: true,
    },
    model_id: {
      type: String,
      required: true,
    },
    Subjective: {
      type: String,
      required: true
    },
    Objective: {
      type: String,
      required: true
    },
    Assessment: {
      type: String,
      required: true
    },
    Plan: {
      type: String,
      required: true
    },
    approved: {
      type: Boolean,
      default: false
    },
    generation_ms: {
      type: Number,
    },
  },
  { timestamps: true } // adds createdAt and updatedAt fields

);

const SoapNote = mongoose.model('SoapNote', soapNoteSchema);

export default SoapNote;