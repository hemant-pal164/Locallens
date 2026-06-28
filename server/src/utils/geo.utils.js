/**
 * Calculate distance in km between two lat/lng points using Haversine formula.
 * @param {number} lat1
 * @param {number} lon1
 * @param {number} lat2
 * @param {number} lon2
 * @returns {number} distance in km
 */
const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (deg) => (deg * Math.PI) / 180;

/**
 * Check if a listing is currently open based on openingHours JSON.
 * openingHours format: { mon: "09:00-21:00", tue: "09:00-21:00", ... }
 * @param {object|null} openingHours
 * @returns {boolean}
 */
const isOpenNow = (openingHours) => {
  if (!openingHours) return null; // unknown

  const days = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const now = new Date();
  const dayKey = days[now.getDay()];
  const todayHours = openingHours[dayKey];

  if (!todayHours || todayHours === 'closed') return false;

  const [openStr, closeStr] = todayHours.split('-');
  const [openH, openM] = openStr.split(':').map(Number);
  const [closeH, closeM] = closeStr.split(':').map(Number);

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const openMinutes = openH * 60 + openM;
  const closeMinutes = closeH * 60 + closeM;

  return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
};

module.exports = { haversineDistance, isOpenNow };
