import { useState } from "react";
import { Link } from "react-router-dom";
import { img, useApp } from "./state";
import { Icon, LocationForm, Modal } from "./ui";
const points = [
  {
    kind: "Paseadores",
    icon: "directions_walk",
    color: "#d9822b",
    name: "Mateo Quiroga",
    detail: "Paseador 4.9 ★ · $6.500/h",
    x: 35,
    y: 62,
    legend: "Paseadores verificados",
  },
  {
    kind: "Veterinarias",
    icon: "medical_services",
    color: "#ba1a1a",
    name: "Veterinaria San Martín 24h",
    detail: "Guardia clínica y vacunación · A 600 m",
    x: 64,
    y: 24,
    legend: "Veterinarias y guardias",
  },
  {
    kind: "Pet shops",
    icon: "storefront",
    color: "#8f4e00",
    name: "Mundo Animal",
    detail: "Alimentos y accesorios · A 420 m",
    x: 77,
    y: 55,
    legend: "Pet shops y alimento",
  },
  {
    kind: "Plazas",
    icon: "park",
    color: "#1b6e47",
    name: "Plaza Las Heras",
    detail: "Canil cercado · Parque público",
    x: 18,
    y: 20,
    legend: "Plazas y caniles",
  },
  {
    kind: "Refugios",
    icon: "home_work",
    color: "#1f5e4b",
    name: "Refugio Patitas Unidas",
    detail: "Adopciones y donaciones",
    x: 72,
    y: 76,
    legend: "Refugios de tránsito",
  },
];
export default function Services() {
  const { data } = useApp(),
    [active, filter] = useState("Todos"),
    [selected, pick] = useState<(typeof points)[number]>(),
    [location, open] = useState(false),
    [details, show] = useState(false);
  const visible = points.filter((p) => active === "Todos" || active === p.kind);
  return (
    <main className="services">
      <div>
        <h1>Mapa de servicios</h1>
        <small>
          Veterinarias, paseadores, pet shops, plazas y refugios cerca tuyo
        </small>
      </div>
      <div className="box between">
        <div className="row">
          <Icon name="my_location" />
          <div>
            <b>Ubicación de referencia</b>
            <small>{data.zone}</small>
          </div>
        </div>
        <button className="link" onClick={() => open(true)}>
          Actualizar
        </button>
      </div>
      {location && <LocationForm close={() => open(false)} />}
      <div className="chips">
        {[{ kind: "Todos", icon: "" }, ...points].map((p) => (
          <button
            key={p.kind}
            aria-pressed={active === p.kind}
            onClick={() => {
              filter(p.kind);
              pick(undefined);
            }}
          >
            {p.icon && <Icon name={p.icon} size={15} />}
            {p.kind}
          </button>
        ))}
      </div>
      <div className="split">
        <section className="stack" aria-label="Mapa interactivo de servicios">
          <div className="map">
            <div className="me">
              <span className="circle pin">
                <Icon name="person_pin_circle" />
              </span>
              <b>Vos</b>
            </div>
            {visible.map((p) => (
              <button
                key={p.kind}
                className="circle pin"
                style={{ left: p.x + "%", top: p.y + "%", background: p.color }}
                aria-label={p.name}
                aria-pressed={selected === p}
                onClick={() => pick(p)}
              >
                <Icon name={p.icon} />
              </button>
            ))}
          </div>
          <div className="between box" aria-live="polite">
            {selected ? (
              <>
                <div>
                  <b>{selected.name}</b>
                  <small>{selected.detail}</small>
                </div>
                {selected === points[0] ? (
                  <Link className="link" to="/paseador/mateo">
                    Ver perfil
                  </Link>
                ) : (
                  <button className="link" onClick={() => show(true)}>
                    Ver detalles
                  </button>
                )}
              </>
            ) : (
              <>
                <small>Tocá un ícono del mapa para ver detalles</small>
                <Icon name="touch_app" />
              </>
            )}
          </div>
          <div className="card pad">
            <b className="caption">
              Referencia del mapa — ¿Qué significa cada ícono?
            </b>
            <div className="legend">
              <span className="row">
                <Icon name="person_pin_circle" />
                Tu ubicación actual
              </span>
              {points.map((p) => (
                <span className="row" key={p.kind}>
                  <span style={{ color: p.color }}>
                    <Icon name={p.icon} />
                  </span>
                  {p.legend}
                </span>
              ))}
            </div>
            <small>Mapa ilustrativo de Palermo con servicios de ejemplo.</small>
          </div>
        </section>
        <section className="stack">
          {visible.includes(points[0]) && (
            <>
              <div className="between">
                <h2>Paseadores en tu zona</h2>
                <code>1 disponible</code>
              </div>
              <article className="card pad">
                <div className="between start">
                  <div className="row">
                    <img
                      src={img("mateo")}
                      className="avatar mini"
                      alt="Mateo Quiroga"
                    />
                    <div>
                      <h3>
                        Mateo Quiroga <Icon name="verified" size={16} />
                      </h3>
                      <small>
                        <b className="rating">4.9 ★</b> (38 reseñas) · 5 años de
                        exp.
                      </small>
                    </div>
                  </div>
                  <div>
                    <code>$6.500/h</code>
                    <small>Act. 04/12/2026</small>
                  </div>
                </div>
                <div className="facts">
                  <div className="box">
                    <small>Cobertura y horario</small>
                    <b>Palermo y Colegiales · Lun–Sáb</b>
                  </div>
                  <div className="box">
                    <small>Modalidad</small>
                    <b>Individual o grupal (máx. 4)</b>
                  </div>
                </div>
                <div className="box">
                  <p>
                    “Excelente trato con perros tímidos, siempre manda foto al
                    llegar a la plaza.”
                  </p>
                  <small>— Reseña reciente de Lucía P.</small>
                </div>
                <footer className="line between">
                  <small>3 referencias verificadas</small>
                  <Link className="primary" to="/paseador/mateo">
                    Ver perfil y tarifas
                  </Link>
                </footer>
              </article>
            </>
          )}
          {visible
            .filter(
              (p) => p !== points[0] && (active !== "Todos" || p === points[1]),
            )
            .map((p) => (
              <button
                key={p.kind}
                className="card row service"
                onClick={() => {
                  pick(p);
                  show(true);
                }}
              >
                <span style={{ color: p.color }}>
                  <Icon name={p.icon} size={23} />
                </span>
                <span className="flex">
                  <strong>{p.name}</strong>
                  <small>{p.detail}</small>
                </span>
                <Icon name="chevron_right" />
              </button>
            ))}
        </section>
      </div>
      {details && selected && (
        <Modal title={selected.name} close={() => show(false)}>
          <p>{selected.detail}</p>
          <small>Palermo, CABA · Servicio de ejemplo</small>
          {selected.kind === "Refugios" && (
            <Link className="primary" to="/mascota/rocky">
              Conocer a Rocky
            </Link>
          )}
        </Modal>
      )}
    </main>
  );
}
