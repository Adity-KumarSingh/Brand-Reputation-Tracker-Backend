const express = require('express');
const router = express.Router();
const Mention = require('../models/Mention');
const aiService = require('../services/aiService');
const topicClusterer = require('../services/topicClustering');

// GET sentiment analytics
router.get('/sentiment/:brand', async (req, res) => {
  try {
    const { brand } = req.params;
    const { timeRange = 24 } = req.query;

    const trends = await aiService.analyzeSentimentTrends(brand, parseInt(timeRange));

    res.json({
      success: true,
      data: trends
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET topic analytics
router.get('/topics/:brand', async (req, res) => {
  try {
    const { brand } = req.params;
    const { limit = 10 } = req.query;

    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const mentions = await Mention.find({
      brand: brand,
      timestamp: { $gte: oneDayAgo }
    });

    const trending = topicClusterer.getTrendingTopics(mentions, parseInt(limit));

    res.json({
      success: true,
      data: trending
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET spike detection
router.get('/spikes/:brand', async (req, res) => {
  try {
    const { brand } = req.params;
    const { windowMinutes = 5 } = req.query;

    const spikeData = await aiService.detectSpikes(brand, parseInt(windowMinutes));

    res.json({
      success: true,
      data: spikeData
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET AI insights
router.get('/insights/:brand', async (req, res) => {
  try {
    const { brand } = req.params;
    
    const insights = await aiService.generateInsights(brand);

    res.json({
      success: true,
      data: insights
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET overall statistics
router.get('/stats/:brand', async (req, res) => {
  try {
    const { brand } = req.params;
    const { timeRange = 24 } = req.query;

    const hoursAgo = new Date(Date.now() - parseInt(timeRange) * 60 * 60 * 1000);

    const [
      totalMentions,
      sentimentCounts,
      sourceCounts,
      avgEngagement
    ] = await Promise.all([
      Mention.countDocuments({ brand, timestamp: { $gte: hoursAgo } }),
      
      Mention.aggregate([
        { $match: { brand, timestamp: { $gte: hoursAgo } } },
        { $group: { _id: '$sentiment', count: { $sum: 1 } } }
      ]),
      
      Mention.aggregate([
        { $match: { brand, timestamp: { $gte: hoursAgo } } },
        { $group: { _id: '$source', count: { $sum: 1 } } }
      ]),
      
      Mention.aggregate([
        { $match: { brand, timestamp: { $gte: hoursAgo } } },
        { $group: { 
          _id: null, 
          avgEngagement: { $avg: '$engagement' },
          totalReach: { $sum: '$reach' }
        }}
      ])
    ]);

    const sentiment = sentimentCounts.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    const sources = sourceCounts.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        totalMentions,
        sentiment,
        sources,
        engagement: avgEngagement[0] || { avgEngagement: 0, totalReach: 0 }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;