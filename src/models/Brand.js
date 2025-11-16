const mongoose = require('mongoose');

const brandSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  displayName: {
    type: String,
    required: true
  },
  keywords: [{
    type: String
  }],
  hashtags: [{
    type: String
  }],
  competitors: [{
    type: String
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  settings: {
    alertThreshold: {
      type: Number,
      default: 10
    },
    negativeSentimentAlert: {
      type: Boolean,
      default: true
    },
    sources: [{
      type: String
    }]
  },
  stats: {
    totalMentions: {
      type: Number,
      default: 0
    },
    averageSentiment: {
      type: Number,
      default: 0
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Brand', brandSchema);