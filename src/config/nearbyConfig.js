/**
 * Nearby Filter Configuration (Frontend)
 * Mirror of backend config for consistency
 */
export const NEARBY_CONFIG = {
  // Default search radius in kilometers
  DEFAULT_RADIUS_KM: 5,

  // Maximum allowed search radius in kilometers
  MAX_RADIUS_KM: 50,

  // Predefined distance options for UI dropdown (if needed in future)
  DISTANCE_OPTIONS: [
    { label: '1 km', value: 1 },
    { label: '2 km', value: 2 },
    { label: '5 km', value: 5 },
    { label: '10 km', value: 10 },
    { label: '25 km', value: 25 },
    { label: '50 km', value: 50 },
  ],
};

export default NEARBY_CONFIG;
