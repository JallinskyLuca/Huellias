import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useApp, locate, isAlert } from "./state";
export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <span className="icon" aria-hidden style={{ fontSize: size }}>
      {name}
    </span>
  );
}
export function Favorite({ id, name }: { id: string; name: string }) {
  const {
      data: { favorites },
      update,
    } = useApp(),
    saved = favorites.includes(id);
  return (
    <button
      type="button"
      aria-label={
        (saved ? "Quitar de favoritos a " : "Guardar en favoritos a ") + name
      }
      aria-pressed={saved}
      className="circle favorite"
      onClick={() =>
        update({
          favorites: saved
            ? favorites.filter((item) => item !== id)
            : [...favorites, id],
        })
      }
    >
      {saved ? (
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path
            fill="currentColor"
            d="M9 16.5 7.8 15.4C3.6 11.6 1 9.2 1 6A4.4 4.4 0 0 1 9 3.4 4.4 4.4 0 0 1 17 6C17 9.2 14.4 11.6 10.2 15.4Z"
          />
        </svg>
      ) : (
        <Icon name="favorite" />
      )}
    </button>
  );
}
export function Badge({
  children,
  icon,
  theme = "green",
}: {
  children: ReactNode;
  icon?: string;
  theme?: string;
}) {
  return (
    <span className={"badge " + theme}>
      {icon && <Icon name={icon} size={13} />}
      {children}
    </span>
  );
}
export function Tabs({
  labels,
  active,
  onChange,
}: {
  labels: string[];
  active: number;
  onChange: (id: number) => void;
}) {
  return (
    <div className="tabs">
      {labels.map((s, i) => (
        <button
          type="button"
          key={s}
          aria-pressed={active === i}
          onClick={() => onChange(i)}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="stack pad">
        <div className="between">
          <h2>{title}</h2>
          <button
            type="button"
            className="circle"
            aria-label="Cerrar"
            onClick={close}
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function LocationForm({ close }: { close: () => void }) {
  const { data, update } = useApp(),
    [zone, set] = useState(data.zone),
    [error, fail] = useState("");
  return (
    <Modal title="Tu zona" close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          update({ zone: zone.trim() });
          close();
        }}
      >
        <label>
          Barrio o localidad
          <input
            value={zone}
            onChange={(e) => set(e.target.value)}
            required
            pattern=".*\S.*"
            maxLength={45}
          />
        </label>
        <button
          type="button"
          className="secondary"
          onClick={() => {
            fail("Buscando tu zona…");
            locate((z) => {
              set(z);
              fail("Confirmá el barrio aproximado.");
            }, fail);
          }}
        >
          <Icon name="my_location" />
          Activar mi ubicación
        </button>
        <small role="status">
          {error || "Las distancias y los servicios del mapa son de ejemplo."}
        </small>
        <button className="primary">Guardar zona</button>
      </form>
    </Modal>
  );
}
export function Back({
  title,
  to = "/",
  label = "Volver",
  children,
}: {
  title: string;
  to?: string;
  label?: string;
  children?: ReactNode;
}) {
  const go = useNavigate();
  return (
    <header className="top">
      <div className="between wrap">
        <button
          className="link"
          onClick={() => (window.history.state?.idx > 0 ? go(-1) : go(to))}
        >
          <Icon name="arrow_back" size={16} />
          {label}
        </button>
        <strong>{title}</strong>
        {children}
      </div>
    </header>
  );
}
const nav = [
  ["/", "pets", "Inicio"],
  ["/servicios", "map", "Servicios"],
  ["/publicar", "add_circle", "Publicar"],
  ["/perfil", "person", "Perfil"],
];
export function Layout() {
  const { pathname } = useLocation(),
    profile = pathname === "/perfil",
    shelter = pathname === "/refugio";
  const { data } = useApp(),
    [popup, open] = useState("");
  useEffect(() => {
    open("");
  }, [pathname]);
  return (
    <>
      <header className="top">
        <div className="between wrap">
          <button
            className="brand row"
            onClick={() => open("location")}
            aria-label={"Cambiar zona, " + data.zone}
          >
            <img src="/huellia-192.png" alt="Logo Huellia" />
            <span>
              <b>Huellia</b>
              <small>
                <Icon name="location_on" size={13} />
                {data.zone}
              </small>
            </span>
          </button>
          <nav aria-label="Navegación principal">
            {(shelter
              ? [...nav.slice(0, 3), ["/refugio", "home_work", "Refugio"]]
              : nav
            ).map(([path, icon, text]) => (
              <NavLink to={path} key={path}>
                <Icon name={icon} />
                {text}
              </NavLink>
            ))}
          </nav>
          <button
            type="button"
            className="circle"
            aria-label={profile ? "Configuración" : "Notificaciones"}
            onClick={() => open(profile ? "settings" : "alerts")}
          >
            <Icon name={profile ? "settings" : "notifications"} />
          </button>
        </div>
      </header>
      <Outlet />
      {popup === "location" && <LocationForm close={() => open("")} />}
      {popup === "alerts" && (
        <Modal title="Notificaciones" close={() => open("")}>
          {data.listings
            .filter((p) => isAlert(p) && !p.status)
            .map((p) => (
              <Link className="box row" key={p.id} to={"/mascota/" + p.id}>
                <Icon name="campaign" />
                {p.title} · {p.zone}
              </Link>
            ))}
          {data.requests
            .filter((r) => r.approved && r.id !== "camila")
            .map((r) => (
              <p key={r.id}>
                Contacto aprobado para{" "}
                {r.petTitle ?? data.listings.find((p) => p.id === r.pet)?.title}
              </p>
            ))}
          <Link className="link" to="/perfil?tab=2" onClick={() => open("")}>
            Ver historial
          </Link>
        </Modal>
      )}
      {popup === "settings" && (
        <Modal title="Configuración" close={() => open("")}>
          <button className="secondary" onClick={() => open("location")}>
            Cambiar zona
          </button>
          <Link className="secondary" to="/refugio">
            Panel de refugio
          </Link>
          <Link className="primary" to="/acceso">
            Iniciar sesión o crear cuenta
          </Link>
          <small>
            Estás usando una demostración local. Los cambios se guardan en este
            navegador.
          </small>
        </Modal>
      )}
    </>
  );
}
