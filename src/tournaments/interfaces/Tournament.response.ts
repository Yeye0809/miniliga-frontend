
export type TournamentStatus = 'ACTIVO' | 'PAUSADO' | 'FINALIZADO';
export type TournamentTeamCount = 8 | 16 | 32;
export type TournamentModality = 'futbol-5' | 'futbol-7' | 'futbol-8' | 'futbol-11';

export interface TournamentResponse{
  id : number;
  codigo: string;
  nombre : string;
  fechaInicio : string;
  fechaFin : string;
  activo : boolean;
  estado?: TournamentStatus;
  descripcion: string;
  cantidadEquipos: TournamentTeamCount;
  modalidad: TournamentModality;
  faseGruposEliminatorias: boolean;
  tipoLiga: boolean;
}

export interface TournamentRequets{
  nombre : string;
  fechaInicio : string;
  fechaFin : string;
  descripcion: string;
  cantidadEquipos: TournamentTeamCount;
  modalidad: TournamentModality;
  faseGruposEliminatorias: boolean;
  tipoLiga: boolean;
}

export interface TournamentUpdateRequest extends Pick<TournamentRequets, 'nombre' | 'fechaInicio' | 'fechaFin' | 'descripcion'> {
  estado: TournamentStatus;
}