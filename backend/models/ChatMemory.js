const mongoose = require('mongoose');

const chatMemorySchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true, index: true },
  recentTurns: [
    {
      question: { type: String, maxlength: 400 },
      replySummary: { type: String, maxlength: 500 },
      createdAt: { type: Date, default: Date.now }
    }
  ],
  feedbackLogs: [
    {
      question: { type: String, maxlength: 400 },
      replySnippet: { type: String, maxlength: 400 },
      rating: { type: String, enum: ['up', 'down'], required: true },
      createdAt: { type: Date, default: Date.now }
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('ChatMemory', chatMemorySchema);
