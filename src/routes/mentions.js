const express = require('express');
const router = express.Router();
const Mention = require('../models/Mention');
const aiService = require('../services/aiService');

// GET all mentions with filters
router.get('/', async (req, res) => {
  try {
    const {
      brand,
      sentiment,
      source,
      timeRange,
      limit = 50,
      skip = 0
    } = req.query;

    const query = {};
    
    if (brand) query.brand = brand;
    if (sentiment) query.sentiment = sentiment;
    if (source) query.source = source;
    
    if (timeRange) {
      const hours = parseInt(timeRange);
      const timeAgo = new Date(Date.now() - hours * 60 * 60 * 1000);
      query.timestamp = { $gte: timeAgo };
    }

    const mentions = await Mention.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Mention.countDocuments(query);

    res.json({
      success: true,
      data: mentions,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        hasMore: total > (parseInt(skip) + parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create new mention (with AI processing)
router.post('/', async (req, res) => {
  try {
    const mentionData = req.body;
    
    // Process with AI
    const processedData = await aiService.processMention(mentionData);
    
    const mention = new Mention(processedData);
    await mention.save();

    res.status(201).json({
      success: true,
      data: mention
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// POST batch create mentions
router.post('/batch', async (req, res) => {
  try {
    const mentions = req.body.mentions;
    
    if (!Array.isArray(mentions)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Mentions must be an array' 
      });
    }

    // Process with AI
    const processedMentions = await aiService.batchProcessMentions(mentions);
    
    const savedMentions = await Mention.insertMany(processedMentions);

    res.status(201).json({
      success: true,
      data: savedMentions,
      count: savedMentions.length
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// GET mention by ID
router.get('/:id', async (req, res) => {
  try {
    const mention = await Mention.findById(req.params.id);
    
    if (!mention) {
      return res.status(404).json({ 
        success: false, 
        error: 'Mention not found' 
      });
    }

    res.json({ success: true, data: mention });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE mention
router.delete('/:id', async (req, res) => {
  try {
    const mention = await Mention.findByIdAndDelete(req.params.id);
    
    if (!mention) {
      return res.status(404).json({ 
        success: false, 
        error: 'Mention not found' 
      });
    }

    res.json({ 
      success: true, 
      message: 'Mention deleted successfully' 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;