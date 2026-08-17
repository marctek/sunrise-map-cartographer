export const amenities = [
  { id: 'clubhouse', name: 'Clubhouse', type: 'clubhouse', lng: -111.5825, lat: 33.3235 },
  { id: 'pool', name: 'Indoor Pool', type: 'pool', lng: -111.5823, lat: 33.3233 },
  { id: 'pickleball', name: 'Pickleball', type: 'sports', lng: -111.5821, lat: 33.3236 },
  { id: 'spa', name: 'Spa', type: 'wellness', lng: -111.5822, lat: 33.3232 },
  { id: 'fitness', name: 'Fitness Center', type: 'fitness', lng: -111.5824, lat: 33.3234 },
  { id: 'library', name: 'Library', type: 'library', lng: -111.5826, lat: 33.3237 },
  { id: 'post-office', name: 'Post Office', type: 'services', lng: -111.5828, lat: 33.3238 },
  { id: 'billiards', name: 'Billiards', type: 'games', lng: -111.5820, lat: 33.3235 },
  { id: 'tennis', name: 'Tennis Courts', type: 'sports', lng: -111.5819, lat: 33.3233 },
  { id: 'shuffleboard', name: 'Shuffleboard', type: 'games', lng: -111.5818, lat: 33.3234 },
]

export function haversineDistance(lng1, lat1, lng2, lat2) {
  const R = 3958.8 // miles
  const toRad = deg => deg * Math.PI / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng/2)**2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

export function getNearestAmenities(lng, lat, limit = 4) {
  return amenities
    .map(a => ({
      ...a,
      distance: haversineDistance(lng, lat, a.lng, a.lat)
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit)
}
