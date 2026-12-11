import { test as base, expect } from "@playwright/test";
import type { CatalogItem } from "../src/catalog";
export const items: CatalogItem[] = [
  {
    id: "20000000-0000-4000-8000-000000000001",
    name: "Luna",
    species: "dog",
    ageMonths: 24,
    size: "medium",
    sex: "female",
    type: "adoption",
    description: "Ficha consultada desde el catálogo.",
    zone: "Palermo, CABA",
    organizationName: "Huellitas del Sur · Demo",
    photoUrl: "/images/luna.webp",
    isDemo: true,
    updatedAt: "2026-12-10T12:00:00.000Z",
    distanceMeters: null,
  },
  {
    id: "20000000-0000-4000-8000-000000000002",
    name: "Milo",
    species: "cat",
    ageMonths: 8,
    size: "small",
    sex: "male",
    type: "transit",
    description: "Ejemplo de tránsito.",
    zone: "Palermo, CABA",
    organizationName: "Huellitas del Sur · Demo",
    photoUrl: "/images/milo.webp",
    isDemo: true,
    updatedAt: "2026-12-10T12:00:00.000Z",
    distanceMeters: null,
  },
  {
    id: "20000000-0000-4000-8000-000000000003",
    name: "Rocky",
    species: "dog",
    ageMonths: 5,
    size: "small",
    sex: "male",
    type: "adoption",
    description: "Ejemplo de adopción.",
    zone: "Villa Crespo, CABA",
    organizationName: "Patitas Unidas · Demo",
    photoUrl: "/images/rocky.webp",
    isDemo: true,
    updatedAt: "2026-12-10T12:00:00.000Z",
    distanceMeters: null,
  },
];
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route("**/api/v1/catalog**", async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname !== "/api/v1/catalog") {
        const item = items.find(
          (item) => item.id === url.pathname.split("/").at(-1),
        );
        return route.fulfill({
          status: item ? 200 : 404,
          json: item ?? { code: "NOT_FOUND" },
        });
      }
      const category = url.searchParams.get("category"),
        species = url.searchParams.get("species");
      const filtered = items.filter(
        (item) =>
          (!species || species === item.species) &&
          (category === "alerts"
            ? ["lost", "found"].includes(item.type)
            : category === "transit"
              ? item.type === "transit"
              : ["transit", "adoption"].includes(item.type)),
      );
      const page = Number(url.searchParams.get("page") ?? 1),
        limit = Number(url.searchParams.get("limit") ?? 12);
      await route.fulfill({
        json: {
          items: filtered.slice((page - 1) * limit, page * limit),
          total: filtered.length,
          page,
          limit,
        },
      });
    });
    await use(page);
  },
});
export { expect };
