# ADR 0005 · Catálogo de lectura conectado

**Decisión adoptada para 01.5.** La API expone listado y detalle con DTOs públicos explícitos y usa el pool de lectura de @huellia/database. El catálogo no depende de la identidad de la demostración del navegador. Los filtros se validan en el borde HTTP y en el paquete de persistencia.

El conteo y la página se leen en una misma transacción para conservar un total consistente con los resultados. Las consultas geográficas son opcionales y no revelan las coordenadas almacenadas. La salud del proceso permanece independiente de la disponibilidad de la base.

El frontend usa TanStack Query para el estado remoto y una caché pública de IndexedDB para recuperación sin conexión. Se separa esa caché de los datos locales anteriores. Un fallo de API no habilita un fallback silencioso al seed. La UI identifica la copia guardada y los datos demo.

La API mantiene los UUID como identificadores. El adaptador del cliente conserva únicamente los alias históricos de las tres fichas demo para mantener enlaces y favoritos. Las publicaciones y solicitudes previas del navegador no se migran a PostgreSQL ni se convierten en datos públicos.

Se preservan los flujos locales de prueba con etiquetas que explican su alcance. El panel local no modifica estados del catálogo. Las escrituras reales requieren los módulos de identidad y gestión previstos en el roadmap.

El circuito de pruebas incluye contratos simulados para estados de UI y una prueba independiente con PostgreSQL, API y Chrome reales. Ambos se ejecutan en GitHub Actions. No se altera una migración aplicada para implementar consultas de lectura.

Fuentes consultadas

- [Consultas de TanStack Query](https://tanstack.com/query/latest/docs/framework/react/guides/queries)
- [Cancelación de consultas](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation)
- [Validación de NestJS](https://docs.nestjs.com/techniques/validation)
