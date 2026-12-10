import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "./state";
import { Icon, Badge, Tabs, Modal } from "./ui";
const roles = [
  [
    "person",
    "Usuario / Adoptante",
    "Guardá favoritos, cargá tus mascotas y solicitá adopciones o tránsitos.",
  ],
  [
    "home_work",
    "Refugio o Rescatista",
    "Publicá animales en adopción y gestioná tránsitos (requiere revisión).",
  ],
  [
    "medical_services",
    "Veterinaria o Paseador",
    "Aparecé en el mapa con zona, tarifas, disponibilidad y reseñas.",
  ],
];
export default function Login() {
  const { update, notify } = useApp(),
    go = useNavigate(),
    [tab, set] = useState(0),
    [role, choose] = useState(0),
    [visible, toggle] = useState(false),
    [popup, open] = useState(""),
    [draft, save] = useState({ name: "", zone: "" });
  function enter() {
    if (tab) update(draft);
    go(tab ? ["/perfil", "/refugio", "/servicios"][role] : "/perfil", {
      replace: true,
    });
    notify("Ingresaste a la demostración local.");
  }
  return (
    <main className="login">
      <div className="between">
        <Link className="link" to="/">
          <Icon name="arrow_back" size={16} />
          Volver al inicio
        </Link>
        <Badge theme="gray">Comunidad segura</Badge>
      </div>
      <div className="row">
        <img className="thumb" src="/patitas-192.png" alt="Patitas" />
        <div>
          <h1>Sumate a Patitas</h1>
          <small>Adopciones, tránsito, refugios y servicios locales</small>
        </div>
      </div>
      <Tabs
        labels={["Iniciar sesión", "Crear cuenta"]}
        active={tab}
        onChange={set}
      />
      {tab === 0 ? (
        <section className="card pad">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              enter();
            }}
          >
            <label>
              Correo electrónico
              <span className="field">
                <Icon name="mail" />
                <input
                  type="email"
                  required
                  placeholder="tu@correo.com"
                  autoComplete="off"
                />
              </span>
            </label>
            <div className="stack tight">
              <div className="between">
                <label htmlFor="pass">Contraseña</label>
                <button
                  type="button"
                  className="link"
                  onClick={() => open("Recuperar contraseña")}
                >
                  ¿La olvidaste?
                </button>
              </div>
              <div className="field">
                <Icon name="lock" />
                <input
                  id="pass"
                  type={visible ? "text" : "password"}
                  required
                  autoComplete="off"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  aria-label={
                    visible ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                  onClick={() => toggle(!visible)}
                >
                  <Icon name={visible ? "visibility_off" : "visibility"} />
                </button>
              </div>
            </div>
            <small>
              Demo local. Usá datos ficticios. No se guardan el correo ni la
              contraseña.
            </small>
            <button className="primary">Ingresar a Patitas</button>
          </form>
          <small style={{ textAlign: "center" }}>o continuá con</small>
          <button
            className="secondary wide"
            onClick={() => open("Continuar con Google")}
          >
            <Icon name="passkey" />
            Continuar con Google
          </button>
        </section>
      ) : (
        <section className="card pad">
          <h3>Elegí tu tipo de cuenta</h3>
          {roles.map(([icon, name, info], i) => (
            <button
              key={name}
              className="option"
              aria-pressed={role === i}
              onClick={() => choose(i)}
            >
              <Icon name={icon} size={22} />
              <span>
                {name}
                <small>{info}</small>
              </span>
            </button>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              save({
                name: String(f.get("name")),
                zone: String(f.get("zone")),
              });
              open("Verificar contacto");
            }}
          >
            <label>
              Nombre completo
              <input
                name="name"
                maxLength={45}
                required
                placeholder="Ej. Sofía Martínez"
              />
            </label>
            <label>
              Teléfono / WhatsApp (para verificación)
              <input
                type="tel"
                required
                pattern="[0-9 +\-]{8,22}"
                placeholder="+54 9 11 4567-8900"
              />
            </label>
            <label>
              Zona o barrio
              <input
                name="zone"
                required
                maxLength={45}
                placeholder="Ej. Palermo, CABA"
              />
            </label>
            <div className="box row">
              <Icon name="verified_user" />
              <small>
                En esta demo se simula la verificación por SMS. Usá datos
                ficticios.
              </small>
            </div>
            <button className="primary">
              Crear cuenta y verificar contacto
            </button>
          </form>
        </section>
      )}
      <small style={{ textAlign: "center" }}>
        Tus datos de contacto y domicilio se comparten solo cuando aprobás una
        solicitud.
      </small>
      {popup && (
        <Modal title={popup} close={() => open("")}>
          {tab ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                enter();
              }}
            >
              <label>
                Código de prueba · 123456
                <input
                  required
                  inputMode="numeric"
                  pattern="123456"
                  title="Ingresá 123456"
                  maxLength={6}
                />
              </label>
              <button className="primary">Verificar y continuar</button>
            </form>
          ) : (
            <>
              <p>
                {popup.startsWith("Recuperar")
                  ? "La recuperación por correo requiere el servidor de cuentas. Podés ingresar a la demo con cualquier correo y contraseña ficticios."
                  : "Google no está conectado. Podés explorar Patitas con el perfil de demostración."}
              </p>
              <button className="primary" onClick={enter}>
                Entrar a la demo
              </button>
            </>
          )}
        </Modal>
      )}
    </main>
  );
}
