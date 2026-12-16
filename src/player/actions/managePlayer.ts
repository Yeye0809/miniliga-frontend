import { mockPlayers } from "../../data/mockData";
import { readMockCollection, writeMockCollection } from "../../data/mockStore";
import type { PlayerResponse } from "../interfaces/player-interface";

export async function deactivatePlayer(playerId: number, torneoId: number): Promise<PlayerResponse> {
  const players = readMockCollection("players", mockPlayers);
  const player = players.find((candidate) =>
    candidate.id === playerId
    && candidate.torneoId === torneoId
    && candidate.activo !== false,
  );
  if (!player) {
    throw new Error("No se encontró un jugador activo en este torneo.");
  }

  const deactivatedPlayer = { ...player, activo: false };
  writeMockCollection("players", players.map((candidate) => (
    candidate.id === playerId ? deactivatedPlayer : candidate
  )));
  return deactivatedPlayer;
}
