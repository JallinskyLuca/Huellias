import { useState } from "react";
import { useApp, img } from "./state";
import { Icon, Favorite, Back, Badge, Modal } from "./ui";
const prices = [
  ["Paseo grupal (1 hora)", "Hasta 4 perros · Seguimiento GPS", "$6.500"],
  [
    "Paseo individual (1 hora)",
    "Ideal perros tímidos o adultos mayores",
    "$8.500",
  ],
  ["Pack semanal (5 paseos)", "Modalidad grupal · Lun a Vie", "$29.000"],
];
const reviews = [
  [
    "Lucía P. · Contrata hace 8 meses",
    "5.0",
    "Mi perro es bastante tímido y Mateo tuvo muchísima paciencia desde el primer día. Siempre puntual y manda foto del paseo.",
  ],
  [
    "Martín R. · Paseo grupal",
    "4.8",
    "Excelente manejo del grupo, nunca lleva más de 4 perros y respeta los horarios.",
  ],
];
export default function Walker() {
  const { data, update, notify } = useApp(),
    [slot, select] = useState(data.booking || "08:00"),
    [confirm, open] = useState(false);
  return (
    <>
      <Back to="/servicios" label="Mapa" title="Paseador verificado">
        <Favorite id="mateo" name="Mateo Quiroga" />
      </Back>
      <main className="narrow">
        <section className="card pad">
          <div className="row">
            <img className="avatar" src={img("mateo")} alt="Mateo Quiroga" />
            <div>
              <h2>
                Mateo Quiroga <Icon name="verified" />
              </h2>
              <small>
                <b className="rating">4.9 ★</b> (38 reseñas) · 5 años de
                experiencia
              </small>
            </div>
          </div>
          <div className="row flow">
            <Badge>3 referencias verificadas</Badge>
            <Badge theme="amber">Máx. 4 perros por grupo</Badge>
          </div>
          <p>
            Paseos responsables con correa larga y descansos con agua fresca.
            Experiencia con perros reactivos y cachorros en socialización.
          </p>
        </section>
        <section className="stack">
          <div className="between">
            <h3>Tarifas publicadas</h3>
            <small>Act. 04/12/2026</small>
          </div>
          <div className="card">
            {prices.map(([name, info, cost]) => (
              <div key={name} className="between price">
                <div>
                  <b>{name}</b>
                  <small>{info}</small>
                </div>
                <code>{cost}</code>
              </div>
            ))}
          </div>
        </section>
        <section className="stack">
          <h3>Zona y disponibilidad</h3>
          <p>Cobertura en Palermo, Colegiales y Botánico · Lun a Sáb</p>
          <div className="slots">
            {["08:00", "10:30", "16:00", "18:00"].map((t) => (
              <button
                className="mono"
                key={t}
                aria-pressed={slot === t}
                onClick={() => select(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </section>
        <section className="stack">
          <h3>Reseñas verificadas</h3>
          {reviews.map(([who, stars, quote]) => (
            <article key={who} className="card pad tight">
              <div className="between">
                <b className="caption">{who}</b>
                <b className="rating">{stars} ★</b>
              </div>
              <p>“{quote}”</p>
            </article>
          ))}
        </section>
        <button className="primary wide" onClick={() => open(true)}>
          {data.booking === slot
            ? "Cancelar solicitud"
            : data.booking
              ? "Cambiar horario"
              : "Solicitar paseo de prueba"}{" "}
          · {slot}
        </button>
        {confirm && (
          <Modal title="Paseo de prueba" close={() => open(false)}>
            <p>Mateo Quiroga · {slot}</p>
            <small>
              Esta solicitud solo se guarda en la demostración. No reserva un
              turno real.
            </small>
            <button
              className="primary"
              onClick={async () => {
                const booking = data.booking === slot ? "" : slot;
                if (!(await update({ booking }))) return;
                open(false);
                notify(
                  booking
                    ? "Solicitud guardada en tu historial."
                    : "Solicitud cancelada.",
                );
              }}
            >
              {data.booking === slot
                ? "Cancelar solicitud"
                : "Confirmar horario"}
            </button>
          </Modal>
        )}
      </main>
    </>
  );
}
