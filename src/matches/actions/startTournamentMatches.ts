import { readMockCollection, writeMockCollection } from "../../data/mockStore";
import { mockMatches } from "../../data/mockData";
import type { TeamResponse } from "../../team/interfaces/team.interface";
import type { TournamentResponse } from "../../tournaments/interfaces/Tournament.response";
import type { EquipoPartido, FasePartido, Partido } from "../interface/types";

const mensajeEquiposIncompletos = "Los equipos no están completos para poder iniciar los partidos.";

function mezclarEquipos(equipos: TeamResponse[]): TeamResponse[] {
  const mezclados = [...equipos];
  for (let index = mezclados.length - 1; index > 0; index -= 1) {
    const aleatorio = Math.floor(Math.random() * (index + 1));
    [mezclados[index], mezclados[aleatorio]] = [mezclados[aleatorio], mezclados[index]];
  }
  return mezclados;
}

function obtenerRondas(equipos: TeamResponse[]): Array<Array<[TeamResponse, TeamResponse]>> {
  const rotacion = [...equipos];
  const rondas: Array<Array<[TeamResponse, TeamResponse]>> = [];

  for (let ronda = 0; ronda < equipos.length - 1; ronda += 1) {
    const partidos: Array<[TeamResponse, TeamResponse]> = [];
    for (let index = 0; index < equipos.length / 2; index += 1) {
      const local = rotacion[index];
      const visitante = rotacion[rotacion.length - 1 - index];
      partidos.push(ronda % 2 === 0 ? [local, visitante] : [visitante, local]);
    }
    rondas.push(partidos);
    rotacion.splice(1, 0, rotacion.pop()!);
  }

  return rondas;
}

function crearPartido(
  partido: [TeamResponse, TeamResponse],
  torneoId: number,
  fase: FasePartido,
  grupo?: { id: string; nombre: string },
): Omit<Partido, "id"> {
  const convertirEquipo = (equipo: TeamResponse): EquipoPartido => ({
    id: equipo.id,
    nombre: equipo.nombre,
  });

  return {
    torneoId,
    ...(grupo ? { grupoId: grupo.id, grupoNombre: grupo.nombre } : {}),
    fase,
    local: convertirEquipo(partido[0]),
    visitante: convertirEquipo(partido[1]),
    fechaHora: "",
    estado: "PENDIENTE",
  };
}

export async function startTournamentMatches(
  torneo: TournamentResponse,
  equipos: TeamResponse[],
): Promise<Partido[]> {
  if (equipos.length !== torneo.cantidadEquipos) {
    throw new Error(mensajeEquiposIncompletos);
  }

  const partidosGuardados = readMockCollection("matches", mockMatches);
  if (partidosGuardados.some((partido) => partido.torneoId === torneo.id)) {
    throw new Error("Los partidos de este torneo ya fueron iniciados.");
  }

  const nuevosPartidos: Array<Omit<Partido, "id">> = [];

  if (!torneo.tipoLiga) {
    const equiposMezclados = mezclarEquipos(equipos);
    const grupos = Array.from({ length: equiposMezclados.length / 4 }, (_, index) => {
      const id = String.fromCharCode(65 + index);
      return {
        id,
        nombre: `Grupo ${id}`,
        equipos: equiposMezclados.slice(index * 4, index * 4 + 4),
        rondas: [] as Array<Array<[TeamResponse, TeamResponse]>>,
      };
    });
    grupos.forEach((grupo) => {
      grupo.rondas = obtenerRondas(grupo.equipos);
    });

    grupos.forEach((grupo) => {
      grupo.rondas.forEach((partidosRonda) => {
        partidosRonda.forEach((partido) => {
          nuevosPartidos.push(crearPartido(partido, torneo.id, "GRUPOS", grupo));
        });
      });
    });
  } else {
    const rondas = obtenerRondas(equipos);
    rondas.forEach((partidosRonda) => {
      partidosRonda.forEach((partido) => {
        nuevosPartidos.push(crearPartido(partido, torneo.id, "LIGA"));
      });
    });
  }

  const siguienteId = partidosGuardados.reduce(
    (mayorId, partido) => Math.max(mayorId, Number(partido.id) || 0),
    0,
  ) + 1;
  const partidosConId = nuevosPartidos.map((partido, index) => ({
    ...partido,
    id: siguienteId + index,
  }));
  writeMockCollection("matches", [...partidosGuardados, ...partidosConId]);
  return partidosConId;
}
