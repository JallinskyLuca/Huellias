import { CatalogError, useOnline } from "./catalog";
export function CatalogState({
  loading,
  error,
  cached,
  savedAt,
  retry,
  hasData = false,
}: {
  loading: boolean;
  error: Error | null;
  cached?: boolean;
  savedAt?: number;
  retry: () => void;
  hasData?: boolean;
}) {
  const online = useOnline();
  if (loading && !hasData)
    return (
      <div
        className="catalog-loading"
        role="status"
        aria-label="Cargando catálogo"
      >
        <span>Cargando catálogo…</span>
        <div className="feed" aria-hidden>
          {[0, 1, 2].map((i) => (
            <div className="skeleton" key={i} />
          ))}
        </div>
      </div>
    );
  if (error && !hasData)
    return (
      <section className="box stack" role="alert">
        <h3>
          {error instanceof CatalogError && error.status === 404
            ? "Esta ficha ya no está disponible"
            : online
              ? "No pudimos cargar el catálogo"
              : "Estás sin conexión"}
        </h3>
        <p>
          {online
            ? "Volvé a intentar. Si el problema continúa, probá más tarde."
            : "No hay una copia guardada para esta consulta. Conectate para cargarla."}
        </p>
        <button className="secondary" onClick={retry}>
          Volver a intentar
        </button>
        {error instanceof CatalogError && error.requestId && (
          <small>Referencia de consulta {error.requestId}</small>
        )}
      </section>
    );
  if (hasData && (!online || cached || error))
    return (
      <div className="box between" role="status">
        <div>
          <b>
            {online
              ? "Mostrando una copia guardada"
              : "Sin conexión · Copia guardada"}
          </b>
          <small>
            {savedAt
              ? "Guardada " + new Date(savedAt).toLocaleString("es-AR") + ". "
              : ""}
            La disponibilidad puede haber cambiado.
          </small>
        </div>
        <button className="link" onClick={retry}>
          Actualizar
        </button>
      </div>
    );
  return null;
}
