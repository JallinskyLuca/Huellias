# Arquitectura Backend, Modelo de Datos y Plan PWA — Patitas

Este documento define la arquitectura técnica para conectar el frontend móvil de **Patitas** con un backend escalable, seguro y preparado para funcionar como **Progressive Web App (PWA)**.

---

## 1. Arquitectura General y Patrones de Diseño

Para equilibrar velocidad de desarrollo en el MVP con escalabilidad futura, se recomienda un **Monolito Modular** organizado bajo **Clean Architecture** (separación en capas: *Domain*, *Application/Use Cases*, *Infrastructure* y *API/Presentation*).

### Stack recomendado
- **Backend:** Node.js (TypeScript con NestJS o Fastify) o Python (FastAPI).
- **Base de datos:** PostgreSQL + extensión **PostGIS** para consultas geoespaciales (radios de cercanía, zonas de cobertura de paseadores y puntos del mapa).
- **Almacenamiento de archivos:** Object Storage (S3 / Cloudflare R2) con URLs firmadas para fotos de mascotas y documentación sensible (que nunca debe quedar pública).
- **Caché y colas:** Redis + BullMQ para envío de OTP/SMS, notificaciones push vecinales y procesamiento de imágenes.

### Módulos de dominio
1. **Identity & Verification (`auth`):** Registro unificado, autenticación JWT + Refresh Tokens, verificación de teléfono/email (OTP) y flujo de revisión manual para refugios, rescatistas y veterinarias.
2. **Adoptions & Shelters (`adoptions`):** Gestión rápida de fichas (1 toque para cambiar estado), postulaciones con cuestionario y control de acceso a datos de contacto.
3. **Community & Alerts (`alerts`):** Publicación de animales perdidos/encontrados y pedidos de tránsito o traslado solidario.
4. **Geolocation & Services (`services`):** Mapa de POIs (veterinarias, pet shops, plazas, refugios) y perfiles de paseadores con tarifas, disponibilidad y reseñas verificadas.
5. **Trust & Moderation (`moderation`):** Historial de participación, sistema de denuncias, auditoría de cambios y bloqueo preventivo de abusos.

---

## 2. Modelo de Datos y Privacidad

### Entidades principales
- **`User`:** `id`, `email`, `phone_hash`, `phone_verified_at`, `role` (`USER`, `FOSTER`, `RESCUER`, `SHELTER_ADMIN`, `VET`, `WALKER`), `verification_tier` (`BASIC`, `CONTACT_VERIFIED`, `ORG_VERIFIED`).
- **`PrivateContactVault`:** Tabla separada y cifrada (`AES-256` en reposo) con domicilio exacto, DNI/documentación y teléfono real. Solo se desencripta y expone mediante **Consentimiento Explícito** (ej. cuando un refugio aprueba una entrevista de adopción).
- **`Organization`:** `id`, `owner_user_id`, `type` (`SHELTER`, `VET`, `PETSHOP`), `verified_status` (`PENDING`, `APPROVED`, `REJECTED`), `public_zone`, `exact_location` (PostGIS Point).
- **`PetListing`:** `id`, `author_id`, `listing_type` (`ADOPTION`, `LOST`, `FOUND`, `TRANSIT_NEEDED`), `status` (`ACTIVE`, `RESERVED`, `ADOPTED`, `PAUSED`), `species`, `size`, `approx_location` (coordenada redondeada ~300 m para privacidad), `updated_at`.
- **`WalkerProfile`:** `user_id`, `coverage_polygon` (PostGIS Polygon), `walk_modes` (`INDIVIDUAL`, `GROUP`), `max_dogs`, `experience_years`, `references_count`, `hourly_rate`, `pack_rate`, `price_updated_at`, `rating_avg`, `reviews_count`.
- **`WalkerReview`:** Solo habilitada si existe un registro de contratación previa (`ServiceBooking`) para evitar reseñas falsas.
- **`ModerationReport`:** `reporter_id`, `target_type`, `target_id`, `reason`, `status`, `created_at`.

### Regla de privacidad geográfica (*Location Fuzzing*)
- Los hogares de tránsito y usuarios particulares **nunca** exponen su latitud/longitud exacta en respuestas públicas de la API. El backend aplica un desplazamiento aleatorio controlado (~250–400 metros) y devuelve únicamente la zona aproximada (`Palermo, cerca de Plaza Güemes`).

---

## 3. Geolocalización y Mapa de Servicios

1. **Reconocimiento de ubicación:** El frontend solicita `navigator.geolocation.getCurrentPosition()` con fallback a selección manual de barrio si el usuario deniega el permiso.
2. **Consultas PostGIS:**
   - POIs y alertas cercanas: `ST_DWithin(location, user_point, radius_meters)`.
   - Paseadores que cubren la zona del usuario: `ST_Contains(walker.coverage_polygon, user_point)`.
3. **Estrategia de densidad inicial:** Si una zona tiene pocos refugios o servicios activos, el backend amplía automáticamente el radio de búsqueda (ej. de 2 km a 5 km) e informa la distancia real en cada tarjeta.

---

## 4. Plan Técnico para PWA (Progressive Web App)

Dado que el ~90% del uso será desde celulares:
- **`manifest.webmanifest`:** Configurado en modo `standalone`, `theme_color` `#004635`, `background_color` `#F8FAF7`, utilizando el logo de Patitas en `192x192` y `512x512` (incluyendo ícono *maskable*).
- **Service Worker (Workbox):**
  - *App Shell* cacheado (`CacheFirst`) para apertura instantánea.
  - Fichas de adopción y mapa de servicios con estrategia `StaleWhileRevalidate`.
  - **Background Sync:** Si alguien saca una foto de un animal perdido en la calle con mala señal, la alerta se guarda en `IndexedDB` y se envía automáticamente al recuperar conexión.
- **Notificaciones Push (Web Push API):** Alertas geolocalizadas de animales perdidos dentro de un radio configurable (ej. 1.5 km a la redonda).

---

## 5. Sostenibilidad Económica y Etapas

### Qué permanece 100% gratuito para la comunidad
- Adoptar, publicar adopciones, gestionar refugios, publicar animales perdidos/encontrados y ofrecer tránsito o traslados.

### Vías de sostenimiento ético (Etapa 2+)
- **Servicios y Comercios (Veterinarias, Pet Shops, Paseadores):** Perfil básico gratuito en el mapa; suscripción accesible para destacar ubicación, gestionar turnos/reservas online y mostrar catálogo o promociones.
- **Alianzas y micro-donaciones:** Botón opcional de aporte directo a refugios verificados o patrocinio de campañas de castración/vacunación por marcas del rubro.

### Orden de implementación sugerido
1. **Fase 1 (MVP):** Auth + Verificación de contacto, Adopciones, Perdidos/Encontrados y Mapa con POIs iniciales.
2. **Fase 2:** Panel de Refugios de 1 toque, Perfiles completos de Paseadores con reseñas verificadas y PWA instalable + Push vecinales.
3. **Fase 3:** Reservas/turnos para veterinarias y paseadores, sistema de suscripciones para comercios y analítica de alcance por barrio.
