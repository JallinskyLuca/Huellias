import { test, expect, items } from "./support";
test("carga pendiente, datos del servidor y reintento tras un error", async ({
  page,
}) => {
  await page.route("**/api/v1/catalog?**", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.fulfill({ status: 503, json: { code: "SERVICE_UNAVAILABLE" } });
  });
  await page.goto("/");
  await expect(
    page.getByRole("status", { name: "Cargando catálogo" }),
  ).toBeVisible();
  await expect(
    page.getByText("No pudimos cargar el catálogo", { exact: true }),
  ).toBeVisible();
  await expect(page.locator(".feed article")).toHaveCount(0);
  await page.route("**/api/v1/catalog?**", (route) =>
    route.fulfill({
      json: {
        items: [{ ...items[0], name: "Nombre desde servidor" }],
        total: 1,
        page: 1,
        limit: 12,
      },
    }),
  );
  await page.getByRole("button", { name: "Volver a intentar" }).click();
  await expect(
    page.getByRole("heading", { name: "Nombre desde servidor · 2 años" }),
  ).toBeVisible();
});
test("el catálogo vacío muestra un estado propio", async ({ page }) => {
  await page.route("**/api/v1/catalog?**", (route) =>
    route.fulfill({ json: { items: [], total: 0, page: 1, limit: 12 } }),
  );
  await page.goto("/");
  await expect(
    page.getByText(/No hay publicaciones para este filtro/),
  ).toBeVisible();
  await expect(page.locator(".feed article")).toHaveCount(0);
});
test("filtro y paginación consultan la API con parámetros", async ({
  page,
}) => {
  await page.route("**/api/v1/catalog?**", (route) => {
    const url = new URL(route.request().url()),
      page = Number(url.searchParams.get("page"));
    return route.fulfill({
      json: {
        items: page === 2 ? [items[2]] : [items[0]],
        total: 13,
        page,
        limit: 12,
      },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Gatos", exact: true }).click();
  await expect.poll(() => page.url()).toContain("f=Gatos");
  const request = page.waitForRequest(
    (req) => req.url().includes("page=2") && req.url().includes("species=cat"),
  );
  await page.getByRole("button", { name: "Siguiente", exact: true }).click();
  await request;
  await expect(
    page.getByRole("heading", { name: "Rocky · 5 meses" }),
  ).toBeVisible();
});
test("la ficha se consulta directamente y un 404 no conserva una ficha retirada", async ({
  page,
}) => {
  await page.goto("/mascota/luna");
  await expect(
    page.getByRole("heading", { name: "Luna · 2 años" }),
  ).toBeVisible();
  await page.route("**/api/v1/catalog/" + items[0].id, (route) =>
    route.fulfill({ status: 404, json: { code: "NOT_FOUND" } }),
  );
  await page.getByRole("button", { name: "Volver", exact: true }).click();
  await page
    .getByRole("link", { name: "Ver ficha de Luna · 2 años", exact: true })
    .click();
  await expect(
    page.getByText("Esta ficha ya no está disponible"),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Luna · 2 años" }),
  ).toHaveCount(0);
  await page.reload();
  await expect(
    page.getByText("Esta ficha ya no está disponible"),
  ).toBeVisible();
});
test("sin conexión se usa una copia pública persistida y marcada", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Luna · 2 años" }),
  ).toBeVisible();
  // Remove mock interception so an offline request fails at the network layer.
  await page.unrouteAll();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByText("Sin conexión · Copia guardada", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Luna · 2 años" }),
  ).toBeVisible();
  await page.goto("/mascota/luna");
  await expect(
    page.getByRole("heading", { name: "Luna · 2 años" }),
  ).toBeVisible();
  await expect(
    page.getByText("Sin conexión · Copia guardada", { exact: true }),
  ).toBeVisible();
});
test("sin conexión y sin copia no se usan mascotas locales como catálogo", async ({
  page,
}) => {
  await page.route("**/api/v1/catalog?**", (route) =>
    route.abort("internetdisconnected"),
  );
  await page.goto("/");
  await expect(
    page.getByText("No pudimos cargar el catálogo", { exact: true }),
  ).toBeVisible();
  await expect(page.locator(".feed article")).toHaveCount(0);
});
test("una caída de API conserva la copia con su advertencia", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Luna · 2 años" }),
  ).toBeVisible();
  await page.route("**/api/v1/catalog?**", (route) =>
    route.fulfill({ status: 503, json: { code: "SERVICE_UNAVAILABLE" } }),
  );
  await page.reload();
  await expect(
    page.getByText("Mostrando una copia guardada", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Luna · 2 años" }),
  ).toBeVisible();
});
