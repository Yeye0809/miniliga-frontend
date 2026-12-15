import { useMemo, useState } from "react";

import "./PartidosPage.css";
import type { FasePartido, Grupo, Partido } from "../../matches/interface/types";
import ResumenPartidos from "../../matches/components/resumenPartido/ResumenPartidos";
import FiltrosPartidos, { type FiltroEstado, type FiltroFase } from "../../matches/components/filtrosPartidos/FiltrosPartidos";
import GrupoPartidos from "../../matches/components/grupoPartidos/GrupoPartidos";
import FaseEliminatoria from "../../matches/components/faseEliminatorias/FaseEliminatoria";
import PartidoItem from "../../matches/components/PartidoItem/PartidoItem";


interface Props {
  nombreTorneo: string;
  formatoTorneo?: string;
  grupos: Grupo[];
  partidos: Partido[];
  onPartidoActualizado: (partido: Partido) => void;
  tipoLiga?: boolean;
  puedeIniciar?: boolean;
  iniciandoPartidos?: boolean;
  onIniciarPartidos?: () => void;
  actionError?: string | null;
  cargando?: boolean;
  error?: string | null;
}

const ordenFases: FasePartido[] = ["OCTAVOS", "CUARTOS", "SEMIFINAL", "FINAL"];
export default function PartidosPage({ nombreTorneo, formatoTorneo, grupos, partidos, onPartidoActualizado, tipoLiga = false, puedeIniciar = false, iniciandoPartidos = false, onIniciarPartidos, actionError = null, cargando = false, error = null }: Props) {
  const [fase, setFase] = useState<FiltroFase>("TODOS");
  const [estado, setEstado] = useState<FiltroEstado>("TODOS");

  const fasesDisponibles = useMemo<FiltroFase[]>(() => {
    const fases = new Set(partidos.map((partido) => partido.fase));
    const opciones: FiltroFase[] = [];
    if (tipoLiga && (fases.has("LIGA") || fases.has("GRUPOS"))) {
      opciones.push("LIGA");
    } else {
      if (fases.has("LIGA")) opciones.push("LIGA");
      if (fases.has("GRUPOS")) opciones.push("GRUPOS");
    }
    ordenFases.forEach((opcion) => { if (fases.has(opcion)) opciones.push(opcion); });
    return opciones;
  }, [partidos, tipoLiga]);

  const partidosFiltrados = useMemo(() => partidos.filter((partido) => {
    const coincideFase = fase === "TODOS"
      || (fase === "GRUPOS" && partido.fase === "GRUPOS")
      || (fase === "LIGA" && (partido.fase === "LIGA" || (tipoLiga && partido.fase === "GRUPOS")))
      || (fase !== "GRUPOS" && fase !== "LIGA" && partido.fase === fase);
    const coincideEstado = estado === "TODOS" || partido.estado === estado;
    return coincideFase && coincideEstado;
  }), [partidos, fase, estado, tipoLiga]);

  const partidosLiga = tipoLiga && (fase === "TODOS" || fase === "LIGA");
  const partidosGrupos = !tipoLiga && (fase === "TODOS" || fase === "GRUPOS");
  const partidosEliminatorias = !tipoLiga && fase !== "GRUPOS";

  return( 
  <main className="partidos-page">
    <header className="partidos-page__encabezado">
      <h1>Partidos</h1>
      <p><strong>{nombreTorneo}</strong><span aria-hidden="true"> · </span>{formatoTorneo ?? (tipoLiga ? "Tipo liga" : "Fase de grupos + Eliminatorias")}</p>
    </header>

    {cargando ? <div className="partidos-page__mensaje">Cargando partidos…</div> : error ? <div className="partidos-page__mensaje partidos-page__mensaje--error" role="alert">{error}</div> : <>
      {actionError && <div className="partidos-page__mensaje partidos-page__mensaje--error" role="alert">{actionError}</div>}
      {puedeIniciar && <div className="partidos-page__acciones">
        <button type="button" className="partidos-page__iniciar" onClick={onIniciarPartidos} disabled={iniciandoPartidos}>
          {iniciandoPartidos ? "Iniciando partidos…" : "Iniciar partidos"}
        </button>
      </div>}
      <ResumenPartidos partidos={partidos} />
      <FiltrosPartidos fase={fase} estado={estado} fasesDisponibles={fasesDisponibles} onFaseChange={setFase} onEstadoChange={setEstado} />

      {partidosFiltrados.length === 0 ? <div className="partidos-page__mensaje">{partidos.length === 0 ? "Aún no se han iniciado los partidos de este torneo." : "No hay partidos para los filtros seleccionados."}</div> : <div className="partidos-page__contenido">
        {partidosLiga && <div className="partidos-page__lista">
          {partidosFiltrados.map((partido) => <PartidoItem key={partido.id} partido={partido} onPartidoActualizado={onPartidoActualizado} />)}
        </div>}
        {partidosGrupos && grupos.filter((grupo) => partidosFiltrados.some((partido) => partido.fase === "GRUPOS" && (partido.grupoId === grupo.id || partido.grupoNombre === grupo.nombre))).map((grupo) => {
          const deEsteGrupo = partidosFiltrados.filter((partido) => partido.fase === "GRUPOS" && (partido.grupoId === grupo.id || partido.grupoNombre === grupo.nombre));
          return <GrupoPartidos key={grupo.id} grupo={grupo} partidos={deEsteGrupo} onPartidoActualizado={onPartidoActualizado} />;
        })}
        {partidosEliminatorias && ordenFases.filter((faseEliminatoria) => partidosFiltrados.some((partido) => partido.fase === faseEliminatoria)).map((faseEliminatoria) => <FaseEliminatoria key={faseEliminatoria} fase={faseEliminatoria} partidos={partidosFiltrados.filter((partido) => partido.fase === faseEliminatoria)} onPartidoActualizado={onPartidoActualizado} />)}
      </div>}
    </>}
  </main>);
}
