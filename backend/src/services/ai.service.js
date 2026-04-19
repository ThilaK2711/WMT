const categorizeComplaint = async (description = '') => {
  const text = String(description).toLowerCase();

  if (text.includes('road') || text.includes('pothole')) {
    return { category: 'infrastructure', confidence: 0.82 };
  }

  if (text.includes('water') || text.includes('drain')) {
    return { category: 'water_and_sanitation', confidence: 0.8 };
  }

  if (text.includes('electricity') || text.includes('power')) {
    return { category: 'electricity', confidence: 0.78 };
  }

  return { category: 'general', confidence: 0.55 };
};

module.exports = {
  categorizeComplaint,
};
