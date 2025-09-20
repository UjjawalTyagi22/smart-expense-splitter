// src/utils/categorization.js

// Category keyword mappings for smart categorization
const CATEGORY_KEYWORDS = {
  'Food & Dining': [
    'restaurant', 'dinner', 'lunch', 'breakfast', 'cafe', 'coffee', 
    'pizza', 'burger', 'food', 'meal', 'snack', 'kitchen', 'grocery',
    'supermarket', 'market', 'eating', 'dining', 'takeaway', 'delivery',
    'swiggy', 'zomato', 'dominos', 'mcdonalds', 'kfc'
  ],
  'Travel': [
    'flight', 'taxi', 'uber', 'ola', 'train', 'bus', 'hotel', 'booking',
    'trip', 'travel', 'petrol', 'fuel', 'gas', 'parking', 'toll',
    'airline', 'airport', 'vacation', 'holiday', 'airbnb'
  ],
  'Shopping': [
    'mall', 'clothes', 'shirt', 'shoes', 'shopping', 'store', 'amazon',
    'flipkart', 'online', 'purchase', 'buy', 'clothing', 'fashion',
    'electronics', 'mobile', 'laptop', 'gadget', 'myntra'
  ],
  'Utilities': [
    'electricity', 'water', 'internet', 'wifi', 'phone', 'mobile',
    'recharge', 'bill', 'utility', 'broadband', 'gas', 'cylinder',
    'airtel', 'jio', 'bsnl'
  ],
  'Healthcare': [
    'doctor', 'hospital', 'medicine', 'medical', 'pharmacy', 'clinic',
    'health', 'treatment', 'checkup', 'dental', 'lab', 'test', 'apollo'
  ],
  'Entertainment': [
    'movie', 'cinema', 'concert', 'game', 'gaming', 'netflix',
    'spotify', 'entertainment', 'fun', 'party', 'club', 'bar', 'pvr'
  ],
  'Transport': [
    'metro', 'bus', 'auto', 'rickshaw', 'commute', 'transport',
    'monthly pass', 'ticket', 'fare', 'rapido'
  ]
};

// Smart categorization function
export const autoCategorizeExpense = (title = '', description = '') => {
  // Combine title and description for analysis
  const text = `${title} ${description}`.toLowerCase().trim();
  
  if (!text) return '';
  
  // Find the first matching category
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const keyword of keywords) {
      if (text.includes(keyword.toLowerCase())) {
        return category;
      }
    }
  }
  
  return 'Other'; // Default fallback
};
