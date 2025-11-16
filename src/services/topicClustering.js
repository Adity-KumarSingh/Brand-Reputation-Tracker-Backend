const natural = require('natural');
const compromise = require('compromise');
const { removeStopwords } = require('stopword');
const kmeans = require('ml-kmeans');

const TfIdf = natural.TfIdf;
const tokenizer = new natural.WordTokenizer();

class TopicClusterer {
  constructor() {
    this.predefinedTopics = {
      'product': ['product', 'feature', 'design', 'quality', 'version', 'update', 'launch', 'release'],
      'customer_service': ['support', 'service', 'help', 'customer', 'response', 'team', 'staff'],
      'pricing': ['price', 'cost', 'expensive', 'cheap', 'value', 'money', 'subscription', 'plan'],
      'performance': ['fast', 'slow', 'speed', 'performance', 'lag', 'smooth', 'responsive'],
      'bugs': ['bug', 'issue', 'problem', 'error', 'crash', 'broken', 'fix', 'glitch'],
      'competition': ['competitor', 'alternative', 'compare', 'better', 'worse', 'vs'],
      'innovation': ['innovative', 'new', 'fresh', 'unique', 'revolutionary', 'cutting-edge'],
      'marketing': ['ad', 'campaign', 'promotion', 'discount', 'offer', 'deal']
    };
  }

  // Extract keywords from text
  extractKeywords(text, limit = 5) {
    const doc = compromise(text);
    
    // Extract nouns and adjectives
    const nouns = doc.nouns().out('array');
    const adjectives = doc.adjectives().out('array');
    
    // Tokenize and remove stopwords
    const tokens = tokenizer.tokenize(text.toLowerCase());
    const filtered = removeStopwords(tokens);
    
    // Combine and get unique keywords
    const allKeywords = [...new Set([...nouns, ...adjectives, ...filtered])];
    
    // Calculate frequency
    const frequency = {};
    allKeywords.forEach(word => {
      frequency[word] = (frequency[word] || 0) + 1;
    });
    
    // Sort by frequency and return top keywords
    return Object.entries(frequency)
      .sort(([, a], [, b]) => b - a)
      .slice(0, limit)
      .map(([word]) => word);
  }

  // Classify topic based on predefined categories
  classifyTopic(text, keywords) {
    const textLower = text.toLowerCase();
    const keywordsLower = keywords.map(k => k.toLowerCase());
    
    const scores = {};
    
    for (const [topic, topicKeywords] of Object.entries(this.predefinedTopics)) {
      let score = 0;
      
      topicKeywords.forEach(keyword => {
        if (textLower.includes(keyword)) score += 2;
        if (keywordsLower.includes(keyword)) score += 1;
      });
      
      scores[topic] = score;
    }
    
    // Find topic with highest score
    const maxScore = Math.max(...Object.values(scores));
    
    if (maxScore === 0) {
      return 'General';
    }
    
    const bestTopic = Object.entries(scores)
      .find(([, score]) => score === maxScore)[0];
    
    return this.formatTopicName(bestTopic);
  }

  formatTopicName(topic) {
    const nameMap = {
      'product': 'Product Launch',
      'customer_service': 'Customer Service',
      'pricing': 'Pricing',
      'performance': 'Performance',
      'bugs': 'Technical Issues',
      'competition': 'Competition',
      'innovation': 'Innovation',
      'marketing': 'Marketing'
    };
    
    return nameMap[topic] || 'General';
  }

  // Get trending topics from mentions
  getTrendingTopics(mentions, limit = 5) {
    const topicCounts = {};
    
    mentions.forEach(mention => {
      const topic = mention.topic || 'General';
      topicCounts[topic] = (topicCounts[topic] || 0) + 1;
    });
    
    return Object.entries(topicCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, limit)
      .map(([topic, count]) => ({ topic, count }));
  }
}

module.exports = new TopicClusterer();