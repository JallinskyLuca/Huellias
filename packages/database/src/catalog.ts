import type { Pool } from "pg";
export interface CatalogFilter {
  species?: "dog" | "cat" | "other";
  category?: "adoptions" | "transit" | "alerts";
  page?: number;
  limit?: number;
  latitude?: number;
  longitude?: number;
  radiusMeters?: number;
}
export interface CatalogRecord {
  id: string;
  name: string;
  species: "dog" | "cat" | "other";
  ageMonths: number;
  size: "small" | "medium" | "large";
  sex: string;
  type: "adoption" | "transit" | "lost" | "found";
  description: string;
  zone: string;
  photoKey: string | null;
  isDemo: boolean;
  organizationName: string;
  updatedAt: Date;
  distanceMeters: number | null;
}
const fields = `p.id,p.name,p.species,p.age_months AS "ageMonths",p.size,p.sex,
p.listing_type AS type,p.description,p.public_zone AS zone,p.photo_key AS "photoKey",
(p.is_demo OR o.is_demo) AS "isDemo",o.name AS "organizationName",p.updated_at AS "updatedAt"`;
const join =
  "FROM public.pet_listings p JOIN public.organizations o ON o.id=p.organization_id";
export async function listCatalog(pool: Pool, filter: CatalogFilter = {}) {
  const {
    page = 1,
    limit = 12,
    category = "adoptions",
    species,
    latitude,
    longitude,
    radiusMeters = 5000,
  } = filter;
  if (
    !Number.isInteger(page) ||
    page < 1 ||
    page > 10000 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 50 ||
    !["adoptions", "transit", "alerts"].includes(category) ||
    (species !== undefined && !["dog", "cat", "other"].includes(species))
  )
    throw new RangeError("CATALOG_FILTER_INVALID");
  const geo =
    latitude !== undefined ||
    longitude !== undefined ||
    filter.radiusMeters !== undefined;
  if (
    geo &&
    (!Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      Math.abs(latitude!) > 90 ||
      Math.abs(longitude!) > 180 ||
      !Number.isFinite(radiusMeters) ||
      radiusMeters <= 0 ||
      radiusMeters > 50000)
  )
    throw new RangeError("CATALOG_LOCATION_INVALID");
  const params: unknown[] = [
    category === "adoptions"
      ? ["adoption", "transit"]
      : category === "alerts"
        ? ["lost", "found"]
        : ["transit"],
  ];
  let where = "WHERE p.status='active' AND p.listing_type=ANY($1::text[])";
  if (species !== undefined) {
    params.push(species);
    where += " AND p.species=$" + params.length;
  }
  let distance = "NULL::double precision";
  if (geo) {
    params.push(longitude, latitude, radiusMeters);
    const n = params.length;
    const point = `ST_SetSRID(ST_MakePoint($${n - 2},$${n - 1}),4326)::geography`;
    where += ` AND ST_DWithin(p.public_location,${point},$${n})`;
    distance = `ST_Distance(p.public_location,${point})`;
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
    const count = await client.query<{ total: number }>(
      `SELECT count(*)::int AS total ${join} ${where}`,
      params,
    );
    const result = await client.query<CatalogRecord>(
      `SELECT ${fields},${distance} AS "distanceMeters" ${join} ${where}
  ORDER BY ${geo ? '"distanceMeters",' : ""}p.created_at DESC,p.id LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, (page - 1) * limit],
    );
    await client.query("COMMIT");
    return { items: result.rows, total: count.rows[0].total, page, limit };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
export async function getCatalogListing(
  pool: Pool,
  id: string,
): Promise<CatalogRecord | null> {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  )
    throw new RangeError("CATALOG_ID_INVALID");
  const result = await pool.query<CatalogRecord>(
    `SELECT ${fields},NULL::double precision AS "distanceMeters"
 ${join} WHERE p.id=$1::uuid AND p.status='active'`,
    [id],
  );
  return result.rows[0] ?? null;
}
