export interface CoachResponse {
  id: number;
  nombre: string;
  apellido: string;
  cedula: string;
  correo?: string;
  telefono: string;
  equipoId: number;
  equipo: string;
  torneoId: number;
  activo?: boolean;
}

export type CoachRequest = Omit<CoachResponse, "id">;