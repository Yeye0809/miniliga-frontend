import { mockCoaches, mockTeams } from "../../data/mockData";
import { nextMockId, readMockCollection, writeMockCollection } from "../../data/mockStore";
import type { CoachRequest, CoachResponse } from "../interfaces/coach.interface";

export async function getCoaches(torneoId: number): Promise<CoachResponse[]> {
  return readMockCollection("coaches", mockCoaches)
    .filter((coach) => coach.torneoId === torneoId);
}

export async function createCoach(coachData: CoachRequest): Promise<CoachResponse> {
  const teams = readMockCollection("teams", mockTeams);
  const team = teams.find((candidate) =>
    candidate.id === coachData.equipoId
    && Number(candidate.torneo) === coachData.torneoId,
  );
  if (!team) {
    throw new Error("Selecciona un equipo perteneciente a este torneo.");
  }

  if (!coachData.nombre.trim() || !coachData.apellido.trim() || !coachData.cedula.trim() || !coachData.telefono.trim()) {
    throw new Error("Completa el nombre, apellido, cédula y teléfono del entrenador.");
  }

  const coaches = readMockCollection("coaches", mockCoaches);
  const coachesInTournament = coaches.filter((coach) => coach.torneoId === coachData.torneoId);
  if (coachesInTournament.some((coach) => coach.equipoId === team.id)) {
    throw new Error("Este equipo ya tiene un entrenador asignado.");
  }
  if (coachesInTournament.some((coach) => coach.cedula.trim().toLowerCase() === coachData.cedula.trim().toLowerCase())) {
    throw new Error("Ya existe un entrenador con esa cédula en este torneo.");
  }

  const createdCoach: CoachResponse = {
    ...coachData,
    id: nextMockId(coaches),
    nombre: coachData.nombre.trim(),
    apellido: coachData.apellido.trim(),
    cedula: coachData.cedula.trim(),
    correo: coachData.correo?.trim() || undefined,
    telefono: coachData.telefono.trim(),
    equipoId: team.id,
    equipo: team.nombre,
  };
  writeMockCollection("coaches", [...coaches, createdCoach]);
  writeMockCollection("teams", teams.map((candidate) => (
    candidate.id === team.id
      ? { ...candidate, entrenador: `${createdCoach.nombre} ${createdCoach.apellido}` }
      : candidate
  )));
  return createdCoach;
}
