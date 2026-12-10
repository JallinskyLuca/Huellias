import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useApp, resizePhoto, locate, isAlert, type Listing } from "./state";
import { Icon, Back, Tabs } from "./ui";
const labels = [
  "Nombre del animal y edad aproximada",
  "Nombre del animal o seña principal",
  "Qué necesitás (tránsito, traslado o insumo)",
];
export default function Publish() {
  const { data, update, notify } = useApp(),
    go = useNavigate(),
    [query] = useSearchParams();
  const edit = data.listings.find((p) => p.id === query.get("editar"));
  const [type, choose] = useState(
    (edit && isAlert(edit)) || query.get("tipo") === "perdido"
      ? 1
      : edit?.type === "transito"
        ? 2
        : 0,
  );
  const [found, toggle] = useState(edit?.type === "encontrado" ? 1 : 0),
    [photos, setPhotos] = useState(edit?.photos || []),
    [busy, loading] = useState(false),
    [zone, setZone] = useState(edit?.zone || ""),
    [error, fail] = useState("");
  return (
    <>
      <Back
        label="Cancelar"
        title={edit ? "Editar publicación" : "Publicación rápida"}
      >
        <small>1 min</small>
      </Back>
      <main className="narrow">
        <section className="stack">
          <b className="caption">¿Qué querés publicar?</b>
          <div className="options">
            {["En adopción", "Perdido", "Tránsito / Ayuda"].map((t, i) => (
              <button
                key={t}
                className="option"
                aria-pressed={type === i}
                onClick={() => choose(i)}
              >
                <Icon name={["pets", "campaign", "volunteer_activism"][i]} />
                {t}
              </button>
            ))}
          </div>
          {type === 1 && (
            <Tabs
              labels={["Perdido", "Encontrado"]}
              active={found}
              onChange={toggle}
            />
          )}
        </section>
        <section className="stack tight">
          <b className="caption">Fotos del animal</b>
          <label className="upload">
            <span className="circle">
              <Icon name="add_a_photo" />
            </span>
            {busy ? "Preparando fotos…" : "Subir hasta 4 fotos"}
            <small>Sacá una foto o elegí de tu galería</small>
            <input
              aria-label="Subir fotos"
              type="file"
              multiple
              accept="image/*"
              disabled={busy || photos.length >= 4}
              onChange={async (e) => {
                const files = Array.from(e.target.files || []);
                e.target.value = "";
                loading(true);
                try {
                  if (files.length + photos.length > 4)
                    notify("Podés subir hasta 4 fotos.");
                  const images = await Promise.all(
                    files.slice(0, 4 - photos.length).map(resizePhoto),
                  );
                  setPhotos((old) => [...old, ...images]);
                  fail("");
                } catch {
                  fail("No pudimos leer la imagen. Probá con otra foto.");
                } finally {
                  loading(false);
                }
              }}
            />
          </label>
          <div className="row photos flow">
            {photos.map((src, i) => (
              <button
                key={i}
                aria-label={"Quitar foto " + (i + 1)}
                onClick={() => setPhotos(photos.filter((_, j) => i !== j))}
              >
                <img className="thumb" src={src} alt="" />
                <Icon name="close" />
              </button>
            ))}
          </div>
        </section>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget),
              field = (name: string) => String(f.get(name)).trim();
            if (!photos.length)
              return fail("Agregá al menos una foto del animal.");
            if (!zone.trim() || !field("title") || !field("description"))
              return fail("Completá todos los campos.");
            const area = zone
              .trim()
              .split(",")[0]
              .replace(/\s+\d{3,}.*$/, "")
              .trim();
            if (!area || /\d{3,}/.test(area))
              return fail(
                "Ingresá solo el barrio, sin altura ni dirección exacta.",
              );
            const item: Listing = {
              id: edit?.id || crypto.randomUUID(),
              status: edit?.status || 0,
              title: field("title"),
              species: field("species"),
              size: field("size"),
              description: field("description"),
              photos,
              zone: area,
              source: edit?.distance ? edit.source : data.name + " · " + area,
              distance: edit?.distance,
              type:
                type === 1
                  ? found
                    ? "encontrado"
                    : "perdido"
                  : type === 2
                    ? "transito"
                    : "adopcion",
              edited: true,
            };
            const saved = await update({
              listings: edit
                ? data.listings.map((p) => (p.id === edit.id ? item : p))
                : [item, ...data.listings],
            });
            if (!saved) return;
            notify("Publicación guardada en este navegador.");
            go(edit ? "/refugio" : isAlert(item) ? "/?f=Perdidos" : "/", {
              replace: true,
            });
          }}
        >
          <label>
            {labels[type]}
            <input
              name="title"
              required
              maxLength={70}
              defaultValue={edit?.title}
              placeholder="Ej. Lola · 1 año"
            />
          </label>
          <div className="facts">
            <label>
              Especie
              <select name="species" defaultValue={edit?.species}>
                <option>Perro</option>
                <option>Gato</option>
                <option>Otro</option>
              </select>
            </label>
            <label>
              Tamaño
              <select name="size" defaultValue={edit?.size.split(" ·")[0]}>
                <option>Chico</option>
                <option>Mediano</option>
                <option>Grande</option>
              </select>
            </label>
          </div>
          <div className="stack tight">
            <div className="between">
              <label htmlFor="area">Zona o última ubicación</label>
              <button
                type="button"
                className="link"
                onClick={() => locate(setZone, notify)}
              >
                <Icon name="my_location" size={14} />
                Usar GPS
              </button>
            </div>
            <input
              id="area"
              required
              maxLength={60}
              placeholder="Ej. Palermo, cerca de Plaza Güemes"
              value={zone}
              onChange={(e) => setZone(e.target.value)}
            />
          </div>
          <label>
            Datos clave
            <textarea
              name="description"
              required
              rows={3}
              maxLength={800}
              defaultValue={edit?.description}
              placeholder="Vacunas, castración, carácter o detalles del collar si está perdido..."
            />
          </label>
          <label className="box between">
            <span className="row">
              <Icon name="visibility_off" />
              <span>
                Ocultar domicilio exacto
                <small>
                  Mostrá solo el barrio para proteger el hogar de tránsito.
                </small>
              </span>
            </span>
            <input
              type="checkbox"
              defaultChecked
              required
              aria-label="Ocultar domicilio exacto"
            />
          </label>
          {error && (
            <p className="danger" role="alert">
              {error}
            </p>
          )}
          <button className="primary" disabled={busy}>
            {edit ? "Guardar cambios" : "Publicar en Huellia"}
          </button>
          <small>
            Demostración local. La publicación se guarda solo en este
            dispositivo.
          </small>
        </form>
      </main>
    </>
  );
}
