# Huellia

**Cada huella importa.** Huellia reúne adopciones, búsquedas de mascotas y servicios de barrio en una aplicación web pensada para celulares.

[Plan de implementación](ROADMAP.md) · [Etapa 01](docs/01-arquitectura/README.md) · [Cambios](CHANGELOG.md) · [Vista móvil](preview/home.png)

![Inicio de Huellia con alertas y fichas de adopción](preview/desktop.png)

## Qué podés probar

La versión actual es una **demostración local** con ocho pantallas. Probá guardar a Luna, solicitar su adopción y abrir **Refugios → Solicitudes** para aprobarla. También podés publicar un animal con hasta cuatro fotos, ofrecer tránsito, registrar un avistamiento o elegir un horario de paseo.

Los cambios se guardan en el navegador mediante IndexedDB y localStorage. Usá datos ficticios. El mapa es ilustrativo y los servicios, perfiles y verificaciones son de ejemplo. No hay autenticación real, mensajes a terceros, reservas, alertas vecinales ni sincronización entre dispositivos. Para una urgencia, contactá directamente a una organización o profesional.

## Desarrollo local

Usamos Node.js 24, npm 11, React, TypeScript y Vite. No hacen falta claves ni servicios externos para la demo.

```sh
git clone https://github.com/JallinskyLuca/Huellias.git
cd Huellias
npm ci
npm run dev
```

Abrí la dirección que imprime Vite. Para probar la PWA con Chrome instalado, ejecutá los siguientes comandos desde la raíz del repositorio.

```sh
npm run build
npm test
npm run preview
```

La compilación valida TypeScript y genera `apps/web/dist/`. Playwright arranca una vista previa aislada en el puerto 4187. Para probar el modo sin conexión, abrí la vista previa con conexión, esperá a que se registre el service worker y recargá sin red. Los datos de desarrollo y vista previa están separados por puerto.

## API de desarrollo

El backend NestJS se ejecuta con `npm run dev:api`, o con `npm run start:api` después de compilar. Por defecto expone [salud](http://127.0.0.1:3001/api/v1/health) y [Swagger](http://127.0.0.1:3001/api/docs/). El archivo de ejemplo es `apps/api/.env.example`.

`npm test` ejecuta las pruebas de la API y del frontend. `npm run test:api` y `npm run test:web` permiten ejecutarlas por separado. Las instrucciones, contratos y límites están en [la entrega 01.3](docs/01-arquitectura/01.3-backend.md). El frontend continúa usando datos locales hasta conectar el catálogo en la entrega 01.5.

## Base de desarrollo

Con Docker activo, ejecutar `npm run db:up`, `npm run db:migrate`, `npm run db:seed` y `npm run db:check`. PostgreSQL y PostGIS quedan disponibles solo en `127.0.0.1:56432`. El primer arranque genera las credenciales locales y las guarda fuera de Git.

`npm run db:down` conserva los datos del volumen. `npm run test:db` comprueba migraciones y consultas geográficas en una base temporal independiente. `npm test` incluye también las pruebas unitarias de persistencia y funciona sin Docker. Las instrucciones están en [la entrega 01.4](docs/01-arquitectura/01.4-postgresql-postgis.md).

## Estructura actual

| Ruta                                             | Contenido                                                                    |
| ------------------------------------------------ | ---------------------------------------------------------------------------- |
| `apps/web/src/main.tsx`                          | Rutas y carga de pantallas                                                   |
| `apps/web/src/ui.tsx`, `apps/web/src/styles.css` | Navegación, componentes e identidad                                          |
| `apps/web/src/state.tsx`                         | Datos de prueba, persistencia local y ubicación aproximada                   |
| `apps/web/public/`                               | Íconos, mapa ilustrativo y fotografías de reemplazo generadas para la demo   |
| `apps/web/tests/`                                | Recorridos de usuario con Playwright                                         |
| `design/stitch/`                                 | Dos documentos y ocho referencias históricas de Patitas con imágenes locales |
| `docs/`                                          | Plan técnico y decisiones de arquitectura                                    |

La API está organizada en `apps/api/src`, con módulos de salud, configuración y componentes HTTP comunes. Sus pruebas viven en `apps/api/tests`.

El SQL, las consultas y las migraciones están en `packages/database`. Docker Compose y la gestión de las bases locales están en `infrastructure/database`.

El nombre comercial es **Huellia**. El repositorio se llama **Huellias**. El logo proviene del diseño original. Las fuentes son Fraunces, DM Sans y JetBrains Mono. Los íconos usan un subconjunto de [Material Symbols](https://github.com/google/material-design-icons) de Google, bajo [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0).

Consultá [CONTRIBUTING.md](CONTRIBUTING.md) para las herramientas de calidad y el flujo de revisión.
