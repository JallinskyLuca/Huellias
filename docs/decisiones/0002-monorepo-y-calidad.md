# ADR 0002 · Monorepo y herramientas de calidad

**Decisión adoptada para 01.2.** Se usa npm workspaces con un único archivo de dependencias bloqueadas en la raíz. El frontend se trasladó a `apps/web`. La API y los paquetes compartidos se crearán en sus entregas respectivas, cuando exista código que los necesite.

Las dependencias de ejecución de la web y Vite pertenecen a `@huellia/web`. Playwright, TypeScript, ESLint y Prettier se administran desde la raíz. Se preservan los comandos de uso frecuente mediante scripts que delegan al workspace.

Se usa TypeScript 6.0 porque el analizador de typescript-eslint disponible declara compatibilidad con versiones anteriores a 6.1. TypeScript 7, instalado en la demo inicial, no cumple ese contrato. npm valida las dependencias sin forzar conflictos. La compilación y los recorridos verifican la compatibilidad con el código existente.

Prettier mantiene el formato y ESLint detecta errores de JavaScript, TypeScript y Hooks de React. Las referencias de Stitch quedan excluidas porque representan material histórico.

Las pruebas de navegador se ejecutan contra una compilación de producción en un puerto dedicado. Se rechaza reutilizar servidores existentes. GitHub Actions instala Chrome, ejecuta las comprobaciones y conserva evidencia de fallos. Los mismos comandos sirven en una instalación local. La configuración de CI no activa despliegues ni modifica la protección de ramas.

Fuentes consultadas para la implementación

- [npm workspaces](https://docs.npmjs.com/cli/v11/using-npm/workspaces/)
- [Configuración de ESLint](https://eslint.org/docs/latest/use/configure/configuration-files)
- [Playwright en CI](https://playwright.dev/docs/ci-intro)
