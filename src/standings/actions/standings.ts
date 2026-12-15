import type { Partido } from "../../matches/interface/types";
import type { EquipoPosicion, GrupoPosicion } from "../interfaces/standings.interface";

export function ordenarEquiposGrupo(equipos: EquipoPosicion[]): EquipoPosicion[] {
  return [...equipos].sort((a, b) => {
    if (b.puntos !== a.puntos) return b.puntos - a.puntos;
    if (b.dg !== a.dg) return b.dg - a.dg;
    if (b.gf !== a.gf) return b.gf - a.gf;
    return a.nombre.localeCompare(b.nombre);
  });
}

function crearEquipo(nombre: string): EquipoPosicion {
  return { nombre, pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dg: 0, puntos: 0 };
}

export function calcularTablasPosiciones(partidos: Partido[], tipoLiga: boolean): GrupoPosicion[] {
  const tablas = new Map<string, Map<string, EquipoPosicion>>();
  const partidosDeTabla = partidos.filter((partido) => tipoLiga
    ? partido.fase === "LIGA" || partido.fase === "GRUPOS"
    : partido.fase === "GRUPOS");

  const obtenerTabla = (nombre: string) => {
    let tabla = tablas.get(nombre);
    if (!tabla) {
      tabla = new Map<string, EquipoPosicion>();
      tablas.set(nombre, tabla);
    }
    return tabla;
  };

  partidosDeTabla.forEach((partido) => {
    const nombreTabla = tipoLiga ? "Liga" : partido.grupoNombre ?? `Grupo ${partido.grupoId ?? ""}`.trim();
    const tabla = obtenerTabla(nombreTabla);
    const local = tabla.get(partido.local.nombre) ?? crearEquipo(partido.local.nombre);
    const visitante = tabla.get(partido.visitante.nombre) ?? crearEquipo(partido.visitante.nombre);
    tabla.set(local.nombre, local);
    tabla.set(visitante.nombre, visitante);

    if (partido.estado !== "FINALIZADO" || partido.golesLocal == null || partido.golesVisitante == null) {
      return;
    }

    local.pj += 1;
    visitante.pj += 1;
    local.gf += partido.golesLocal;
    local.gc += partido.golesVisitante;
    visitante.gf += partido.golesVisitante;
    visitante.gc += partido.golesLocal;

    if (partido.golesLocal > partido.golesVisitante) {
      local.g += 1;
      local.puntos += 3;
      visitante.p += 1;
    } else if (partido.golesLocal < partido.golesVisitante) {
      visitante.g += 1;
      visitante.puntos += 3;
      local.p += 1;
    } else {
      local.e += 1;
      visitante.e += 1;
      local.puntos += 1;
      visitante.puntos += 1;
    }

    local.dg = local.gf - local.gc;
    visitante.dg = visitante.gf - visitante.gc;
  });

  return [...tablas.entries()]
    .sort(([nombreA], [nombreB]) => nombreA.localeCompare(nombreB, "es"))
    .map(([nombre, equipos]) => ({
      nombre,
      equipos: ordenarEquiposGrupo([...equipos.values()]),
    }));
}
