import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./styles/index.scss";
import App from "./App.tsx";

// iOS Safari only applies :active (the press effect) once the page listens for touches
document.addEventListener("touchstart", () => {}, { passive: true });

// Past seasons don't change during a visit, so fetched data is kept and never refetched
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: Infinity,
      gcTime: Infinity,
      retry: 1,
    },
  },
});

// One route for the whole app, whose own Routes match the pages; a data router
// is what lets links crossfade between pages
const router = createBrowserRouter([{ path: "*", element: <App /> }]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
