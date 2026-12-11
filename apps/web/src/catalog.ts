import { useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { get, set, keys, del } from "idb-keyval";
import type { Listing } from "./state";
export interface CatalogItem {
  id: string;
  name: string;
  species: "dog" | "cat" | "other";
  ageMonths: number;
  size: "small" | "medium" | "large";
  sex: string;
  type: "adoption" | "transit" | "lost" | "found";
  description: string;
  zone: string;
  organizationName: string;
  photoUrl: string;
  isDemo: boolean;
  updatedAt: string;
  distanceMeters: number | null;
}
export interface CatalogPage {
  items: CatalogItem[];
  total: number;
  page: number;
  limit: number;
}
export const legacyIds: Record<string, string> = {
  luna: "20000000-0000-4000-8000-000000000001",
  milo: "20000000-0000-4000-8000-000000000002",
  rocky: "20000000-0000-4000-8000-000000000003",
};
export const catalogId = (id: string) => legacyIds[id] ?? id;
const uiId = (id: string) =>
  Object.keys(legacyIds).find((key) => legacyIds[key] === id) ?? id;
export function asListing(item: CatalogItem): Listing {
  const years = Math.floor(item.ageMonths / 12);
  const age =
    item.ageMonths >= 12
      ? years + " " + (years === 1 ? "año" : "años")
      : item.ageMonths + " meses";
  return {
    id: uiId(item.id),
    catalogId: item.id,
    isDemo: item.isDemo,
    title: item.name + " · " + age,
    species: { dog: "Perro", cat: "Gato", other: "Otro" }[item.species],
    type: (
      {
        adoption: "adopcion",
        transit: "transito",
        lost: "perdido",
        found: "encontrado",
      } as const
    )[item.type],
    photos: [item.photoUrl],
    description: item.description,
    source: item.organizationName,
    zone: item.zone,
    size: { small: "Chico", medium: "Mediano", large: "Grande" }[item.size],
    distance:
      item.distanceMeters === null
        ? undefined
        : item.distanceMeters < 1000
          ? Math.round(item.distanceMeters) + " m"
          : (item.distanceMeters / 1000).toFixed(1) + " km",
    status: 0,
  };
}
const prefix = "huellia:public-catalog:v1:";
const ttl = 24 * 60 * 60 * 1000;
interface Snapshot<T> {
  value: T;
  savedAt: number;
  cached: boolean;
}
export class CatalogError extends Error {
  constructor(
    public status: number,
    public requestId?: string,
  ) {
    super("No se pudo consultar el catálogo.");
  }
}
function isItem(value: unknown): value is CatalogItem {
  if (!value || typeof value !== "object") return false;
  const item = value as CatalogItem;
  return (
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    Number.isInteger(item.ageMonths) &&
    ["dog", "cat", "other"].includes(item.species) &&
    ["small", "medium", "large"].includes(item.size) &&
    ["adoption", "transit", "lost", "found"].includes(item.type) &&
    ["description", "zone", "organizationName", "updatedAt", "photoUrl"].every(
      (key) =>
        typeof (item as unknown as Record<string, unknown>)[key] === "string",
    ) &&
    /^\/(?:images\/[a-zA-Z0-9_-]+\.webp|huellia-192\.png)$/.test(
      item.photoUrl,
    ) &&
    typeof item.isDemo === "boolean" &&
    (item.distanceMeters === null || typeof item.distanceMeters === "number")
  );
}
function isPage(value: unknown): value is CatalogPage {
  const page = value as CatalogPage;
  return (
    !!page &&
    Array.isArray(page.items) &&
    page.items.every(isItem) &&
    ["total", "page", "limit"].every((key) =>
      Number.isInteger((page as unknown as Record<string, unknown>)[key]),
    )
  );
}
async function storePublic<T>(path: string, value: T) {
  try {
    await set(prefix + path, { value, savedAt: Date.now(), cached: true });
    const entries = (await keys()).filter(
      (key): key is string => typeof key === "string" && key.startsWith(prefix),
    );
    if (entries.length > 30) {
      const snapshots = await Promise.all(
        entries.map(async (key) => ({
          key,
          at: (await get<{ savedAt: number }>(key))?.savedAt ?? 0,
        })),
      );
      await Promise.all(
        snapshots
          .sort((a, b) => a.at - b.at)
          .slice(0, entries.length - 30)
          .map((row) => del(row.key)),
      );
    }
  } catch {
    /* Public cache is optional. A storage failure must not hide a valid response. */
  }
}
async function readPublic<T>(
  path: string,
  valid: (value: unknown) => value is T,
): Promise<Snapshot<T> | undefined> {
  try {
    const entry = await get<Snapshot<unknown>>(prefix + path);
    if (entry && Date.now() - entry.savedAt < ttl && valid(entry.value))
      return { value: entry.value, savedAt: entry.savedAt, cached: true };
  } catch {
    /* No usable cache. */
  }
}
async function request<T>(
  path: string,
  signal: AbortSignal,
  valid: (value: unknown) => value is T,
): Promise<Snapshot<T>> {
  try {
    const timeout = AbortSignal.timeout(8000);
    const response = await fetch(
      (import.meta.env.VITE_API_BASE_URL ?? "/api/v1").replace(/\/$/, "") +
        path,
      {
        signal: AbortSignal.any([signal, timeout]),
        credentials: "omit",
        cache: "no-store",
      },
    );
    if (!response.ok) {
      if (response.status === 404) await del(prefix + path).catch(() => {});
      throw new CatalogError(
        response.status,
        response.headers.get("x-request-id") ?? undefined,
      );
    }
    const value: unknown = await response.json();
    if (!valid(value)) throw new CatalogError(502);
    await storePublic(path, value);
    return { value, savedAt: Date.now(), cached: false };
  } catch (error) {
    if (signal.aborted) throw error;
    if (error instanceof CatalogError && error.status < 500) throw error;
    const cached = await readPublic(path, valid);
    if (cached) return cached;
    throw error;
  }
}
const subscribe = (change: () => void) => {
  window.addEventListener("online", change);
  window.addEventListener("offline", change);
  return () => {
    window.removeEventListener("online", change);
    window.removeEventListener("offline", change);
  };
};
export const useOnline = () =>
  useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
export function useCatalog(filter: string, page: number) {
  const query = new URLSearchParams({
    category:
      filter === "Perdidos"
        ? "alerts"
        : filter === "Tránsito"
          ? "transit"
          : "adoptions",
    page: String(page),
    limit: "12",
  });
  if (filter === "Perros" || filter === "Gatos")
    query.set("species", filter === "Perros" ? "dog" : "cat");
  const path = "/catalog?" + query;
  return useQuery({
    queryKey: ["catalog", path],
    queryFn: async ({ signal }) => {
      const result = await request(path, signal, isPage);
      if (!result.cached)
        await Promise.all(
          result.value.items.map((item) =>
            storePublic("/catalog/" + item.id, item),
          ),
        );
      return result;
    },
    retry: false,
    networkMode: "always",
    staleTime: 0,
    refetchOnReconnect: "always",
  });
}
export function useCatalogItem(id: string, enabled: boolean) {
  const path = "/catalog/" + encodeURIComponent(catalogId(id));
  return useQuery({
    queryKey: ["catalog", path],
    queryFn: ({ signal }) => request(path, signal, isItem),
    enabled,
    retry: false,
    networkMode: "always",
    staleTime: 0,
    refetchOnReconnect: "always",
  });
}
