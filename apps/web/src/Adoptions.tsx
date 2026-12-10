import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useApp, isAlert, type Listing } from "./state";
import { Icon, Favorite, Badge, Back } from "./ui";
const actions = ["Adoptar", "Tránsito", "Perdidos", "Refugios"];
const icons = ["pets", "volunteer_activism", "campaign", "home_work"];
const filters = ["Todos", "Perros", "Gatos", "Tránsito"];
const cta = (p: Listing) =>
  isAlert(p)
    ? "Ayudar"
    : p.type === "transito"
      ? "Ofrecer tránsito"
      : "Solicitar adopción";
function Status({ pet: p }: { pet: Listing }) {
  if (p.status)
    return (
      <Badge theme="gray">
        {["", "Reservada", "Adoptada", "En pausa"][p.status]}
      </Badge>
    );
  if (isAlert(p))
    return (
      <Badge theme="red" icon="campaign">
        {p.type === "perdido" ? "Perdido" : "Encontrado"}
      </Badge>
    );
  if (p.type === "transito")
    return (
      <Badge theme="amber" icon="home">
        Necesita tránsito
      </Badge>
    );
  return p.distance ? (
    <Badge icon="verified">Refugio verificado</Badge>
  ) : (
    <Badge icon="pets">En adopción</Badge>
  );
}
function Card({ pet: p }: { pet: Listing }) {
  const path = "/mascota/" + p.id;
  return (
    <article className="card pet">
      <div className="cover">
        <Link to={path} aria-label={"Ver ficha de " + p.title}>
          <img src={p.photos[0]} alt={p.title} />
        </Link>
        <Favorite id={p.id} name={p.title} />
        <Status pet={p} />
      </div>
      <div className="stack pad">
        <div className="between start">
          <div>
            <h3>
              <Link to={path}>{p.title}</Link>
            </h3>
            <small>{p.source}</small>
          </div>
          <code>{p.distance || p.zone}</code>
        </div>
        <p>{p.description}</p>
        <footer className="between line">
          <small>
            {isAlert(p)
              ? "Alerta vecinal"
              : p.id === "milo"
                ? "Alimento y vet incluidos"
                : "Requiere contacto verificado"}
          </small>
          <Link
            className={p.type === "transito" ? "secondary" : "primary"}
            to={path}
          >
            {cta(p)}
          </Link>
        </footer>
      </div>
    </article>
  );
}
export function Home() {
  const { data } = useApp(),
    [query, set] = useSearchParams(),
    filter = query.get("f") || "Todos",
    lost = filter === "Perdidos";
  const available = data.listings.filter((p) => !p.status),
    alert = available.find(isAlert);
  const pets = available.filter(
    (p) =>
      isAlert(p) === lost &&
      (lost ||
        filter === "Todos" ||
        filter === p.species + "s" ||
        (filter === "Tránsito" && p.type === "transito")),
  );
  function choose(f: string) {
    set(f === "Todos" ? {} : { f }, { replace: true });
  }
  return (
    <main className="home">
      <section aria-label="Acciones rápidas" className="quick">
        {actions.map((a, i) => {
          const inner = (
            <>
              <span className={["green", "amber", "red", "gray"][i]}>
                <Icon name={icons[i]} size={17} />
              </span>
              {a}
            </>
          );
          return i === 3 ? (
            <Link key={a} to="/refugio">
              {inner}
            </Link>
          ) : (
            <button key={a} onClick={() => choose(i ? a : "Todos")}>
              {inner}
            </button>
          );
        })}
      </section>
      {alert && !lost && (
        <section className="alert between red">
          <div className="row start">
            <Icon name="warning" />
            <div>
              <b>
                {alert.type === "perdido" ? "Perdido" : "Encontrado"}
                {alert.id === "toby" ? " hace 2 h" : ""} · {alert.zone}
              </b>
              <p>
                {alert.id !== "toby" && alert.title + " · "}
                {alert.description}
              </p>
            </div>
          </div>
          <Link to={"/mascota/" + alert.id}>Ayudar</Link>
        </section>
      )}
      <section className="stack">
        <div className="between end">
          <div>
            <h1>
              {lost ? "Perdidos y encontrados" : "En adopción cerca tuyo"}
            </h1>
            <small>
              {lost
                ? "Alertas de la comunidad en tu zona"
                : "Refugios y rescatistas verificados en tu zona"}
            </small>
          </div>
          <code>
            {pets.length} {pets.length === 1 ? "activo" : "activos"}
          </code>
        </div>
        <div className="chips">
          {lost ? (
            <>
              <button onClick={() => choose("Todos")}>Ver adopciones</button>
              <Link className="primary" to="/publicar?tipo=perdido">
                Publicar alerta
              </Link>
            </>
          ) : (
            filters.map((f, i) => (
              <button
                key={f}
                onClick={() => choose(f)}
                aria-pressed={filter === f}
              >
                {i > 0 && (
                  <Icon
                    name={["", "pets", "cruelty_free", "home"][i]}
                    size={15}
                  />
                )}
                {f}
              </button>
            ))
          )}
        </div>
        <div className="feed">
          {pets.map((p) => (
            <Card key={p.id} pet={p} />
          ))}
        </div>
        {!pets.length && (
          <p>
            No hay publicaciones para este filtro.{" "}
            <button className="link" onClick={() => choose("Todos")}>
              Ver todas
            </button>
          </p>
        )}
      </section>
    </main>
  );
}
export function Detail() {
  const { id } = useParams(),
    { data, update, notify } = useApp(),
    p = data.listings.find((p) => p.id === id);
  const [photo, select] = useState(0);
  if (!p)
    return (
      <main>
        <Link to="/">Volver al inicio</Link>Publicación no disponible.
      </main>
    );
  const alert = isAlert(p),
    luna = id === "luna",
    request = data.requests.find((r) => r.pet === id && r.id !== "camila");
  const details = luna
    ? [
        ["Tamaño", p.size],
        ["Salud", "Vacunada y castrada"],
        ["Convivencia", "Apta niños y perros"],
        ["Energía", "Media · 2 paseos/día"],
      ]
    : [
        ["Tamaño", p.size],
        ["Zona", p.zone],
      ];
  return (
    <>
      <Back
        title={
          alert
            ? "Alerta vecinal"
            : p.type === "transito"
              ? "Ficha de tránsito"
              : "Ficha de adopción"
        }
      >
        <Favorite id={p.id} name={p.title} />
      </Back>
      <main className="split">
        <section className="stack">
          <div className="cover card">
            <img src={p.photos[photo]} alt={p.title} />
            <Status pet={p} />
          </div>
          {p.photos.length > 1 && (
            <div className="row">
              {p.photos.map((src, i) => (
                <button key={i} onClick={() => select(i)}>
                  <img className="thumb" src={src} alt={"Foto " + (i + 1)} />
                </button>
              ))}
            </div>
          )}
          <div className="between">
            <div>
              <h1>{p.title}</h1>
              <small>
                {luna ? "Hembra mestiza · Refugio Huellitas del Sur" : p.source}
              </small>
            </div>
            <code>{p.distance}</code>
          </div>
          <div className="facts">
            {details.map(([a, b]) => (
              <div className="box" key={a}>
                <small>{a}</small>
                <b>{b}</b>
              </div>
            ))}
          </div>
          <p>
            {luna && p.description.startsWith("Vacunada, castrada")
              ? "Luna fue rescatada hace 3 meses y ya está completamente recuperada. Camina tranquila con pretal, sabe esperar en casa y se lleva muy bien con otros perros en la plaza."
              : p.description}
          </p>
        </section>
        <section className="card stack pad">
          <div className="between">
            <h3>{cta(p)}</h3>
            <Badge>Contacto verificado</Badge>
          </div>
          {p.status !== 0 ? (
            <p>Esta publicación ya no recibe solicitudes.</p>
          ) : request ? (
            <p role="status">
              {request.approved
                ? "Contacto aprobado"
                : "Solicitud guardada en este dispositivo."}
            </p>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const form = new FormData(e.currentTarget);
                const saved = await update({
                  requests: [
                    {
                      id: crypto.randomUUID(),
                      pet: p.id,
                      name: data.name,
                      home: String(form.get("home") || "Aviso vecinal"),
                      message: String(form.get("message")),
                      approved: false,
                    },
                    ...data.requests,
                  ],
                  history: [cta(p) + " · " + p.title, ...data.history],
                });
                if (saved) notify("Solicitud guardada en la demo local.");
              }}
            >
              {!alert && (
                <label>
                  Tipo de vivienda y protecciones
                  <select name="home">
                    <option>Departamento con red / balcón seguro</option>
                    <option>Casa con patio cerrado</option>
                    <option>PH sin patio abierto</option>
                  </select>
                </label>
              )}
              <label>
                {alert
                  ? "¿Dónde y cuándo lo viste?"
                  : "¿Tenés otras mascotas o experiencia previa?"}
                <textarea
                  name="message"
                  required
                  rows={3}
                  placeholder={
                    alert
                      ? "Indicá una zona aproximada y una referencia…"
                      : "Contale brevemente al refugio sobre tu rutina y quiénes viven en casa..."
                  }
                />
              </label>
              <div className="box row start">
                <Icon name="shield" />
                <small>
                  {alert
                    ? "Evitá publicar datos privados."
                    : "Tu teléfono y domicilio se comparten con el refugio solo cuando acepten coordinar la entrevista."}
                </small>
              </div>
              <button className="primary">
                {alert
                  ? "Guardar aviso"
                  : p.type === "transito"
                    ? "Ofrecer tránsito"
                    : "Enviar solicitud de adopción"}
              </button>
              <small>Demostración local. No se envían datos a terceros.</small>
            </form>
          )}
        </section>
      </main>
    </>
  );
}
