# Huellia

La marca es Huellia y el repositorio se llama Huellias. Leer ROADMAP.md y docs/01-arquitectura/README.md antes de ampliar el alcance.

- Trabajar una entrega por vez y conservar la documentación histórica de Stitch.
- La web está en apps/web. Usar npm workspaces desde la raíz con Node.js 24 y npm 11.
- La API está en apps/api. Compilar antes de probar. npm test ejecuta API y web, y test:api o test:web permiten probar una aplicación por separado.
- En la API conservar ESM, imports locales con extensión .js y metadatos de decoradores. Nunca importar fixtures de pruebas desde src ni registrar datos personales en los logs.
- Ejecutar npm run check y, para cambios de estructura o comportamiento, npm test después de compilar. Chrome debe estar disponible.
- Mantener un solo package-lock.json en la raíz. No subir dependencias, dist, resultados de pruebas, secretos ni datos reales.
- La demo almacena datos solo en el navegador. No presentar las verificaciones, los servicios o el mapa ilustrativo como información real.
- Conservar las claves locales históricas hasta definir una migración explícita.
- Actualizar CHANGELOG.md y la documentación de la entrega. Presentar el resultado para revisión antes de integrar una rama de funcionalidad.
- No introducir paquetes o aplicaciones vacíos. Crear apps/api y paquetes compartidos cuando tengan una implementación.
- La persistencia está en packages/database. Después de cambios SQL ejecutar test:db con Docker. No modificar migraciones aplicadas ni borrar volúmenes de desarrollo para resolver errores.
- db:up genera contraseñas locales en infrastructure/database/.env. No imprimir ni subir los archivos .env. test:db usa un proyecto temporal independiente.
- El catálogo público se lee desde la API. Mantener separados los datos remotos, la caché pública y los flujos locales de demostración. No reemplazar fallos de API con el seed.
- Compilar primero database, después api y después web. Tras cambios del circuito conectado ejecutar test:catalog con Docker además de los controles habituales.
