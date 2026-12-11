import type { Pool } from "pg";
export async function checkDatabase(pool: Pool): Promise<void> {
  const result = await pool.query<{ ok: boolean }>(`
 SELECT postgis_version() IS NOT NULL
 AND to_regclass('public.organizations') IS NOT NULL
 AND to_regclass('public.pet_listings') IS NOT NULL AS ok
 `);
  if (result.rows[0]?.ok !== true) throw new Error("DATABASE_NOT_READY");
  await pool.query("SELECT id FROM public.pet_listings LIMIT 0");
}
