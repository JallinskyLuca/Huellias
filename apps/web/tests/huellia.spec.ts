import { test, expect } from "./support";
const paths = [
  "/",
  "/servicios",
  "/perfil",
  "/refugio",
  "/publicar",
  "/acceso",
  "/mascota/luna",
  "/paseador/mateo",
];
for (const width of [320, 390, 768, 1366])
  test("Pantallas sin desborde a " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 844 });
    for (const path of paths) {
      await page.goto(path);
      await expect(page.locator("main button").first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path,
      ).toBeLessThanOrEqual(width);
      await expect
        .poll(() =>
          page.evaluate(() =>
            [...document.images].every((i) => i.complete && i.naturalWidth > 0),
          ),
        )
        .toBeTruthy();
    }
    expect(errors).toEqual([]);
  });
test("Filtros, favoritos persistentes, solicitud y aprobación", async ({
  page: p,
}) => {
  await p.goto("/");
  await p.getByRole("button", { name: "Gatos" }).click();
  await expect(p.locator(".feed article")).toHaveCount(1);
  await p.getByText("Todos", { exact: true }).click();
  await p.getByRole("button", { name: /Guardar en favoritos a Luna/ }).click();
  await p.reload();
  await expect(
    p.getByRole("button", { name: /Quitar de favoritos a Luna/ }),
  ).toBeVisible();
  await p.getByText("Solicitar adopción").first().click();
  await p.locator("textarea").fill("Tengo experiencia y patio cerrado.");
  await p.getByText("Enviar solicitud de adopción").click();
  await expect(
    p.getByText(/Solicitud guardada en este dispositivo/),
  ).toBeVisible();
  await p.goto("/refugio");
  await p.getByText("Solicitudes", { exact: true }).last().click();
  await p.getByRole("button", { name: "Aprobar contacto" }).first().click();
  await expect(p.getByText("Aprobado", { exact: true })).toBeVisible();
  await p.getByText("Publicados", { exact: true }).click();
  await p.getByText("Pausar").first().click();
  await p.getByRole("link", { name: "Inicio", exact: true }).click();
  await expect(p.locator(".feed article")).toHaveCount(3);
});
test("Publicación con foto, edición y privacidad", async ({ page: p }) => {
  await p.goto("/publicar");
  await p.locator("input[type=file]").setInputFiles("public/images/milo.webp");
  await p.locator("input[name=title]").fill("Mora · 3 años");
  await p.getByLabel("Especie").selectOption("Gato");
  await p.locator("#area").fill("Belgrano, calle de ejemplo 1234");
  await p.locator("textarea").fill("Muy juguetona y sociable.");
  await p.getByRole("button", { name: "Publicar en Huellia" }).click();
  await expect(p.locator(".feed article").first()).toContainText("Mora");
  await expect(p.locator(".feed article").first()).not.toContainText("1234");
  await p.reload();
  await p.getByRole("link", { name: "Refugios", exact: true }).click();
  await p.getByLabel(/Editar Mora/).click();
  await p.locator("input[name=title]").fill("Morita");
  await p.getByText("Guardar cambios").click();
  await expect(p.getByText("Morita", { exact: true })).toBeVisible();
});
test("Mapa, horario del paseo e historial", async ({ page: p }) => {
  await p.goto("/servicios");
  await p.getByRole("button", { name: "Paseadores", exact: true }).click();
  await p.getByLabel("Mateo Quiroga", { exact: true }).click();
  await p.getByText("Ver perfil y tarifas").click();
  await p.getByText("16:00", { exact: true }).click();
  await p.getByText(/Solicitar paseo de prueba/).click();
  await p.getByText("Confirmar horario").click();
  await expect(p.getByRole("dialog")).not.toBeVisible();
  await p.goto("/perfil?tab=2");
  await expect(p.getByText(/Mateo Quiroga · 16:00/)).toBeVisible();
});
test("Registro de prueba y carga de mascota", async ({ page: p }) => {
  await p.goto("/acceso");
  await p.getByText("Crear cuenta", { exact: true }).click();
  await p.getByLabel("Nombre completo").fill("Sol Pérez");
  await p.getByLabel(/Teléfono/).fill("1100000000");
  await p.getByLabel("Zona o barrio").fill("Colegiales");
  await p.getByText("Crear cuenta y verificar contacto").click();
  await p.getByLabel(/Código de prueba/).fill("123456");
  await p.getByText("Verificar y continuar").click();
  await expect(
    p.getByRole("heading", { name: "Sol Pérez", exact: true }),
  ).toBeVisible();
  await p.getByText("Cargar mascota").click();
  await p.getByLabel("Nombre y edad").fill("Max");
  await p.getByLabel("Raza, vacunas y cuidados").fill("Vacunas al día");
  await p.getByText("Guardar ficha").click();
  await expect(p.getByText("Max", { exact: true })).toBeVisible();
});
test("Apertura sin conexión con imágenes e íconos", async ({
  page: p,
  context,
}) => {
  await p.goto("/");
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await p.reload();
  await context.setOffline(true);
  await p.goto("/servicios");
  await expect(p.getByText("Mapa de servicios")).toBeVisible();
  await p.evaluate(() => document.fonts.ready);
  expect(
    await p.evaluate(
      () =>
        document.fonts.check("18px Symbols") &&
        document.images[0].naturalWidth > 0,
    ),
  ).toBe(true);
});
test("Aviso de animal perdido y ayuda vecinal", async ({ page: p }) => {
  await p.goto("/");
  await p.getByRole("button", { name: "Perdidos" }).click();
  await expect(
    p.getByRole("heading", { name: "Perdidos y encontrados" }),
  ).toBeVisible();
  await p.getByRole("link", { name: "Ayudar" }).click();
  await p.getByRole("textbox").fill("Cerca de la plaza a las 16 h");
  await p.getByRole("button", { name: "Guardar aviso" }).click();
  await expect(
    p.getByText("Solicitud guardada en este dispositivo."),
  ).toBeVisible();
  await p.goto("/refugio");
  await p.getByText("Solicitudes", { exact: true }).last().click();
  await expect(p.getByText(/Cerca de la plaza/)).toBeVisible();
});
test("GPS aproximado y selección manual de barrio", async ({
  page: p,
  context,
}) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({
    latitude: -34.563,
    longitude: -58.456,
    accuracy: 20,
  });
  await p.goto("/servicios");
  await p.getByRole("button", { name: "Actualizar" }).click();
  await p.getByRole("button", { name: "Activar mi ubicación" }).click();
  await expect(p.getByRole("textbox")).toHaveValue("Belgrano, CABA");
  await p.getByRole("textbox").fill("Villa Crespo");
  await p.getByRole("button", { name: "Guardar zona" }).click();
  await expect(
    p.getByRole("button", { name: "Cambiar zona, Villa Crespo" }),
  ).toBeVisible();
});

test("Huellia conserva la identidad de la PWA y los favoritos anteriores", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Huellia/);
  await expect(page.getByAltText("Logo Huellia")).toBeVisible();
  const manifest = await (
    await page.request.get("/manifest.webmanifest")
  ).json();
  expect(manifest.name).toBe("Huellia");
  for (const icon of manifest.icons) {
    expect((await page.request.get(icon.src)).headers()["content-type"]).toBe(
      "image/png",
    );
  }
  await page.evaluate(() =>
    localStorage.setItem("patitas:demo:1:favorites", JSON.stringify(["luna"])),
  );
  await page.reload();
  await expect(
    page.getByRole("button", { name: /Quitar de favoritos a Luna/ }),
  ).toBeVisible();
});
