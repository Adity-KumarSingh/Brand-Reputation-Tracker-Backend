const sentimentAnalyzer = require('./sentimentAnalysis');
const topicClusterer = require('./topicClustering');
const Mention = require('../models/Mention');

class AIService {
  // Process a single mention with AI
  async processMention(mentionData) {
    try {
      // Sentiment analysis
      const sentimentResult = sentimentAnalyzer.analyze(mentionData.message);
      
      // Extract keywords
      const keywords = topicClusterer.extractKeywords(mentionData.message);
      
      // Classify topic
      const topic = topicClusterer.classifyTopic(mentionData.message, keywords);
      
      return {
        ...mentionData,
        sentiment: sentimentResult.category,
        sentimentScore: sentimentResult.score,
        topic: topic,
        keywords: keywords,
        aiProcessed: true,
        aiMetadata: {
          confidence: sentimentResult.confidence,
          positiveWords: sentimentResult.positiveWords,
          negativeWords: sentimentResult.negativeWords
        }
      };
    } catch (error) {
      console.error('AI Processing Error:', error);
      return mentionData;
    }
  }

  // Batch process multiple mentions
  async batchProcessMentions(mentions) {
    const processed = await Promise.all(
      mentions.map(mention => this.processMention(mention))
    );
    
    return processed;
  }

  // Analyze sentiment trends over time
  async analyzeSentimentTrends(brand, timeRange = 24) {
    const hoursAgo = new Date(Date.now() - timeRange * 60 * 60 * 1000);
    
    const mentions = await Mention.find({
      brand: brand,
      timestamp: { $gte: hoursAgo }
    }).sort({ timestamp: 1 });

    const hourlyData = {};
    
    mentions.forEach(mention => {
      const hour = new Date(mention.timestamp).getHours();
      if (!hourlyData[hour]) {
        hourlyData[hour] = {
          positive: 0,
          negative: 0,
          neutral: 0,
          avgScore: []
        };
      }
      
      hourlyData[hour][mention.sentiment]++;
      hourlyData[hour].avgScore.push(mention.sentimentScore);
    });

    return Object.entries(hourlyData).map(([hour, data]) => ({
      hour: parseInt(hour),
      ...data,
      averageScore: data.avgScore.reduce((a, b) => a + b, 0) / data.avgScore.length
    }));
  }

  // Detect conversation spikes
  async detectSpikes(brand, windowMinutes = 5) {
    const recentTime = new Date(Date.now() - windowMinutes * 60 * 1000);
    
    const recentMentions = await Mention.countDocuments({
      brand: brand,
      timestamp: { $gte: recentTime }
    });

    const previousTime = new Date(Date.now() - windowMinutes * 2 * 60 * 1000);
    const previousMentions = await Mention.countDocuments({
      brand: brand,
      timestamp: { $gte: previousTime, $lt: recentTime }
    });

    const increasePercent = previousMentions > 0 
      ? ((recentMentions - previousMentions) / previousMentions) * 100 
      : 0;

    return {
      isSpike: increasePercent > 50 && recentMentions > 5,
      currentCount: recentMentions,
      previousCount: previousMentions,
      increasePercent: increasePercent
    };
  }

  // Generate AI insights
  async generateInsights(brand) {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const mentions = await Mention.find({
      brand: brand,
      timestamp: { $gte: oneDayAgo }
    });

    if (mentions.length === 0) {
      return {
        summary: 'No recent mentions found',
        insights: []
      };
    }

    // Calculate metrics
    const sentimentCounts = {
      positive: mentions.filter(m => m.sentiment === 'positive').length,
      negative: mentions.filter(m => m.sentiment === 'negative').length,
      neutral: mentions.filter(m => m.sentiment === 'neutral').length
    };

    const avgSentiment = mentions.reduce((sum, m) => sum + m.sentimentScore, 0) / mentions.length;
    
    const topTopics = topicClusterer.getTrendingTopics(mentions, 3);
    
    const insights = [];
    
    // Sentiment insight
    if (sentimentCounts.negative > sentimentCounts.positive) {
      insights.push({
        type: 'warning',
        message: `Negative sentiment dominates with ${sentimentCounts.negative} negative mentions vs ${sentimentCounts.positive} positive`
      });
    } else {
      insights.push({
        type: 'positive',
        message: `Positive brand perception with ${sentimentCounts.positive} positive mentions`
      });
    }

    // Topic insights
    if (topTopics.length > 0) {
      insights.push({
        type: 'info',
        message: `Top discussed topic: ${topTopics[0].topic} (${topTopics[0].count} mentions)`
      });
    }

    return {
      summary: `Analyzed ${mentions.length} mentions in the last 24 hours`,
      averageSentiment: avgSentiment.toFixed(2),
      sentimentDistribution: sentimentCounts,
      topTopics: topTopics,
      insights: insights
    };
  }
}

module.exports = new AIService();