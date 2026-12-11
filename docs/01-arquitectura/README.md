# Etapa 01 · Arquitectura e infraestructura

**Estado en curso.** El objetivo de v0.2.0 es comunicar el frontend con una API que use una base de datos reproducible. El [plan general](../../ROADMAP.md) distingue versiones previstas y terminadas.

## 01.1 · Repositorio e identidad

- [x] Preservar el frontend inicial en Git con la etiqueta v0.1.0.
- [x] Migrar la interfaz, el manifiesto, los íconos y las capturas a Huellia.
- [x] Conservar las referencias de Stitch y documentar las limitaciones de la demo.
- [x] Definir instalación, pruebas y criterios de aceptación.

## 01.2 · Monorepo y calidad

Entrega aprobada e integrada en `main` mediante el [pull request #1](https://github.com/JallinskyLuca/Huellias/pull/1). Incluye npm workspaces, frontend en `apps/web`, ESLint, Prettier y GitHub Actions. Consultar [el detalle y la evidencia de esta entrega](01.2-monorepo.md).

## 01.3 · Base del backend

Entrega aprobada e integrada mediante el [pull request #2](https://github.com/JallinskyLuca/Huellias/pull/2). API NestJS en `apps/api`, configuración validada, salud, contrato de errores, registros de solicitud, Swagger y pruebas HTTP. Consultar [el alcance y las instrucciones de ejecución](01.3-backend.md).

## 01.4 · PostgreSQL y PostGIS

Entrega aprobada e integrada mediante el [pull request #3](https://github.com/JallinskyLuca/Huellias/pull/3). Persistencia inicial en `packages/database`, Docker Compose aislado, migraciones, datos demo y consultas de cercanía. Consultar [el alcance y las instrucciones de operación](01.4-postgresql-postgis.md).

## 01.5 · Catálogo conectado

Listado y detalle desde PostgreSQL mediante la API, con filtros, paginación, estados de carga y error, y caché pública para desconexión. Consultar [las instrucciones y el alcance](01.5-catalogo.md). Se presenta para revisión antes de integrar.

## Entregas de infraestructura

| Entrega | Trabajo                                                                                                          | Evidencia de aceptación                                                                                        |
| ------- | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 01.2    | npm workspaces, traslado a `apps/web`, scripts raíz, lint, formato y GitHub Actions                              | Una copia limpia instala, compila y ejecuta las pruebas de la PWA desde la raíz                                |
| 01.3    | API NestJS en `apps/api`, configuración por entorno, validación, OpenAPI, errores y registros sin datos privados | El endpoint de salud responde, los errores tienen formato estable y la documentación se genera desde el código |
| 01.4    | PostgreSQL con PostGIS, Docker Compose, migraciones y datos de prueba                                            | Arranque desde cero, migración repetible y consulta geográfica comprobada                                      |
| 01.5    | Primer catálogo de adopciones conectado a la API                                                                 | Una ficha proviene de la base y la web distingue carga, falta de datos, error y desconexión                    |
| 01.6    | Almacenamiento privado, observabilidad, copias de seguridad y recuperación                                       | Probar permisos de archivos y restaurar una copia en un entorno aislado                                        |

## Validación de 01.1

Ejecutar `npm ci`, `npm run build` y `npm test` con Node.js 24 y Chrome. Las pruebas cubren 320, 390, 768 y 1366 px, solicitudes, alertas, edición con foto, registro de prueba, GPS simulado, selección manual, horarios, favoritos y modo sin conexión.

La demo usa datos ficticios. La ubicación aproximada se estima para un conjunto acotado de barrios de CABA. Las distancias y los comercios del mapa son ejemplos fijos. No se deben usar como referencia de atención real.

## Reversión

Para inspeccionar el estado anterior sin alterar el trabajo en curso, consultar `git show v0.1.0`. Si se necesita revertir una entrega compartida, preparar una reversión con `git revert` y validar las pruebas antes de integrarla. No reescribir el historial público.
