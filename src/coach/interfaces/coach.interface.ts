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
}

export type CoachRequest = Omit<CoachResponse, "id">;
