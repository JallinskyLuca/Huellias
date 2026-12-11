# ADR 0004 · Persistencia PostgreSQL y PostGIS

**Decisión adoptada para 01.4.** Se incorpora `@huellia/database` con TypeScript y node-postgres. El esquema y las consultas geográficas se escriben en SQL para controlar tipos PostGIS, índices y privilegios. No se introduce un ORM en esta entrega.

Se usa PostgreSQL 18 con PostGIS 3.7 según la recomendación consultada del proyecto Docker PostGIS. Se fija el digest de la imagen y el volumen en la ruta correspondiente a PostgreSQL 18. Los proyectos de Docker de desarrollo y pruebas tienen nombres distintos. La prueba usa tmpfs y no reutiliza una base existente.

Las migraciones se registran con checksum, se serializan mediante advisory lock y se aplican con transacciones por archivo. El historial se valida antes de ejecutar archivos pendientes. La reversión de errores es transaccional. Los cambios de un esquema compartido se corrigen con migraciones posteriores.

Se separan la cuenta propietaria usada por migraciones y la cuenta de lectura del catálogo. No se conceden automáticamente permisos sobre tablas futuras. El historial de migraciones se mantiene en un esquema sin acceso para la aplicación.

Las ubicaciones públicas usan geography con SRID 4326 para consultas en metros. El primer índice espacial es GiST y cubre publicaciones activas. Las consultas de cercanía validan parámetros y ordenan por distancia geográfica. Los datos iniciales son demostraciones sintéticas, explícitamente marcadas, sin contactos ni domicilios privados.

El catálogo inicial incluye organizaciones y publicaciones. Identidad, solicitudes y datos privados se modelarán en sus etapas correspondientes. El paquete de persistencia queda preparado para conectar el catálogo durante 01.5.

Fuentes consultadas

- [Docker PostGIS](https://github.com/postgis/docker-postgis)
- [ST_DWithin y unidades de geography](https://postgis.net/docs/ST_DWithin.html)
- [Transacciones con node-postgres](https://node-postgres.com/features/transactions)
- [Bloqueos de PostgreSQL](https://www.postgresql.org/docs/current/explicit-locking.html)
- [Inicio y healthchecks de Docker Compose](https://docs.docker.com/compose/how-tos/startup-order/)
