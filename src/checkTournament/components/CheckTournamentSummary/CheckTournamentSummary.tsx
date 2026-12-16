import { useState } from 'react';
import './CheckTournamentSummary.css';
import type { TournamentSummaryData } from '../../interfaces/checkTournament.interface';
import { PartidoProximoItem } from './PartidoProximoItem';
import { HistorialPartidoItem } from './HistorialPartidoItem';
import { TopScorersTable } from '../../../topScorers/components/TopScorersTable/TopScorersTable';

interface CheckTournamentSummaryProps {
  tournament: TournamentSummaryData;
}

export function CheckTournamentSummary({ tournament }: CheckTournamentSummaryProps) {
  const [activeTab, setActiveTab] = useState<'partidos' | 'goleadores'>('partidos');

  return (
    <section className="summary-panel" aria-label="Resumen del torneo buscado">
      <div className="summary-header">
        <div>
          <p className="summary-badge">Resumen del torneo</p>
          <h2>{tournament.name}</h2>
        </div>
        <span className="summary-code">{tournament.code}</span>
      </div>

      <div className="summary-grid">
        <div className="summary-card">
          <span className="card-label">Fecha de inicio</span>
          <strong>{tournament.startDate}</strong>
        </div>
        <div className="summary-card">
          <span className="card-label">Fecha de fin</span>
          <strong>{tournament.endDate}</strong>
        </div>
        <div className="summary-card highlight">
          <span className="card-label">Partidos jugados</span>
          <strong>{tournament.playedMatches}</strong>
        </div>
        <div className="summary-card">
          <span className="card-label">Próximos partidos</span>
          <strong>{tournament.upcomingMatches.length}</strong>
        </div>
      </div>

      <div className="details-grid">
        <div className="details-card details-card--compact">
          <h3>Próximos partidos</h3>
          <ul>
            {tournament.upcomingMatches.map((partido) => (
              <PartidoProximoItem key={partido.id} partido={partido} />
            ))}
            {tournament.upcomingMatches.length === 0 && <li>No hay partidos próximos programados.</li>}
          </ul>
        </div>

        <div className="details-card details-card--tabbed">
          <div className="tab-buttons" role="tablist" aria-label="Ver partidos o goleadores">
            <button
              type="button"
              className={activeTab === 'partidos' ? 'tab-button active' : 'tab-button'}
              onClick={() => setActiveTab('partidos')}
            >
              Partidos
            </button>
            <button
              type="button"
              className={activeTab === 'goleadores' ? 'tab-button active' : 'tab-button'}
              onClick={() => setActiveTab('goleadores')}
            >
              Goleadores
            </button>
          </div>

          {activeTab === 'partidos' ? (
            <div className="tab-content">
              <h3>Historial de partidos</h3>
              <ul className="match-history-list">
                {tournament.matchHistory.map((partido) => (
                  <HistorialPartidoItem key={partido.id} partido={partido} />
                ))}
                {tournament.matchHistory.length === 0 && <li>Aún no hay partidos finalizados.</li>}
              </ul>
            </div>
          ) : (
            <div className="tab-content">
              <h3>Tabla de goleadores</h3>
              {tournament.topScorers.length > 0
                ? <TopScorersTable scorers={tournament.topScorers} />
                : <p>Aún no hay goleadores registrados.</p>}
            </div>
          )}
        </div>
      </div>

    </section>
  );
}
