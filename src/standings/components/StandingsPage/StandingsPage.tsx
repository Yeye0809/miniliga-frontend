import { useEffect, useState } from "react";
import { StandingsTable } from '../StandingsTable/StandingsTable';
import './StandingsPage.css';
import { useNavigate } from "react-router-dom";
import { useTournament } from "../../../context/useTournament";
import { getTournamentById } from "../../../TournamentPanel/actions/getTournamentById";
import { getTournamentMatches } from "../../../matches/actions/getUpcomingMatches";
import { calcularTablasPosiciones } from "../../actions/standings";
import type { GrupoPosicion } from "../../interfaces/standings.interface";

export function StandingsPage() {
  const navigate = useNavigate();
  const { torneoId } = useTournament();
  const [tablas, setTablas] = useState<GrupoPosicion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([getTournamentById(torneoId), getTournamentMatches(torneoId)])
      .then(([torneo, partidos]) => {
        if (active) setTablas(calcularTablasPosiciones(partidos, torneo.tipoLiga));
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "No se pudieron cargar las posiciones.");
      })
      .finally(() => {
        if (active) setCargando(false);
      });

    return () => { active = false; };
  }, [torneoId]);

  return (
    <main className="content standings-page">
      <header className="page-header">
        <div className="page-header-left">
          <button className="back-btn" aria-label="Volver al panel" onClick={() => navigate("..")}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5" /><path d="M12 19l-7-7 7-7" /></svg>
          </button>
          <h1>Tabla de posiciones</h1>
        </div>
      </header>

      {cargando ? <p className="standings-page__message">Cargando posiciones…</p>
        : error ? <p className="standings-page__message standings-page__message--error" role="alert">{error}</p>
        : tablas.length > 0 ? <section className="standings-page__groups" aria-label="Tablas de posiciones">
        {tablas.map((grupo) => (
          <StandingsTable key={grupo.nombre} grupo={grupo} />
        ))}
      </section> : <p className="standings-page__message">Las tablas estarán disponibles cuando inicies los partidos desde la vista Partidos.</p>}
    </main>
  );
}
