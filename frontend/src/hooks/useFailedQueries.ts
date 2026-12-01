import { useQueryClient, type QueryFilters } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";

// Queries on screen whose last fetch failed
const failed: QueryFilters = {
  type: "active",
  predicate: (query) => query.state.status === "error",
};

// Whether anything on screen failed to load, and a retry that puts those
// queries back to loading (so their sections show skeletons) and refetches them
export function useFailedQueries() {
  const queryClient = useQueryClient();
  const queryCache = queryClient.getQueryCache();
  const hasFailed = useSyncExternalStore(
    (onChange) => queryCache.subscribe(onChange),
    () => queryCache.findAll(failed).length > 0,
  );

  function retry() {
    void queryClient.resetQueries(failed);
  }

  return { hasFailed, retry };
}
