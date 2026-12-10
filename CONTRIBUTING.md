# Desarrollo de Huellia

Instalá Node.js 24 y npm 11. Ejecutá todos los comandos desde la raíz. El único archivo de dependencias bloqueadas es `package-lock.json`.

```sh
npm ci
npm run dev
```

La web vive en `apps/web`. npm workspaces permite agregar la API y bibliotecas compartidas cuando se implementen. Cada aplicación declara sus propias dependencias. Las herramientas comunes se instalan en la raíz.

## Comandos de calidad

| Comando                | Resultado                                              |
| ---------------------- | ------------------------------------------------------ |
| `npm run lint`         | Reglas de JavaScript, TypeScript y Hooks de React      |
| `npm run format`       | Aplica Prettier al código y la documentación mantenida |
| `npm run format:check` | Comprueba el formato sin editar archivos               |
| `npm run typecheck`    | Valida los tipos de los workspaces                     |
| `npm run check`        | Lint, formato y compilación                            |
| `npm test`             | Prueba con Chrome la última compilación                |
| `npm run preview`      | Sirve la web compilada                                 |

Para ejecutar los recorridos, instalá Google Chrome o ejecutá `npx playwright install chrome`. Primero compilá con `npm run build`. Playwright inicia su servidor de producción y rechaza reutilizar uno existente para evitar probar una compilación o aplicación equivocada. Los resultados y las trazas de fallos quedan en `apps/web/test-results/`.

En GitHub Actions se instala desde cero con `npm ci` y se ejecuta la misma comprobación seguida de los recorridos. Se publica evidencia si hay fallos. El workflow dispone de permiso de lectura y no despliega la aplicación.

## Entregas

Creá una rama `feature/nombre` o `fix/nombre` desde `main`. Mantené cada cambio dentro del alcance de una entrega. Prepará un pull request con el comportamiento final, pruebas, documentación y limitaciones. El responsable valida antes de integrar la entrega. La etiqueta v0.2.0 corresponde al cierre de toda la etapa 01.

Las referencias históricas de `design/stitch` se conservan sin aplicarles el formato automático. Actualizá las decisiones de arquitectura cuando cambien la estructura o los contratos del proyecto.
