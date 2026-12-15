import { mockMatches, mockPlayers } from "../../data/mockData";
import { readMockCollection, writeMockCollection } from "../../data/mockStore";
import type { PlayerResponse } from "../../player/interfaces/player-interface";
import type { Partido } from "../interface/types";

export interface MatchUpdate {
  partidoId: number | string;
  fechaHora: string;
  golesLocal: number | null;
  golesVisitante: number | null;
  goleadoresLocal: number[];
  goleadoresVisitante: number[];
}

function mismoListado(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((id, index) => id === b[index]);
}

function validarGoleadores(
  ids: number[],
  cantidadGoles: number,
  equipoNombre: string,
  torneoId: number | undefined,
  jugadores: PlayerResponse[],
): void {
  if (ids.length !== cantidadGoles) {
    throw new Error(`Asigna un jugador a cada uno de los ${cantidadGoles} goles de ${equipoNombre}.`);
  }

  ids.forEach((id) => {
    const jugador = jugadores.find((item) => item.id === id);
    if (!jugador || jugador.equipo !== equipoNombre || (torneoId != null && jugador.torneoId !== torneoId)) {
      throw new Error(`Selecciona goleadores que pertenezcan a ${equipoNombre}.`);
    }
  });
}

export async function updateMatch(data: MatchUpdate): Promise<Partido> {
  if ((data.golesLocal === null) !== (data.golesVisitante === null)) {
    throw new Error("Debes completar el marcador de ambos equipos o dejarlo vacío.");
  }
  if ([data.golesLocal, data.golesVisitante].some((goles) => goles !== null && (!Number.isInteger(goles) || goles < 0))) {
    throw new Error("El marcador debe ser un número entero igual o mayor que cero.");
  }

  const partidos = readMockCollection("matches", mockMatches);
  const partidoIndex = partidos.findIndex((partido) => String(partido.id) === String(data.partidoId));
  if (partidoIndex === -1) {
    throw new Error("No se encontró el partido que quieres actualizar.");
  }

  const partidoActual = partidos[partidoIndex];
  const goleadoresLocalActuales = partidoActual.goleadoresLocal ?? [];
  const goleadoresVisitanteActuales = partidoActual.goleadoresVisitante ?? [];
  const cambioMarcador = data.golesLocal !== (partidoActual.golesLocal ?? null)
    || data.golesVisitante !== (partidoActual.golesVisitante ?? null);
  const cambioGoleadores = !mismoListado(data.goleadoresLocal, goleadoresLocalActuales)
    || !mismoListado(data.goleadoresVisitante, goleadoresVisitanteActuales);
  const jugadores = readMockCollection("players", mockPlayers);

  if (data.golesLocal !== null && data.golesVisitante !== null && (cambioMarcador || cambioGoleadores)) {
    validarGoleadores(data.goleadoresLocal, data.golesLocal, partidoActual.local.nombre, partidoActual.torneoId, jugadores);
    validarGoleadores(data.goleadoresVisitante, data.golesVisitante, partidoActual.visitante.nombre, partidoActual.torneoId, jugadores);
  } else if (data.golesLocal === null && (data.goleadoresLocal.length > 0 || data.goleadoresVisitante.length > 0)) {
    throw new Error("No puedes asignar goleadores si el partido no tiene marcador.");
  }

  const conteoCambios = new Map<number, number>();
  goleadoresLocalActuales.concat(goleadoresVisitanteActuales).forEach((id) => {
    conteoCambios.set(id, (conteoCambios.get(id) ?? 0) - 1);
  });
  data.goleadoresLocal.concat(data.goleadoresVisitante).forEach((id) => {
    conteoCambios.set(id, (conteoCambios.get(id) ?? 0) + 1);
  });

  const jugadoresActualizados = jugadores.map((jugador) => {
    const cambio = conteoCambios.get(jugador.id) ?? 0;
    return cambio === 0
      ? jugador
      : { ...jugador, goals: Math.max(0, (jugador.goals ?? 0) + cambio) };
  });
  const partidoActualizado: Partido = {
    ...partidoActual,
    fechaHora: data.fechaHora,
    golesLocal: data.golesLocal,
    golesVisitante: data.golesVisitante,
    goleadoresLocal: data.goleadoresLocal,
    goleadoresVisitante: data.goleadoresVisitante,
    estado: data.golesLocal === null ? "PENDIENTE" : partidoActual.estado,
  };
  const partidosActualizados = [...partidos];
  partidosActualizados[partidoIndex] = partidoActualizado;

  writeMockCollection("players", jugadoresActualizados);
  writeMockCollection("matches", partidosActualizados);
  return partidoActualizado;
}

export async function finishMatch(partidoId: number | string): Promise<Partido> {
  const partidos = readMockCollection("matches", mockMatches);
  const partidoIndex = partidos.findIndex((partido) => String(partido.id) === String(partidoId));
  if (partidoIndex === -1) {
    throw new Error("No se encontró el partido que quieres finalizar.");
  }

  const partido = partidos[partidoIndex];
  if (partido.golesLocal == null || partido.golesVisitante == null) {
    throw new Error("Asigna el marcador antes de finalizar el partido.");
  }
  if (partido.estado === "FINALIZADO") {
    return partido;
  }

  const partidoFinalizado: Partido = { ...partido, estado: "FINALIZADO" };
  const partidosActualizados = [...partidos];
  partidosActualizados[partidoIndex] = partidoFinalizado;
  writeMockCollection("matches", partidosActualizados);
  return partidoFinalizado;
}
