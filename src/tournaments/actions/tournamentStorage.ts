import { mockCoaches, mockMatches, mockPlayers, mockTeams, mockTournaments } from "../../data/mockData";
import { readMockCollection, writeMockCollection } from "../../data/mockStore";
import type { TournamentResponse } from "../interfaces/Tournament.response";

const tournamentCodeMigrationKey = "miniliga:tournament-code-migration-v1";

function migrateLegacyTournaments(): void {
  if (localStorage.getItem(tournamentCodeMigrationKey) === "complete") {
    return;
  }

  const tournaments = readMockCollection("tournaments", mockTournaments);
  const tournamentIdsToRemove = new Set(mockTeams.map((team) => Number(team.torneo)));
  tournaments.forEach((tournament) => tournamentIdsToRemove.add(tournament.id));

  const players = readMockCollection("players", mockPlayers)
    .filter((player) => player.torneoId == null || !tournamentIdsToRemove.has(player.torneoId));
  const coaches = readMockCollection("coaches", mockCoaches)
    .filter((coach) => !tournamentIdsToRemove.has(coach.torneoId));
  const teams = readMockCollection("teams", mockTeams)
    .filter((team) => !tournamentIdsToRemove.has(Number(team.torneo)));
  const matches = readMockCollection("matches", mockMatches)
    .filter((match) => match.torneoId == null || !tournamentIdsToRemove.has(match.torneoId));

  writeMockCollection("players", players);
  writeMockCollection("coaches", coaches);
  writeMockCollection("teams", teams);
  writeMockCollection("matches", matches);
  writeMockCollection("tournaments", []);
  localStorage.setItem(tournamentCodeMigrationKey, "complete");
}

export function getTournamentCollection(): TournamentResponse[] {
  migrateLegacyTournaments();
  return readMockCollection("tournaments", mockTournaments);
}
