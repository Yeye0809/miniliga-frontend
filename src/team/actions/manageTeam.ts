import { mockCoaches, mockMatches, mockPlayers, mockTeams } from "../../data/mockData";
import { readMockCollection, writeMockCollection } from "../../data/mockStore";
import type { CoachResponse } from "../../coach/interfaces/coach.interface";
import type { Partido } from "../../matches/interface/types";
import type { PlayerResponse } from "../../player/interfaces/player-interface";
import type { TeamResponse } from "../interfaces/team.interface";

function getStoredTeam(teamId: number, torneoId: number, teams: TeamResponse[]): TeamResponse {
  const team = teams.find((candidate) =>
    candidate.id === teamId
    && Number(candidate.torneo) === torneoId
    && candidate.activo !== false,
  );
  if (!team) {
    throw new Error("No se encontró un equipo activo en este torneo.");
  }
  return team;
}

export async function updateTeamName(
  teamId: number,
  torneoId: number,
  nombre: string,
): Promise<TeamResponse> {
  const nombreNormalizado = nombre.trim();
  if (!nombreNormalizado) {
    throw new Error("El nombre del equipo es obligatorio.");
  }

  const teams = readMockCollection("teams", mockTeams);
  const team = getStoredTeam(teamId, torneoId, teams);
  if (teams.some((candidate) =>
    candidate.id !== teamId
    && Number(candidate.torneo) === torneoId
    && candidate.nombre.toLocaleLowerCase() === nombreNormalizado.toLocaleLowerCase(),
  )) {
    throw new Error("Ya existe un equipo con ese nombre en este torneo.");
  }

  const players = readMockCollection("players", mockPlayers);
  const coaches = readMockCollection("coaches", mockCoaches);
  const matches = readMockCollection("matches", mockMatches);
  const updatedTeam = { ...team, nombre: nombreNormalizado };
  writeMockCollection("teams", teams.map((candidate) => candidate.id === teamId ? updatedTeam : candidate));

  writeMockCollection("players", players.map((player) => (
    player.torneoId === torneoId && player.equipo === team.nombre
      ? { ...player, equipo: nombreNormalizado }
      : player
  )));

  writeMockCollection("coaches", coaches.map((coach: CoachResponse) => (
    coach.torneoId === torneoId && coach.equipoId === teamId
      ? { ...coach, equipo: nombreNormalizado }
      : coach
  )));

  writeMockCollection("matches", matches.map((match: Partido) => {
    if (match.torneoId !== torneoId) return match;
    return {
      ...match,
      local: match.local.id === teamId && match.local.nombre === team.nombre
        ? { ...match.local, nombre: nombreNormalizado }
        : match.local,
      visitante: match.visitante.id === teamId && match.visitante.nombre === team.nombre
        ? { ...match.visitante, nombre: nombreNormalizado }
        : match.visitante,
    };
  }));

  return updatedTeam;
}

export async function deactivateTeam(teamId: number, torneoId: number): Promise<TeamResponse> {
  const teams = readMockCollection("teams", mockTeams);
  const team = getStoredTeam(teamId, torneoId, teams);
  const deactivatedTeam = { ...team, activo: false };
  writeMockCollection("teams", teams.map((candidate) => candidate.id === teamId ? deactivatedTeam : candidate));
  return deactivatedTeam;
}

export async function getCoachesByTournament(torneoId: number): Promise<CoachResponse[]> {
  return readMockCollection("coaches", mockCoaches)
    .filter((coach) => coach.torneoId === torneoId && coach.activo !== false);
}

export async function getPlayersByTournament(torneoId: number): Promise<PlayerResponse[]> {
  return readMockCollection("players", mockPlayers)
    .filter((player) => player.torneoId === torneoId && player.activo !== false);
}
