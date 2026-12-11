import { useState } from "react";
import { Link } from "react-router-dom";
import { useApp, isAlert } from "./state";
import { Icon, Badge, Tabs, Modal } from "./ui";
export default function Shelter() {
  const { data, update, notify } = useApp(),
    [tab, set] = useState(0),
    [view, open] = useState("");
  const posts = data.listings.filter((p) => p.id !== "toby" && p.id !== "milo");
  const totals = [
    posts.filter((p) => p.type === "adopcion" && !p.status).length,
    data.listings.filter((p) => p.type === "transito" && !p.status).length,
    data.requests.filter((r) => !r.approved).length,
  ];
  return (
    <main className="dashboard">
      <div className="box">
        <b>Panel de demostración local</b>
        <small>
          Los cambios de estado y las solicitudes se guardan en este
          dispositivo. No modifican las fichas del catálogo.
        </small>
      </div>
      <section className="card pad">
        <div className="between">
          <div>
            <h2>
              Huellitas del Sur <Icon name="verified" size={16} />
            </h2>
            <small>Gestión rápida de adopciones y tránsitos</small>
          </div>
          <Link className="primary" to="/publicar">
            <Icon name="add" size={16} />
            Publicar
          </Link>
        </div>
        <div className="stats line">
          {totals.map((n, i) => (
            <button key={i} onClick={() => set([0, 2, 1][i])}>
              <h3>{n}</h3>
              <small>{["En adopción", "En tránsito", "Solicitudes"][i]}</small>
            </button>
          ))}
        </div>
      </section>
      <Tabs
        labels={["Publicados", "Solicitudes", "Tránsitos"]}
        active={tab}
        onChange={set}
      />
      {tab === 0 ? (
        <section className="stack">
          <div className="between">
            <h3>Actualización rápida</h3>
            <small>Tocá el estado para cambiar</small>
          </div>
          {posts.map((p) => {
            const n = data.requests.filter((r) => r.pet === p.id).length;
            return (
              <article key={p.id} className="card pad">
                <div className="row">
                  <img className="thumb" src={p.photos[0]} alt={p.title} />
                  <div className="flex">
                    <strong>
                      <Link to={"/mascota/" + p.id}>{p.title}</Link>
                    </strong>
                    <small>
                      Actualizado{" "}
                      {p.id === "luna" && !p.edited ? "hace 2 días" : "hoy"} ·{" "}
                      {n} {n === 1 ? "postulante" : "postulantes"}
                    </small>
                  </div>
                  <Link
                    className="circle"
                    to={"/publicar?editar=" + p.id}
                    aria-label={"Editar " + p.title}
                  >
                    <Icon name="edit" />
                  </Link>
                </div>
                <div className="row flow">
                  {(isAlert(p)
                    ? ["Activa", "En revisión", "Resuelta", "Pausar"]
                    : p.type === "transito"
                      ? ["En tránsito", "Reservado", "Resuelto", "Pausar"]
                      : [
                          "En adopción",
                          p.id === "luna" ? "Reservada" : "Reservado",
                          p.id === "luna" ? "Adoptada" : "Adoptado",
                          "Pausar",
                        ]
                  ).map((s, i) => (
                    <button
                      key={s}
                      aria-pressed={p.status === i}
                      className={
                        "badge " + (p.status === i ? "green" : "neutral")
                      }
                      onClick={() => {
                        update({
                          listings: data.listings.map((item) =>
                            item.id === p.id
                              ? { ...item, status: i, edited: true }
                              : item,
                          ),
                        });
                        notify("Estado actualizado.");
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </article>
            );
          })}
        </section>
      ) : tab === 1 ? (
        <section className="stack">
          <h3>Solicitudes recibidas</h3>
          {data.requests.map((r) => (
            <article key={r.id} className="card pad">
              <div className="between">
                <div>
                  <strong>
                    {r.name} · Por{" "}
                    {
                      (
                        r.petTitle ??
                        data.listings.find((p) => p.id === r.pet)?.title
                      )?.split(" ·")[0]
                    }
                  </strong>
                  <small>{r.home}</small>
                </div>
                <Badge>Contacto verificado</Badge>
              </div>
              <p>“{r.message}”</p>
              <div className="between line">
                <button className="secondary" onClick={() => open(r.id)}>
                  Ver cuestionario
                </button>
                <button
                  className="primary"
                  disabled={r.approved}
                  onClick={() => {
                    update({
                      requests: data.requests.map((q) =>
                        r.id === q.id ? { ...q, approved: true } : q,
                      ),
                    });
                    notify(
                      "Aprobación local. No se compartieron datos personales.",
                    );
                  }}
                >
                  {r.approved ? "Aprobado" : "Aprobar contacto"}
                </button>
              </div>
              {view === r.id && (
                <Modal
                  title={"Cuestionario de " + r.name}
                  close={() => open("")}
                >
                  <b>{r.home}</b>
                  <p>{r.message}</p>
                  <small>
                    El contacto real se mantiene privado en la demo.
                  </small>
                </Modal>
              )}
            </article>
          ))}
        </section>
      ) : (
        <section className="stack">
          <div className="box row">
            <Icon name="lock" />
            <small>
              Los domicilios de hogares de tránsito están cifrados y solo son
              visibles para coordinadores autorizados.
            </small>
          </div>
          <article className="card between service">
            <div>
              <strong>
                {data.name} · Zona {data.zone}
              </strong>
              <small>Disponible para tránsito de gatos o cachorros</small>
            </div>
            <button
              aria-pressed={data.foster}
              className={"badge " + (data.foster ? "green" : "gray")}
              onClick={() => update({ foster: !data.foster })}
            >
              {data.foster ? "Activo" : "Pausado"}
            </button>
          </article>
          {data.listings
            .filter((p) => p.type === "transito" && !p.status)
            .map((p) => (
              <Link
                className="card between service"
                key={p.id}
                to={"/mascota/" + p.id}
              >
                {p.title}
                <Icon name="chevron_right" />
              </Link>
            ))}
        </section>
      )}
      <Link className="link" to="/perfil">
        <Icon name="person" />
        Ir a mi perfil
      </Link>
    </main>
  );
}
