const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  brand: {
    type: String,
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['spike', 'negative', 'trend', 'competitor'],
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  message: {
    type: String,
    required: true
  },
  metadata: {
    mentionCount: Number,
    sentimentScore: Number,
    affectedSources: [String],
    relatedMentions: [mongoose.Schema.Types.ObjectId]
  },
  isRead: {
    type: Boolean,
    default: false
  },
  isResolved: {
    type: Boolean,
    default: false
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Alert', alertSchema);