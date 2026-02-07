/**
 * Reverse geocoding utility using OpenStreetMap Nominatim API
 * Docs: https://nominatim.org/release-docs/develop/api/Reverse/
 */
import toastService from './toastService';

export const reverseGeocode = async (lat, lon) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'WorkLeisure_Web_App/1.0', // Required by Nominatim policy
        },
      }
    );

    if (!response.ok) {
      throw new Error('Geocoding service unavailable');
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error);
    }

    const address = data.address || {};
    
    // Map OSM address fields to our application fields
    return {
      street: address.road || address.pedestrian || address.suburb || '',
      city: address.city || address.town || address.village || address.city_district || '',
      state: address.state || '',
      pincode: address.postcode || '',
      country: address.country || 'India',
      fullAddress: data.display_name,
    };
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    toastService.error('Could not fetch address details. Please fill manually.');
    throw error;
  }
};
