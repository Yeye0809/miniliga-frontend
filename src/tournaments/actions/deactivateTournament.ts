import { mockTournaments } from "../../data/mockData";
import { readMockCollection, writeMockCollection } from "../../data/mockStore";
import type { TournamentResponse } from "../interfaces/Tournament.response";

export async function deactivateTournament(torneoId: number): Promise<TournamentResponse> {
  const tournaments = readMockCollection("tournaments", mockTournaments);
  const tournament = tournaments.find((candidate) =>
    candidate.id === torneoId && candidate.activo !== false,
  );
  if (!tournament) {
    throw new Error("No se encontró un torneo activo para eliminar.");
  }

  const deactivatedTournament = { ...tournament, activo: false };
  writeMockCollection("tournaments", tournaments.map((candidate) => (
    candidate.id === torneoId ? deactivatedTournament : candidate
  )));
  return deactivatedTournament;
}
