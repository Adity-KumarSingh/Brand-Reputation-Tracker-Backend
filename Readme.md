# Brand Reputation Tracker - Backend

Backend API with AI-powered sentiment analysis and topic clustering.

## 🚀 Features
- Advanced AI Sentiment Analysis
- Topic Clustering & Classification
- Real-time Spike Detection
- MongoDB Database
- RESTful API

## 📦 Installation
```bash
npm install
```

## 🔧 Setup

1. Create `.env` file with your MongoDB URI
2. Install MongoDB or use MongoDB Atlas
3. Run the server

## 🚀 Start Server
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 📡 API Endpoints

### Mentions
- `GET /api/mentions` - Get all mentions
- `POST /api/mentions` - Create mention (AI processed)
- `POST /api/mentions/batch` - Batch create mentions

### Analytics
- `GET /api/analytics/sentiment/:brand` - Sentiment trends
- `GET /api/analytics/insights/:brand` - AI insights
- `GET /api/analytics/spikes/:brand` - Spike detection
- `GET /api/analytics/stats/:brand` - Overall statistics

### Brands
- `GET /api/brands` - Get all brands
- `POST /api/brands` - Create brand

### Alerts
- `GET /api/alerts` - Get all alerts
- `POST /api/alerts` - Create alert

## 🧪 Test
```bash
# Health check
curl http://localhost:5000/api/health

# Create brand
curl -X POST http://localhost:5000/api/brands \
  -H "Content-Type: application/json" \
  -d '{"name":"TechCorp","displayName":"TechCorp Inc."}'

# Create mention with AI
curl -X POST http://localhost:5000/api/mentions \
  -H "Content-Type: application/json" \
  -d '{"brand":"TechCorp","message":"Love this product!","source":"Twitter","author":"@user123"}'
```

## 📚 Technologies
- Node.js
- Express.js
- MongoDB with Mongoose
- Natural NLP
- Sentiment Analysis AI
- K-means Clustering