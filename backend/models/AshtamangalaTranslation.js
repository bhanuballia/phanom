const mongoose = require('mongoose');

const AshtamangalaTranslationSchema = new mongoose.Schema(
  {
    lang: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    langName: {
      type: String,
      default: ''
    },
    entries: [
      {
        key: { type: String, required: true },
        value: { type: String, required: true }
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('AshtamangalaTranslation', AshtamangalaTranslationSchema);
