const Sentiment = require('sentiment');
const natural = require('natural');

const sentiment = new Sentiment();
const tokenizer = new natural.WordTokenizer();

// Advanced sentiment analysis with context awareness
class SentimentAnalyzer {
  constructor() {
    this.sentiment = new Sentiment();
    
    // Custom sentiment words for brand monitoring
    this.customWords = {
      'love': 5,
      'hate': -5,
      'amazing': 4,
      'terrible': -4,
      'excellent': 4,
      'poor': -3,
      'recommend': 3,
      'avoid': -3,
      'impressed': 3,
      'disappointed': -3,
      'frustrating': -3,
      'innovative': 3,
      'outdated': -2,
      'buggy': -3,
      'smooth': 2,
      'reliable': 3,
      'unreliable': -3
    };
  }

  analyze(text) {
    // Basic sentiment analysis
    const result = this.sentiment.analyze(text, {
      extras: this.customWords
    });

    // Normalize score to -1 to 1 range
    const normalizedScore = Math.max(-1, Math.min(1, result.score / 10));

    // Determine sentiment category
    let sentimentCategory;
    if (normalizedScore > 0.2) {
      sentimentCategory = 'positive';
    } else if (normalizedScore < -0.2) {
      sentimentCategory = 'negative';
    } else {
      sentimentCategory = 'neutral';
    }

    // Extract key sentiment words
    const tokens = tokenizer.tokenize(text.toLowerCase());
    const sentimentWords = tokens.filter(token => 
      this.customWords[token] !== undefined
    );

    return {
      score: normalizedScore,
      category: sentimentCategory,
      comparative: result.comparative,
      positiveWords: result.positive,
      negativeWords: result.negative,
      sentimentWords: sentimentWords,
      confidence: this.calculateConfidence(result)
    };
  }

  calculateConfidence(result) {
    // Calculate confidence based on number of sentiment words found
    const totalSentimentWords = result.positive.length + result.negative.length;
    const wordCount = result.tokens.length;
    
    if (wordCount === 0) return 0;
    
    const ratio = totalSentimentWords / wordCount;
    return Math.min(1, ratio * 2); // Normalize to 0-1
  }

  // Batch analyze multiple texts
  batchAnalyze(texts) {
    return texts.map(text => this.analyze(text));
  }
}

module.exports = new SentimentAnalyzer();