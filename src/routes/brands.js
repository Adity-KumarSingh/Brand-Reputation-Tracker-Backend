const express = require('express');
const router = express.Router();
const Brand = require('../models/Brand');

// GET all brands
router.get('/', async (req, res) => {
  try {
    const brands = await Brand.find({ isActive: true });
    res.json({ success: true, data: brands });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create new brand
router.post('/', async (req, res) => {
  try {
    const brand = new Brand(req.body);
    await brand.save();
    res.status(201).json({ success: true, data: brand });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// GET brand by name
router.get('/:name', async (req, res) => {
  try {
    const brand = await Brand.findOne({ name: req.params.name });
    
    if (!brand) {
      return res.status(404).json({ 
        success: false, 
        error: 'Brand not found' 
      });
    }

    res.json({ success: true, data: brand });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT update brand
router.put('/:name', async (req, res) => {
  try {
    const brand = await Brand.findOneAndUpdate(
      { name: req.params.name },
      req.body,
      { new: true, runValidators: true }
    );

    if (!brand) {
      return res.status(404).json({ 
        success: false, 
        error: 'Brand not found' 
      });
    }

    res.json({ success: true, data: brand });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// DELETE brand
router.delete('/:name', async (req, res) => {
  try {
    const brand = await Brand.findOneAndUpdate(
      { name: req.params.name },
      { isActive: false },
      { new: true }
    );

    if (!brand) {
      return res.status(404).json({ 
        success: false, 
        error: 'Brand not found' 
      });
    }

    res.json({ 
      success: true, 
      message: 'Brand deactivated successfully' 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;