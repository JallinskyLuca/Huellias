# Plan de implementación de Huellia

La etiqueta `v0.1.0` conserva el frontend inicial de Patitas. Las demás versiones son objetivos de trabajo. Cada etapa se documenta y valida antes de iniciar la siguiente.

| Etapa                                                        | Entrega prevista                                                                                                               | Criterio para cerrar la etapa                                                                                                                |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| [01 · Arquitectura](docs/01-arquitectura/README.md) · v0.2.0 | Repositorio, monorepo, NestJS, PostgreSQL/PostGIS, migraciones, Docker, OpenAPI y automatización                               | Una instalación limpia levanta la web y la API, verifica la base y supera las pruebas. **En curso**                                          |
| 02 · Experiencia · v0.3.0                                    | Inicio, mapa, publicar, comunidad y perfil. Onboarding, mensajes, notificaciones, búsqueda, modo oscuro y accesibilidad        | Recorridos centrales navegables con teclado, en móvil y escritorio, con estados de carga, error y desconexión                                |
| 03 · Confianza · v0.4.0                                      | Registro, Google, verificación, recuperación, sesiones, roles, organizaciones, denuncias, consentimientos y administración     | Pruebas de acceso autorizado y denegado, revocación, exportación, eliminación y auditoría. Revisión de privacidad antes de usar datos reales |
| 04 · Servicios · v0.5.0                                      | Google Maps, Places y Routes. Ubicación corregible, radio, lista, agrupación de marcadores, horarios, guardias y profesionales | Comparar puntos y rutas con referencias locales, mostrar margen de precisión, permitir correcciones y validar cuotas y costos                |
| 05 · Comunidad · v0.6.0                                      | Adopciones, solicitudes, entrevistas, seguimiento, refugios, tránsito, traslados, campañas, donantes y pedidos de insumos      | Completar una adopción de prueba entre dos cuentas sin divulgar domicilios. Piloto cerrado con refugios                                      |
| 06 · Huellia SOS · v0.7.0                                    | Perdidos y encontrados, cartel compartible, foro por caso, avistamientos, mapa temporal, alertas y cierre                      | Simular una búsqueda entre vecinos, confirmar y descartar avisos, proteger ubicaciones y detener alertas al cerrar                           |
| 07 · Comunicación · v0.8.0                                   | Chat privado y grupos vinculados a casos, adjuntos, voz, estados, push, bloqueo y moderación                                   | Dos usuarios intercambian mensajes, se reconectan sin duplicados y respetan permisos y bloqueos. Beta comunitaria                            |
| 08 · Huellia ID · v0.9.0                                     | Credencial QR, perfil público configurable, contacto protegido y revocación                                                    | Escanear sin cuenta, avisar al responsable con ubicación opcional y comprobar que un código revocado deja de funcionar                       |
| 09 · Huellia Salud · v0.10.0                                 | Familia, vacunas, peso, alergias, cuidados, documentos, recordatorios, exportación y acceso veterinario temporal               | Distinguir registros familiares y profesionales, exportar una ficha y revocar accesos. Beta ampliada                                         |
| 10 · Inteligencia artificial · v0.11.0                       | Coincidencias por imagen, zona y fecha, descripciones, duplicados y asistencia a moderadores                                   | Evaluar con datos autorizados, medir aciertos y falsos positivos, exigir confirmación humana y permitir desactivar sugerencias               |
| 11 · Sostenibilidad · v0.12.0                                | Huellia Pro, turnos, suscripciones, pagos, QR físicos, donaciones, patrocinios y cancelaciones                                 | Probar cobros, reintentos, devoluciones y bajas en entorno de prueba. Mantener gratuitas las búsquedas, adopciones y ayuda comunitaria       |
| 12 · Lanzamiento · v1.0.0                                    | Seguridad, privacidad, revisión legal argentina, carga, accesibilidad, SEO, HTTPS, recuperación, costos y piloto               | Documentar resultados, resolver riesgos críticos, ensayar restauración y reversión y obtener aprobación de lanzamiento                       |

## Cómo trabajamos

1. Acordar alcance, dependencias y criterios verificables en un issue por entrega.
2. Abrir una rama corta por funcionalidad. Registrar las decisiones relevantes en `docs/decisiones/`.
3. Implementar, probar y documentar cambios de datos, API, seguridad y funcionamiento. Actualizar el historial de cambios.
4. Presentar el resultado en un pull request con evidencia, limitaciones y forma de revertirlo. Esperar la validación del responsable antes de integrar cada etapa y etiquetarla.

## Indicadores del piloto

Medir por zona el tiempo al primer avistamiento útil, los reencuentros confirmados, las adopciones completadas y los pedidos de ayuda resueltos. Registrar también reportes de abuso, falsos positivos y costo por búsqueda de servicios. Los objetivos numéricos se definirán con datos del piloto.
