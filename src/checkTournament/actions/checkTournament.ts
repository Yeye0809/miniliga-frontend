import { getTournamentMatches } from "../../matches/actions/getUpcomingMatches";
import { getPlayers } from "../../RegisterPlayer/actions/playerServices";
import { getTournamentCollection } from "../../tournaments/actions/tournamentStorage";
import type { TopScorer } from "../../topScorers/interfaces/topScorer.interface";
import type { TournamentSummaryData } from "../interfaces/checkTournament.interface";

function formatDate(value: string): string {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export async function getTournamentSummaryByCode(code: string): Promise<TournamentSummaryData> {
  const normalizedCode = code.trim().toUpperCase();
  if (!normalizedCode) {
    throw new Error("Ingresa el código del torneo que quieres consultar.");
  }

  const tournament = getTournamentCollection().find((candidate) =>
    candidate.activo !== false && candidate.codigo.toUpperCase() === normalizedCode,
  );
  if (!tournament) {
    throw new Error("No se encontró un torneo activo con ese código.");
  }

  const [matches, players] = await Promise.all([
    getTournamentMatches(tournament.id),
    getPlayers(tournament.id),
  ]);
  const topScorers: TopScorer[] = players
    .filter((player) => (player.goals ?? 0) > 0)
    .map((player) => ({
      nombre: player.nombre,
      apellido: player.apellido,
      equipo: player.equipo,
      goles: player.goals ?? 0,
    }))
    .sort((first, second) => second.goles - first.goles);

  return {
    name: tournament.nombre,
    code: tournament.codigo,
    startDate: formatDate(tournament.fechaInicio),
    endDate: formatDate(tournament.fechaFin),
    playedMatches: matches.filter((match) => match.estado === "FINALIZADO").length,
    upcomingMatches: matches
      .filter((match) => match.estado !== "FINALIZADO")
      .sort((first, second) => first.fechaHora.localeCompare(second.fechaHora)),
    matchHistory: matches
      .filter((match) => match.estado === "FINALIZADO")
      .sort((first, second) => second.fechaHora.localeCompare(first.fechaHora)),
    topScorers,
  };
}
