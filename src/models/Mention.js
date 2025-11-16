const mongoose = require('mongoose');

const mentionSchema = new mongoose.Schema({
  brand: {
    type: String,
    required: true,
    index: true
  },
  message: {
    type: String,
    required: true
  },
  sentiment: {
    type: String,
    enum: ['positive', 'negative', 'neutral'],
    required: true
  },
  sentimentScore: {
    type: Number,
    min: -1,
    max: 1
  },
  source: {
    type: String,
    required: true,
    enum: ['Twitter', 'Reddit', 'LinkedIn', 'News', 'Blog', 'Forum', 'Instagram', 'Facebook']
  },
  topic: {
    type: String,
    required: true
  },
  keywords: [{
    type: String
  }],
  author: {
    type: String,
    required: true
  },
  engagement: {
    type: Number,
    default: 0
  },
  reach: {
    type: Number,
    default: 0
  },
  url: {
    type: String
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  processed: {
    type: Boolean,
    default: false
  },
  aiProcessed: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for better query performance
mentionSchema.index({ brand: 1, timestamp: -1 });
mentionSchema.index({ sentiment: 1, timestamp: -1 });
mentionSchema.index({ source: 1, timestamp: -1 });

module.exports = mongoose.model('Mention', mentionSchema);