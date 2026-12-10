# ADR 0003 · API modular con NestJS

**Decisión adoptada para 01.3.** La API vive en `apps/api` como aplicación independiente del monorepo. Se usa NestJS 12 con Express, TypeScript 6 y módulos ESM de Node.js. Las versiones se fijan mediante el archivo de dependencias de la raíz.

El compilador emite los metadatos de los decoradores para que NestJS resuelva dependencias y para validar DTOs y generar OpenAPI. Los imports locales incluyen la extensión JavaScript de salida. Se usa `tsc-watch` para recompilar y reiniciar el proceso en desarrollo.

Se incorpora un módulo de salud y una capa común para registros, contexto de solicitud, validación y errores. El entorno se valida antes de crear el servidor y se publica como proveedor inyectable. La carga de variables usa dotenv y la validación es explícita, sin conversión ambigua de booleanos.

La validación global usa class-validator y class-transformer. Swagger obtiene el contrato de los controladores y DTOs. El formato de error evita propagar mensajes internos. Se extiende la cobertura de errores a rutas fuera del prefijo versionado porque el router de NestJS 12 limita sus handlers al prefijo de la aplicación.

Los registros serializan una lista cerrada de metadatos. El identificador se genera por solicitud y no incorpora valores del cliente. Esto permite relacionar fallos con respuestas sin registrar cuerpos ni datos de contacto. No se ha implementado almacenamiento central de registros o métricas de producción.

Se utiliza el runner de pruebas incluido en Node.js. Los contratos se comprueban mediante fetch contra un servidor que escucha en un puerto temporal. Los controladores para comprobar validación y excepciones existen solo en un módulo de pruebas, compilado en una carpeta distinta del arranque real.

No se introducen módulos de dominio vacíos. Persistencia, catálogo, identidad y comunicación se implementarán en las entregas que los contemplan.

Fuentes consultadas

- [Primeros pasos de NestJS](https://docs.nestjs.com/first-steps)
- [Validación de solicitudes](https://docs.nestjs.com/techniques/validation)
- [Generación de OpenAPI](https://docs.nestjs.com/openapi/introduction)
- [Configuración de aplicaciones](https://docs.nestjs.com/techniques/configuration)
