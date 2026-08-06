export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
) {
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function approximatePublicCoordinates(
  id: string,
  latitude: number,
  longitude: number,
) {
  let hash = 0;
  for (const character of id) hash = (hash * 31 + character.charCodeAt(0)) | 0;
  const angle = ((Math.abs(hash) % 360) * Math.PI) / 180;
  const distance = 0.0025 + (Math.abs(hash >> 8) % 250) / 100000;
  return {
    latitude: Number((latitude + Math.sin(angle) * distance).toFixed(6)),
    longitude: Number((longitude + Math.cos(angle) * distance).toFixed(6)),
  };
}
