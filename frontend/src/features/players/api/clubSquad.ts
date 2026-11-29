import { useQuery } from "@tanstack/react-query";
import { fetchJson } from "@/api/fetchJson";
import type { ClubSquadResponse } from "@/types/api";

// Each player's profile in a club's squad for a season
export function useClubSquad(clubId: number, season: number) {
  return useQuery({
    queryKey: ["clubSquad", clubId, season],
    queryFn: ({ signal }) =>
      fetchJson<ClubSquadResponse>(
        `/clubs/${clubId}/squad?season=${season}`,
        signal,
      ),
  });
}
