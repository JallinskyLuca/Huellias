import {
  Inject,
  Injectable,
  ServiceUnavailableException,
  type OnApplicationShutdown,
} from "@nestjs/common";
import {
  getCatalogListing,
  listCatalog,
  type CatalogRecord,
} from "@huellia/database";
import type { Pool } from "pg";
import { CatalogItem, CatalogQuery } from "./catalog.dto.js";
export const CATALOG_POOL = Symbol("CATALOG_POOL");
function publicItem(record: CatalogRecord): CatalogItem {
  const { photoKey, ...rest } = record;
  return {
    ...rest,
    updatedAt: new Date(record.updatedAt).toISOString(),
    photoUrl:
      photoKey && /^images\/[a-zA-Z0-9_-]+\.webp$/.test(photoKey)
        ? "/" + photoKey
        : "/huellia-192.png",
  };
}
@Injectable()
export class CatalogService implements OnApplicationShutdown {
  constructor(@Inject(CATALOG_POOL) private readonly pool: Pool | null) {}
  private async available<T>(query: (pool: Pool) => Promise<T>): Promise<T> {
    if (!this.pool) throw new ServiceUnavailableException();
    try {
      return await query(this.pool);
    } catch {
      throw new ServiceUnavailableException();
    }
  }
  async list(filter: CatalogQuery) {
    return this.available(async (pool) => {
      const page = await listCatalog(pool, filter);
      return { ...page, items: page.items.map(publicItem) };
    });
  }
  async get(id: string) {
    return this.available(async (pool) => {
      const row = await getCatalogListing(pool, id);
      return row ? publicItem(row) : null;
    });
  }
  async onApplicationShutdown(): Promise<void> {
    await this.pool?.end();
  }
}
