import { FoodListing, User } from '../types';

export interface FreshnessResult {
  score: number; // 0 - 100%
  label: 'Fresh & Safe' | 'Consume Soon' | 'Urgent Pickup Required' | 'Expired';
  color: string;
  badgeBg: string;
  remainingHours: number;
  aiAdvice: string;
}

export const aiEngine = {
  /**
   * Predicts food freshness score (%) based on dish type, hours since preparation, & refrigeration
   */
  predictFreshness: (dishName: string, cookedHoursAgo: number = 2, isRefrigerated: boolean = false): FreshnessResult => {
    const dish = dishName.toLowerCase();
    let maxSafeHours = 8; // Default base

    if (dish.includes('kheer') || dish.includes('custard') || dish.includes('milk') || dish.includes('sweet') || dish.includes('cream')) {
      maxSafeHours = 5; // Dairy-based
    } else if (dish.includes('biryani') || dish.includes('pulao') || dish.includes('rice') || dish.includes('naan')) {
      maxSafeHours = 7; // Carbs
    } else if (dish.includes('salad') || dish.includes('raita')) {
      maxSafeHours = 4; // Fresh produce / yogurt
    } else if (dish.includes('karahi') || dish.includes('qorma') || dish.includes('bbq') || dish.includes('chicken') || dish.includes('mutton')) {
      maxSafeHours = 9; // Cooked meats & gravies
    }

    if (isRefrigerated) {
      maxSafeHours += 12;
    }

    const elapsed = Math.max(0, cookedHoursAgo);
    const remaining = Math.max(0, maxSafeHours - elapsed);
    const score = Math.max(0, Math.min(100, Math.round((remaining / maxSafeHours) * 100)));

    let label: FreshnessResult['label'] = 'Fresh & Safe';
    let color = '#059669'; // Emerald
    let badgeBg = '#d1fae5';
    let aiAdvice = 'Optimal quality for immediate community serving.';

    if (score <= 0) {
      label = 'Expired';
      color = '#dc2626'; // Red
      badgeBg = '#fee2e2';
      aiAdvice = 'Food has passed safe consumption window. Do not distribute.';
    } else if (score < 40) {
      label = 'Urgent Pickup Required';
      color = '#ea580c'; // Orange
      badgeBg = '#ffedd5';
      aiAdvice = 'Dispatch volunteer immediately. Consume within 1-2 hours.';
    } else if (score < 70) {
      label = 'Consume Soon';
      color = '#d97706'; // Amber
      badgeBg = '#fef3c7';
      aiAdvice = 'Good condition. Priority distribution recommended.';
    }

    return {
      score,
      label,
      color,
      badgeBg,
      remainingHours: Math.round(remaining * 10) / 10,
      aiAdvice
    };
  },

  /**
   * Calculates Karma Points & Badges for donors & NGOs
   */
  calculateKarmaPoints: (quantityStr: string): number => {
    const numbers = quantityStr.match(/\d+/g);
    let qty = 10;
    if (numbers && numbers.length > 0) {
      qty = parseInt(numbers[0], 10);
    }
    // 5 points per estimated serving
    return Math.max(20, qty * 5);
  },

  getUserBadge: (points: number = 0) => {
    if (points >= 1000) return { title: 'Platinum Rescue Legend', icon: '🏆', color: '#7c3aed' };
    if (points >= 500) return { title: 'Gold Food Guardian', icon: '🥇', color: '#eab308' };
    if (points >= 200) return { title: 'Silver Shield', icon: '🥈', color: '#64748b' };
    return { title: 'Bronze Hero', icon: '🥉', color: '#b45309' };
  },

  /**
   * Calculates distance between 2 sets of GPS coordinates in Kilometers
   */
  getDistanceKm: (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Radius of the earth in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 10) / 10; // Distance in km rounded to 1 decimal
  }
};
