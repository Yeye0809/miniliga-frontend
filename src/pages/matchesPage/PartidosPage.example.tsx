import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getTournamentById } from "../../TournamentPanel/actions/getTournamentById";
import { getTournamentMatches } from "../../matches/actions/getUpcomingMatches";
import { startTournamentMatches } from "../../matches/actions/startTournamentMatches";
import { getTeamByTorneo } from "../../team/actions/get-team-by-touenament";
import type { TeamResponse } from "../../team/interfaces/team.interface";
import type { TournamentResponse } from "../../tournaments/interfaces/Tournament.response";
import type { Grupo, Partido } from "../../matches/interface/types";
import PartidosPage from "./MatchesPage";

export default function PartidosPageExample() {
  const { torneoId } = useParams();
  const id = Number(torneoId);
  const [tournament, setTournament] = useState<TournamentResponse | null>(null);
  const [teams, setTeams] = useState<TeamResponse[]>([]);
  const [partidos, setPartidos] = useState<Partido[]>([]);
  const [cargando, setCargando] = useState(true);
  const [iniciandoPartidos, setIniciandoPartidos] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      getTournamentById(id),
      getTeamByTorneo(id),
      getTournamentMatches(id),
    ])
      .then(([torneoCargado, equiposCargados, partidosCargados]) => {
        if (!active) return;
        setTournament(torneoCargado);
        setTeams(equiposCargados);
        setPartidos(partidosCargados);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "No se pudieron cargar los datos del torneo.");
      })
      .finally(() => {
        if (active) setCargando(false);
      });
    return () => { active = false; };
  }, [id]);

  const iniciarPartidos = async () => {
    if (!tournament) return;
    if (teams.length !== tournament.cantidadEquipos) {
      window.alert("Los equipos no están completos para poder iniciar los partidos.");
      return;
    }

    setIniciandoPartidos(true);
    setActionError(null);
    try {
      const partidosGenerados = await startTournamentMatches(tournament, teams);
      setPartidos(partidosGenerados);
    } catch (startError: unknown) {
      setActionError(startError instanceof Error ? startError.message : "No se pudieron iniciar los partidos.");
    } finally {
      setIniciandoPartidos(false);
    }
  };

  const groups = new Map<string, Grupo>();
  partidos.forEach((match) => {
    if (match.grupoId != null && match.grupoNombre) {
      groups.set(String(match.grupoId), { id: match.grupoId, nombre: match.grupoNombre });
    }
  });

  return (
    <PartidosPage
      nombreTorneo={tournament?.nombre ?? "Torneo"}
      tipoLiga={tournament?.tipoLiga}
      onPartidoActualizado={(partidoActualizado) => {
        setPartidos((actuales) => actuales.map((partido) => (
          String(partido.id) === String(partidoActualizado.id) ? partidoActualizado : partido
        )));
      }}
      puedeIniciar={partidos.length === 0}
      iniciandoPartidos={iniciandoPartidos}
      onIniciarPartidos={iniciarPartidos}
      actionError={actionError}
      grupos={[...groups.values()]}
      partidos={partidos}
      cargando={cargando}
      error={error}
    />
  );
}
