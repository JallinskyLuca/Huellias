# Desarrollo de Huellia

Instalá Node.js 24 y npm 11. Ejecutá todos los comandos desde la raíz. El único archivo de dependencias bloqueadas es `package-lock.json`.

```sh
npm ci
npm run dev
```

La web vive en `apps/web` y la API en `apps/api`. Cada aplicación declara sus propias dependencias. Las herramientas comunes se instalan en la raíz. La API usa ESM y metadatos de decoradores, compilados con TypeScript.

## Comandos de calidad

| Comando                | Resultado                                              |
| ---------------------- | ------------------------------------------------------ |
| `npm run lint`         | Reglas de JavaScript, TypeScript y Hooks de React      |
| `npm run format`       | Aplica Prettier al código y la documentación mantenida |
| `npm run format:check` | Comprueba el formato sin editar archivos               |
| `npm run typecheck`    | Valida los tipos de los workspaces                     |
| `npm run check`        | Lint, formato y compilación                            |
| `npm test`             | Prueba la API con Node.js y la web con Chrome          |
| `npm run test:api`     | Ejecuta las pruebas de configuración y contratos HTTP  |
| `npm run test:web`     | Ejecuta solo los recorridos del frontend               |
| `npm run dev:api`      | Compila y reinicia la API en desarrollo                |
| `npm run start:api`    | Inicia la última compilación de la API                 |
| `npm run preview`      | Sirve la web compilada                                 |

Para ejecutar los recorridos, instalá Google Chrome o ejecutá `npx playwright install chrome`. Primero compilá con `npm run build`. Playwright inicia su servidor de producción y rechaza reutilizar uno existente para evitar probar una compilación o aplicación equivocada. Los resultados y las trazas de fallos quedan en `apps/web/test-results/`.

En GitHub Actions se instala desde cero con `npm ci` y se ejecuta la misma comprobación seguida de los recorridos. Se publica evidencia si hay fallos. El workflow dispone de permiso de lectura y no despliega la aplicación.

La API escucha en 127.0.0.1:3001. Copiá `apps/api/.env.example` a `apps/api/.env` para cambiar el entorno. Los tests HTTP usan puertos temporales. La carpeta `apps/api/.test-build` contiene los fixtures compilados y nunca forma parte del arranque de producción. Consultar [el contrato del backend](docs/01-arquitectura/01.3-backend.md).

## Entregas

Creá una rama `feature/nombre` o `fix/nombre` desde `main`. Mantené cada cambio dentro del alcance de una entrega. Prepará un pull request con el comportamiento final, pruebas, documentación y limitaciones. El responsable valida antes de integrar la entrega. La etiqueta v0.2.0 corresponde al cierre de toda la etapa 01.

Las referencias históricas de `design/stitch` se conservan sin aplicarles el formato automático. Actualizá las decisiones de arquitectura cuando cambien la estructura o los contratos del proyecto.

## PostgreSQL y PostGIS

El paquete de persistencia está en packages/database. Para cambios SQL, ejecutar npm run test:db además de npm run check y npm test. La integración requiere Docker y crea una base temporal independiente. No usar un reset del volumen de desarrollo para resolver errores.

Iniciar el entorno con npm run db:up, migrar con npm run db:migrate, cargar ejemplos con npm run db:seed y verificar con npm run db:check. El comando npm run db:down conserva el volumen. Las migraciones aplicadas no se editan. Consultar docs/01-arquitectura/01.4-postgresql-postgis.md para configuración, permisos y reversión.

## Catálogo conectado

Para iniciar el circuito completo, preparar la base con db:up, db:migrate y db:seed, compilar con npm run build e iniciar la API con npm run start:api. En otra terminal ejecutar npm run dev. La web usa /api/v1 a través del proxy local de Vite.

El orden de compilación es database, api y web. Después de cambios en el circuito de lectura ejecutar npm run test:catalog con Docker. Las pruebas habituales usan un contrato simulado, y las de tests-connected usan PostgreSQL y la API reales. Las publicaciones y solicitudes del navegador siguen siendo locales y no deben convertirse silenciosamente en escrituras públicas.

Consultar docs/01-arquitectura/01.5-catalogo.md para los endpoints, filtros, variables públicas, caché y compatibilidad.
