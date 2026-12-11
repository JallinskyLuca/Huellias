import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { img, useApp, resizePhoto } from "./state";
import { Icon, Favorite, Badge, Modal, Tabs } from "./ui";
import {
  useCatalogItem,
  asListing,
  legacyIds,
  CatalogError,
  useOnline,
} from "./catalog";
function CatalogFavorite({ id }: { id: string }) {
  const query = useCatalogItem(id, true),
    online = useOnline();
  const removed =
    query.error instanceof CatalogError && query.error.status === 404;
  const pet = !removed && query.data ? asListing(query.data.value) : undefined;
  const name = pet?.title ?? "Ficha guardada";
  return (
    <article className="card between service">
      <Link className="row flex" to={"/mascota/" + id}>
        <img
          className="thumb"
          src={pet?.photos[0] ?? "/huellia-192.png"}
          alt=""
        />
        <div>
          <strong>{name}</strong>
          <small>
            {pet?.source ??
              (query.isPending
                ? "Cargando ficha…"
                : removed
                  ? "La ficha ya no está disponible"
                  : "No se pudo actualizar la ficha")}
          </small>
          {pet && (!online || query.data?.cached) && (
            <Badge theme="amber">Copia guardada</Badge>
          )}
        </div>
      </Link>
      <Favorite id={id} name={name} />
    </article>
  );
}
export default function Profile() {
  const { data, update, notify } = useApp(),
    [query, set] = useSearchParams(),
    [popup, open] = useState(""),
    [index, pick] = useState(-1),
    [busy, loading] = useState(false);
  const tab = Number(query.get("tab")) || 0,
    pet = data.pets[index],
    close = () => open("");
  const history = [
    ...(data.booking
      ? ["Paseo de prueba · Mateo Quiroga · " + data.booking]
      : []),
    ...data.history,
  ];
  return (
    <main className="dashboard">
      <section className="card pad">
        <div className="row">
          <img className="avatar" src={img("sofia")} alt="Perfil" />
          <div>
            <h2>
              {data.name} <Icon name="verified" size={16} />
            </h2>
            <small>
              @
              {data.name
                .normalize("NFD")
                .replace(/[^a-zA-Z0-9]/g, "")
                .toLowerCase()}{" "}
              · {data.zone}
            </small>
          </div>
        </div>
        <div className="row flow">
          <Badge icon="check_circle">Contacto verificado</Badge>
          {data.foster && (
            <Badge theme="amber" icon="home">
              Hogar de tránsito activo
            </Badge>
          )}
        </div>
        <div className="stats line">
          {[data.pets.length, data.favorites.length, history.length].map(
            (n, i) => (
              <button
                key={i}
                onClick={() => set({ tab: String(i) }, { replace: true })}
              >
                <h3>{n}</h3>
                <small>
                  {[n === 1 ? "Mascota" : "Mascotas", "Favoritos", "Ayudas"][i]}
                </small>
              </button>
            ),
          )}
        </div>
      </section>
      <Tabs
        labels={["Mis mascotas", "Favoritos", "Historial"]}
        active={tab}
        onChange={(i) => set({ tab: String(i) }, { replace: true })}
      />
      {tab === 0 ? (
        <section className="stack">
          <div className="between">
            <h3>Tus mascotas cargadas</h3>
            <button
              className="link"
              onClick={() => {
                pick(-1);
                open("pet");
              }}
            >
              <Icon name="add" size={16} />
              Cargar mascota
            </button>
          </div>
          {data.pets.map((p, i) => (
            <button
              key={i}
              className="card service row"
              onClick={() => {
                pick(i);
                open("pet");
              }}
            >
              <img className="thumb" src={p.image} alt={p.name} />
              <span className="flex">
                <strong>{p.name}</strong>
                <small>{p.info}</small>
                <Badge>Ficha médica actualizada</Badge>
              </span>
              <Icon name="chevron_right" />
            </button>
          ))}
        </section>
      ) : tab === 1 ? (
        <section className="stack">
          <h3>Guardados en favoritos</h3>
          {!data.favorites.length && (
            <Link className="link" to="/">
              Explorar mascotas en adopción
            </Link>
          )}
          {data.favorites.map((id) => {
            if (
              legacyIds[id] ||
              (id !== "mateo" && !data.listings.some((p) => p.id === id))
            )
              return <CatalogFavorite key={id} id={id} />;
            const p = data.listings.find((p) => p.id === id),
              name = p?.title || "Mateo Quiroga";
            return (
              <article className="card between service" key={id}>
                <Link
                  className="row flex"
                  to={p ? "/mascota/" + p.id : "/paseador/mateo"}
                >
                  <img
                    className={p ? "thumb" : "avatar"}
                    src={p?.photos[0] || img("mateo")}
                    alt=""
                  />
                  <div>
                    <strong>{name}</strong>
                    <small>
                      {id === "milo"
                        ? "Gato en tránsito · A 850 m"
                        : p?.source || "Paseador verificado · $6.500/h"}
                    </small>
                  </div>
                </Link>
                <Favorite id={id} name={name} />
              </article>
            );
          })}
        </section>
      ) : (
        <section className="stack">
          <h3>Historial de participación</h3>
          {history.map((item, i) => (
            <article key={i} className="card between service">
              <div>
                <b>{item}</b>
                <small>
                  {item.startsWith("Traslado")
                    ? "Refugio Huellitas del Sur · 18/11/2026"
                    : item.startsWith("Tránsito temporal")
                      ? "Adoptada el 02/10/2026"
                      : "Solicitud local"}
                </small>
              </div>
              {item.startsWith("Paseo") ? (
                <Link className="link" to="/paseador/mateo">
                  Ver paseo
                </Link>
              ) : (
                <Badge>
                  {item.startsWith("Traslado")
                    ? "Completado"
                    : item.startsWith("Tránsito temporal")
                      ? "Adoptada"
                      : "Guardado"}
                </Badge>
              )}
            </article>
          ))}
        </section>
      )}
      <section className="box between">
        <div>
          <b>Privacidad y moderación</b>
          <small>Tu domicilio exacto está oculto para otros usuarios.</small>
        </div>
        <button className="link danger" onClick={() => open("report")}>
          Denunciar abuso
        </button>
      </section>
      <div className="between">
        <Link className="link" to="/acceso">
          Iniciar sesión o crear cuenta
        </Link>
        <Link className="link" to="/refugio">
          Panel de refugio
        </Link>
      </div>
      {popup === "pet" && (
        <Modal title={pet ? "Ficha médica" : "Cargar mascota"} close={close}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                file = f.get("file") as File;
              loading(true);
              try {
                const item = {
                  name: String(f.get("name")),
                  info: String(f.get("info")),
                  image: file.size
                    ? await resizePhoto(file)
                    : pet?.image || "/huellia-192.png",
                };
                update({
                  pets: pet
                    ? data.pets.map((p, i) => (i === index ? item : p))
                    : [...data.pets, item],
                });
                close();
                notify("Ficha guardada.");
              } catch {
                notify("No pudimos leer la foto.");
              } finally {
                loading(false);
              }
            }}
          >
            <label>
              Nombre y edad
              <input
                required
                name="name"
                defaultValue={pet?.name}
                maxLength={55}
              />
            </label>
            <label>
              Raza, vacunas y cuidados
              <textarea
                required
                name="info"
                defaultValue={pet?.info}
                rows={3}
              />
            </label>
            <label>
              Foto
              <input type="file" name="file" accept="image/*" />
            </label>
            <button className="primary" disabled={busy}>
              Guardar ficha
            </button>
          </form>
        </Modal>
      )}
      {popup === "report" && (
        <Modal title="Denunciar abuso" close={close}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              update({
                reports: [
                  ...data.reports,
                  String(new FormData(e.currentTarget).get("report")),
                ],
              });
              close();
              notify("Borrador guardado. No se envió a moderación.");
            }}
          >
            <label>
              ¿Qué pasó?
              <textarea name="report" required rows={4} />
            </label>
            <small>
              En esta demo solo podés guardar un borrador local. Evitá incluir
              información privada.
            </small>
            <button className="primary">Guardar borrador</button>
          </form>
        </Modal>
      )}
    </main>
  );
}
