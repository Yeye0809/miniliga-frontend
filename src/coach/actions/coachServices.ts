import { mockCoaches, mockTeams } from "../../data/mockData";
import { nextMockId, readMockCollection, writeMockCollection } from "../../data/mockStore";
import type { CoachRequest, CoachResponse } from "../interfaces/coach.interface";

export async function getCoaches(torneoId: number): Promise<CoachResponse[]> {
  return readMockCollection("coaches", mockCoaches)
    .filter((coach) => coach.torneoId === torneoId && coach.activo !== false);
}

export async function createCoach(coachData: CoachRequest): Promise<CoachResponse> {
  const teams = readMockCollection("teams", mockTeams);
  const team = teams.find((candidate) =>
    candidate.id === coachData.equipoId
    && Number(candidate.torneo) === coachData.torneoId
    && candidate.activo !== false
  );
  if (!team) {
    throw new Error("Selecciona un equipo perteneciente a este torneo.");
  }

  if (!coachData.nombre.trim() || !coachData.apellido.trim() || !coachData.cedula.trim() || !coachData.telefono.trim()) {
    throw new Error("Completa el nombre, apellido, cédula y teléfono del entrenador.");
  }

  const coaches = readMockCollection("coaches", mockCoaches);
  const coachesInTournament = coaches.filter((coach) =>
    coach.torneoId === coachData.torneoId && coach.activo !== false,
  );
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
    activo: true,
  };
  writeMockCollection("coaches", [...coaches, createdCoach]);
  writeMockCollection("teams", teams.map((candidate) => (
    candidate.id === team.id
      ? { ...candidate, entrenador: `${createdCoach.nombre} ${createdCoach.apellido}` }
      : candidate
  )));
  return createdCoach;
}

export async function updateCoach(
  coachId: number,
  torneoId: number,
  coachData: Pick<CoachRequest, "nombre" | "apellido" | "cedula" | "correo" | "telefono">,
): Promise<CoachResponse> {
  const coaches = readMockCollection("coaches", mockCoaches);
  const coach = coaches.find((candidate) =>
    candidate.id === coachId
    && candidate.torneoId === torneoId
    && candidate.activo !== false,
  );
  if (!coach) {
    throw new Error("No se encontró un entrenador activo en este torneo.");
  }

  if (!coachData.nombre.trim() || !coachData.apellido.trim() || !coachData.cedula.trim() || !coachData.telefono.trim()) {
    throw new Error("Completa el nombre, apellido, cédula y teléfono del entrenador.");
  }

  const cedula = coachData.cedula.trim();
  if (coaches.some((candidate) =>
    candidate.id !== coachId
    && candidate.torneoId === torneoId
    && candidate.activo !== false
    && candidate.cedula.trim().toLowerCase() === cedula.toLowerCase(),
  )) {
    throw new Error("Ya existe un entrenador con esa cédula en este torneo.");
  }

  const updatedCoach: CoachResponse = {
    ...coach,
    nombre: coachData.nombre.trim(),
    apellido: coachData.apellido.trim(),
    cedula,
    correo: coachData.correo?.trim() || undefined,
    telefono: coachData.telefono.trim(),
  };
  writeMockCollection("coaches", coaches.map((candidate) => (
    candidate.id === coachId ? updatedCoach : candidate
  )));

  const teams = readMockCollection("teams", mockTeams);
  writeMockCollection("teams", teams.map((team) => (
    team.id === coach.equipoId && Number(team.torneo) === torneoId
      ? { ...team, entrenador: `${updatedCoach.nombre} ${updatedCoach.apellido}` }
      : team
  )));
  return updatedCoach;
}

export async function deactivateCoach(coachId: number, torneoId: number): Promise<CoachResponse> {
  const coaches = readMockCollection("coaches", mockCoaches);
  const coach = coaches.find((candidate) =>
    candidate.id === coachId
    && candidate.torneoId === torneoId
    && candidate.activo !== false,
  );
  if (!coach) {
    throw new Error("No se encontró un entrenador activo en este torneo.");
  }

  const deactivatedCoach = { ...coach, activo: false };
  writeMockCollection("coaches", coaches.map((candidate) => (
    candidate.id === coachId ? deactivatedCoach : candidate
  )));

  const teams = readMockCollection("teams", mockTeams);
  writeMockCollection("teams", teams.map((team) => (
    team.id === coach.equipoId && Number(team.torneo) === torneoId
      ? { ...team, entrenador: undefined }
      : team
  )));
  return deactivatedCoach;
}
