import { lazy, Suspense, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
  Link,
} from "react-router-dom";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/jetbrains-mono";
import "./styles.css";
import { Provider } from "./state";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const queryClient = new QueryClient();
import { Layout } from "./ui";
import { Home, Detail } from "./Adoptions";
const Services = lazy(() => import("./Services"));
const Walker = lazy(() => import("./Walker"));
const Publish = lazy(() => import("./Publish"));
const Login = lazy(() => import("./Login"));
const Profile = lazy(() => import("./Profile"));
const Shelter = lazy(() => import("./Shelter"));
const titles: Record<string, string> = {
  mascota: "Ficha de mascota",
  servicios: "Mapa de servicios",
  paseador: "Mateo Quiroga",
  publicar: "Publicación rápida",
  perfil: "Mi perfil",
  refugio: "Panel de refugio",
  acceso: "Iniciar sesión y registro",
};
function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title =
      (titles[pathname.split("/")[1]] || "Inicio y adopciones") + " · Huellia";
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <Suspense fallback={<main>Cargando…</main>}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="servicios" element={<Services />} />
          <Route path="perfil" element={<Profile />} />
          <Route path="refugio" element={<Shelter />} />
        </Route>
        <Route path="mascota/:id" element={<Detail key={pathname} />} />
        <Route path="paseador/mateo" element={<Walker />} />
        <Route path="publicar" element={<Publish />} />
        <Route path="acceso" element={<Login />} />
        <Route
          path="*"
          element={
            <main>
              <h1>No encontramos esta página</h1>
              <Link className="link" to="/">
                Volver al inicio
              </Link>
            </main>
          }
        />
      </Routes>
    </Suspense>
  );
}
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <Provider>
        <App />
      </Provider>
    </BrowserRouter>
  </QueryClientProvider>,
);
