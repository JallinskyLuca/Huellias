import { test, expect } from "@playwright/test";
import { createPool, loadDatabaseConfig } from "@huellia/database";
test("una ficha y su actualización recorren PostgreSQL, API y navegador", async ({
  page,
}) => {
  const owner = createPool(loadDatabaseConfig(), "owner");
  try {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Luna · 2 años" }),
    ).toBeVisible();
    await owner.query(
      "UPDATE public.pet_listings SET name='Cambio desde la base' WHERE name='Luna'",
    );
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Cambio desde la base · 2 años" }),
    ).toBeVisible();
    await page
      .getByRole("link", { name: "Ver ficha de Cambio desde la base · 2 años" })
      .click();
    await expect(
      page.getByRole("heading", { name: "Cambio desde la base · 2 años" }),
    ).toBeVisible();
    await expect(
      page.getByText("Ejemplo de adopción. Vacunada y castrada.", {
        exact: true,
      }),
    ).toBeVisible();
  } finally {
    await owner.query(
      "UPDATE public.pet_listings SET name='Luna' WHERE name='Cambio desde la base'",
    );
    await owner.end();
  }
});
test("los filtros consultan el catálogo real y los favoritos previos siguen funcionando", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Gatos", exact: true }).click();
  await expect(page.locator(".feed article")).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: "Milo · 8 meses" }),
  ).toBeVisible();
  await page.goto("/mascota/luna");
  await expect(
    page.getByRole("heading", { name: "Luna · 2 años" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: /Guardar en favoritos a Luna/ })
    .click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: /Quitar de favoritos a Luna/ }),
  ).toBeVisible();
});
