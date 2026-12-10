# ADR 0001 · Identidad y datos existentes

**Decisión adoptada en 01.1.** La marca es Huellia y el repositorio de GitHub es JallinskyLuca/Huellias. Se mantiene el nombre Patitas en la documentación histórica y en el nombre ficticio del refugio Patitas Unidas.

El navegador identifica los datos por origen y clave. Se mantienen `patitas:demo:1` en IndexedDB y `patitas:demo:1:favorites` en localStorage para evitar perder los ejemplos de quienes ya probaron la aplicación. Esto solo conserva datos en el mismo dispositivo, navegador, protocolo, host y puerto.

Cuando se incorpore la API, los datos de demostración no deben convertirse automáticamente en perfiles verificados, solicitudes reales o publicaciones públicas.
