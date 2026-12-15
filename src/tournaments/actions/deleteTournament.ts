import { mockCoaches, mockMatches, mockPlayers, mockTeams, mockTournaments } from "../../data/mockData";
import { readMockCollection, writeMockCollection } from "../../data/mockStore";

export async function deleteTournament(torneoId: number): Promise<void> {
  const tournaments = readMockCollection("tournaments", mockTournaments);
  if (!tournaments.some((tournament) => tournament.id === torneoId)) {
    throw new Error("No se encontró el torneo que quieres eliminar.");
  }

  const teams = readMockCollection("teams", mockTeams);
  const players = readMockCollection("players", mockPlayers);
  const coaches = readMockCollection("coaches", mockCoaches);
  const matches = readMockCollection("matches", mockMatches);

  writeMockCollection("players", players.filter((player) => player.torneoId !== torneoId));
  writeMockCollection("coaches", coaches.filter((coach) => coach.torneoId !== torneoId));
  writeMockCollection("matches", matches.filter((match) => match.torneoId !== torneoId));
  writeMockCollection("teams", teams.filter((team) => Number(team.torneo) !== torneoId));
  writeMockCollection("tournaments", tournaments.filter((tournament) => tournament.id !== torneoId));
}
