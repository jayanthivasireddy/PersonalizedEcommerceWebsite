// controllers/outfitRecommenderController.js
const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

class OutfitRecommender {
  constructor(metadata) {
    this.metadata = metadata;
  }

  recommendOutfits(season) {
    const outfits = [];
    const usedProductIds = new Set();

    const suitableProducts = this.metadata.filter(product => product.season === season);

    for (let i = 0; i < 4; i++) {
      const outfit = {
        top: null,
        bottom: null,
        outerwear: null,
        accessory: null,
        footwear: null,
      };

      suitableProducts.forEach(product => {
        if (usedProductIds.has(product.id)) return;

        const articleType = product.articleType.toLowerCase();

        if ((articleType.includes("shirt") || articleType.includes("t-shirt")) && !outfit.top) {
          outfit.top = {
            id: product.id,
            name: product.productDisplayName,
            image: `/images/products/${product.id}.jpg`,
            price: product.price || 0 // Add if available in CSV
          };
          usedProductIds.add(product.id);
        }
        // ... rest of your outfit building logic
      });

      outfits.push(outfit);
    }
    return outfits;
  }
}

// Initialize recommender
let recommender;
const metadata = [];
const CSV_PATH = path.join(__dirname, '../data/styles.csv');

// Read CSV and initialize
const initializeRecommender = () => {
  return new Promise((resolve, reject) => {
    fs.createReadStream(CSV_PATH)
      .pipe(csv())
      .on('data', (row) => {
        metadata.push({
          id: parseInt(row.id),
          // ... all your existing fields
          price: parseFloat(row.price) || 0 // Add if available
        });
      })
      .on('end', () => {
        recommender = new OutfitRecommender(metadata);
        console.log('Outfit recommender initialized');
        resolve();
      })
      .on('error', (error) => {
        console.error('Error initializing recommender:', error);
        reject(error);
      });
  });
};

// Controller function
const getOutfitRecommendations = async (req, res) => {
  try {
    const { season = 'Summer' } = req.query;
    
    if (!recommender) {
      await initializeRecommender();
    }

    const outfits = recommender.recommendOutfits(season);
    res.json({ success: true, outfits });
  } catch (error) {
    console.error('Error getting recommendations:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  getOutfitRecommendations,
  initializeRecommender // Export if you need to initialize at app startup
};
export OutfitRecommender;