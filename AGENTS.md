# Huellia

La marca es Huellia y el repositorio se llama Huellias. Leer ROADMAP.md y docs/01-arquitectura/README.md antes de ampliar el alcance.

- Trabajar una entrega por vez y conservar la documentación histórica de Stitch.
- La web está en apps/web. Usar npm workspaces desde la raíz con Node.js 24 y npm 11.
- Ejecutar npm run check y, para cambios de estructura o comportamiento, npm test después de compilar. Chrome debe estar disponible.
- Mantener un solo package-lock.json en la raíz. No subir dependencias, dist, resultados de pruebas, secretos ni datos reales.
- La demo almacena datos solo en el navegador. No presentar las verificaciones, los servicios o el mapa ilustrativo como información real.
- Conservar las claves locales históricas hasta definir una migración explícita.
- Actualizar CHANGELOG.md y la documentación de la entrega. Presentar el resultado para revisión antes de integrar una rama de funcionalidad.
- No introducir paquetes o aplicaciones vacíos. Crear apps/api y paquetes compartidos cuando tengan una implementación.
