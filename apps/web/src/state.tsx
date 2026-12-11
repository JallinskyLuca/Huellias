import {
  createContext,
  useContext,
  useRef,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { get, set } from "idb-keyval";

export type Listing = {
  id: string;
  title: string;
  species: string;
  type: "adopcion" | "transito" | "perdido" | "encontrado";
  photos: string[];
  description: string;
  source: string;
  distance?: string;
  zone: string;
  size: string;
  status: number;
  edited?: boolean;
  catalogId?: string;
  isDemo?: boolean;
};
export const img = (id: string) => "/images/" + id + ".webp";
const seed: Listing[] = [
  {
    id: "luna",
    title: "Luna · 2 años",
    species: "Perro",
    type: "adopcion",
    photos: [img("luna")],
    description:
      "Vacunada, castrada y muy dócil con chicos y otros perros. Se adapta bien a departamento.",
    source: "Refugio Huellitas del Sur · Hembra mediana",
    distance: "1.4 km",
    zone: "Palermo",
    size: "Mediano · 14 kg",
    status: 0,
  },
  {
    id: "milo",
    title: "Milo · 8 meses",
    species: "Gato",
    type: "transito",
    photos: [img("milo")],
    description:
      "Tranquilo y cariñoso, usa piedritas. Buscamos hogar definitivo o tránsito por 3 semanas con alimento cubierto.",
    source: "Rescatista Clara Gómez · Macho",
    distance: "850 m",
    zone: "Palermo",
    size: "Chico",
    status: 0,
  },
  {
    id: "rocky",
    title: "Rocky · 5 meses",
    species: "Perro",
    type: "adopcion",
    photos: [img("rocky")],
    description:
      "Juguetón y curioso, ya tiene primeras vacunas y desparasitación al día.",
    source: "Refugio Patitas Unidas · Cachorro",
    distance: "2.1 km",
    zone: "Villa Crespo",
    size: "Chico",
    status: 0,
  },
  {
    id: "toby",
    title: "Toby",
    species: "Perro",
    type: "perdido",
    photos: [img("toby")],
    description:
      "Toby, beagle tricolor con collar azul. Visto cerca de Av. Corrientes.",
    source: "Alerta vecinal",
    zone: "Villa Crespo",
    size: "Mediano",
    status: 0,
  },
];
export const isAlert = (p: Listing) =>
  p.type === "perdido" || p.type === "encontrado";
export const initial = {
  name: "Sofía Martínez",
  zone: "Palermo, CABA",
  favorites: ["milo", "mateo"],
  listings: seed,
  pets: [
    {
      name: "Simón · 4 años",
      info: "Mestizo · Vacunas y antirrábica al día",
      image: img("luna"),
    },
  ],
  requests: [
    {
      id: "camila",
      pet: "luna",
      petTitle: undefined as string | undefined,
      name: "Camila Vega",
      home: "Departamento con balcón · Trabaja remoto",
      message:
        "Tuve perro 12 años y busco una compañera tranquila para pasear por Parque Centenario.",
      approved: false,
    },
  ],
  history: [
    "Traslado solidario · Palermo → Caballito",
    "Tránsito temporal · Nina (cachorra)",
  ],
  reports: [] as string[],
  booking: "",
  foster: true,
};
type Data = typeof initial;
type Store = {
  data: Data;
  update: (patch: Partial<Data>) => Promise<boolean>;
  notify: (message: string) => void;
};
const Context = createContext<Store | null>(null);
export const useApp = () => useContext(Context)!;
const key = "patitas:demo:1";
const favoriteKey = key + ":favorites";
export function Provider({ children }: { children: ReactNode }) {
  const [data, change] = useState<Data>(initial);
  const current = useRef(initial);
  const [ready, load] = useState(false);
  const [notice, notify] = useState("");
  useEffect(() => {
    get<Data>(key)
      .then((saved) => {
        const snapshot = saved ?? initial;
        const fastFavorites = localStorage.getItem(favoriteKey);
        current.current = fastFavorites
          ? { ...snapshot, favorites: JSON.parse(fastFavorites) }
          : snapshot;
        change(current.current);
      })
      .catch(() => notify("No se pudo leer el almacenamiento local."))
      .finally(() => load(true));
  }, []);
  async function update(patch: Partial<Data>) {
    current.current = { ...current.current, ...patch };
    // Keep a heart tap durable even when the tab closes immediately.
    if (patch.favorites) {
      try {
        localStorage.setItem(favoriteKey, JSON.stringify(patch.favorites));
        if (Object.keys(patch).length === 1) {
          change(current.current);
          return true;
        }
      } catch {
        // Fall through to IndexedDB in restricted browsing contexts.
      }
    }
    try {
      await set(key, current.current);
      change(current.current);
      return true;
    } catch {
      notify("No se pudieron guardar los cambios en este dispositivo.");
      return false;
    }
  }
  useEffect(() => {
    if (notice) {
      const timer = setTimeout(() => notify(""), 3800);
      return () => clearTimeout(timer);
    }
  }, [notice]);
  return (
    <Context.Provider
      value={{
        data,
        update,
        notify,
      }}
    >
      {ready && children}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </Context.Provider>
  );
}
export async function resizePhoto(file: File) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL("image/webp", 0.83);
}
export function locate(
  done: (zone: string) => void,
  fail: (message: string) => void,
) {
  const manual = () =>
    fail("No pudimos detectar el barrio. Ingresalo manualmente.");
  if (!navigator.geolocation) return manual();
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      const zones: [string, number, number][] = [
        ["Palermo", -34.588, -58.425],
        ["Villa Crespo", -34.599, -58.441],
        ["Colegiales", -34.574, -58.448],
        ["Recoleta", -34.589, -58.397],
        ["Belgrano", -34.563, -58.456],
        ["Caballito", -34.618, -58.442],
        ["Almagro", -34.608, -58.421],
      ];
      const nearest = zones
        .map(([name, lat, lng]) => ({
          name,
          d: Math.hypot(coords.latitude - lat, (coords.longitude - lng) * 0.83),
        }))
        .sort((a, b) => a.d - b.d)[0];
      if (nearest.d > 0.016 || coords.accuracy > 2000) return manual();
      done(nearest.name + ", CABA");
    },
    manual,
    { timeout: 8000 },
  );
}
