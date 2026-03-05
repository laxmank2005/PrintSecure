// Pricing configuration - shopkeepers can customize this later
export const PRICING_CONFIG = {
  // Base prices per page
  blackAndWhite: {
    singleSided: 2, // ₹2 per page
    doubleSided: 3, // ₹3 per page
  },
  color: {
    singleSided: 10, // ₹10 per page
    doubleSided: 15, // ₹15 per page
  },
  
  // Additional charges
  minimumCharge: 5, // Minimum ₹5 per order
  urgentPrintingMultiplier: 1.5, // 50% extra for urgent
};

/**
 * Calculate print cost based on settings
 * @param {number} pages - Number of pages in document
 * @param {object} settings - Print settings {copies, isColor, isDoubleSided}
 * @returns {number} Total cost in rupees
 */
export function calculatePrintCost(pages, settings) {
  const { copies = 1, isColor = false, isDoubleSided = false } = settings;
  
  // Get base price per page
  const pricePerPage = isColor
    ? (isDoubleSided ? PRICING_CONFIG.color.doubleSided : PRICING_CONFIG.color.singleSided)
    : (isDoubleSided ? PRICING_CONFIG.blackAndWhite.doubleSided : PRICING_CONFIG.blackAndWhite.singleSided);
  
  // Calculate total
  const totalPages = pages * copies;
  const subtotal = totalPages * pricePerPage;
  
  // Apply minimum charge
  const total = Math.max(subtotal, PRICING_CONFIG.minimumCharge);
  
  return total;
}

/**
 * Get pricing breakdown for display
 */
export function getPricingBreakdown(pages, settings) {
  const { copies = 1, isColor = false, isDoubleSided = false } = settings;
  
  const pricePerPage = isColor
    ? (isDoubleSided ? PRICING_CONFIG.color.doubleSided : PRICING_CONFIG.color.singleSided)
    : (isDoubleSided ? PRICING_CONFIG.blackAndWhite.doubleSided : PRICING_CONFIG.blackAndWhite.singleSided);
  
  const totalPages = pages * copies;
  const subtotal = totalPages * pricePerPage;
  const total = Math.max(subtotal, PRICING_CONFIG.minimumCharge);
  
  return {
    pricePerPage,
    totalPages,
    subtotal,
    minimumCharge: subtotal < PRICING_CONFIG.minimumCharge ? PRICING_CONFIG.minimumCharge : 0,
    total,
  };
}
