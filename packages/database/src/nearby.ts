import type { Pool } from "pg";
export interface NearbySearch {
  latitude: number;
  longitude: number;
  radiusMeters: number;
  limit?: number;
}
export interface NearbyListing {
  id: string;
  name: string;
  species: string;
  listing_type: string;
  public_zone: string;
  is_demo: boolean;
  distance_meters: number;
}
export const NEARBY_SQL = `
 SELECT id,name,species,listing_type,public_zone,is_demo,
 ST_Distance(public_location,ST_SetSRID(ST_MakePoint($1,$2),4326)::geography) AS distance_meters
 FROM public.pet_listings
 WHERE status='active'
 AND ST_DWithin(public_location,ST_SetSRID(ST_MakePoint($1,$2),4326)::geography,$3)
 ORDER BY distance_meters,id LIMIT $4
`;
export async function findNearbyListings(
  pool: Pool,
  search: NearbySearch,
): Promise<NearbyListing[]> {
  const { latitude, longitude, radiusMeters, limit = 20 } = search;
  if (
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180 ||
    !Number.isFinite(radiusMeters) ||
    radiusMeters <= 0 ||
    radiusMeters > 50000 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  )
    throw new RangeError("NEARBY_SEARCH_INVALID");
  const result = await pool.query<NearbyListing>(NEARBY_SQL, [
    longitude,
    latitude,
    radiusMeters,
    limit,
  ]);
  return result.rows;
}
