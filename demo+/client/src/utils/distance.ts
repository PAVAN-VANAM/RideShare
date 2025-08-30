/**
 * Calculate the distance between two points on Earth using the Haversine formula
 * @param lat1 Latitude of first point
 * @param lon1 Longitude of first point
 * @param lat2 Latitude of second point
 * @param lon2 Longitude of second point
 * @returns Distance in kilometers
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // Distance in kilometers
  
  return distance;
}

/**
 * Convert degrees to radians
 * @param deg Degrees
 * @returns Radians
 */
function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * Filter users within a specified radius
 * @param userLocation Current user's location
 * @param allUsers Array of all users with their locations
 * @param radiusKm Radius in kilometers
 * @returns Array of users within the specified radius
 */
export function getUsersWithinRadius(
  userLocation: { lat: number; lng: number },
  allUsers: Array<{
    id: string;
    location: { lat: number; lng: number };
    [key: string]: any;
  }>,
  radiusKm: number = 1
): Array<{
  id: string;
  location: { lat: number; lng: number };
  distance: number;
  [key: string]: any;
}> {
  return allUsers
    .map(user => ({
      ...user,
      distance: calculateDistance(
        userLocation.lat,
        userLocation.lng,
        user.location.lat,
        user.location.lng
      )
    }))
    .filter(user => user.distance <= radiusKm)
    .sort((a, b) => a.distance - b.distance);
}

/**
 * Format distance for display
 * @param distanceKm Distance in kilometers
 * @returns Formatted distance string
 */
export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)}m`;
  }
  return `${distanceKm.toFixed(1)}km`;
}

