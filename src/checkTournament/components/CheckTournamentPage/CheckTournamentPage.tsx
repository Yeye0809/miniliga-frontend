import { useState } from 'react';
import { NavBar } from '../../../home/components/navbar/NavBar';
import { CheckTournamentSearch } from '../CheckTournamentSearch/CheckTournamentSearch';
import { CheckTournamentSummary } from '../CheckTournamentSummary/CheckTournamentSummary';
import { getTournamentSummaryByCode } from '../../actions/checkTournament';
import type { TournamentSummaryData } from '../../interfaces/checkTournament.interface';
import './CheckTournamentPage.css';

export function CheckTournamentPage() {
  const [tournament, setTournament] = useState<TournamentSummaryData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSearch(code: string) {
    setLoading(true);
    setError('');
    setTournament(null);
    try {
      setTournament(await getTournamentSummaryByCode(code));
    } catch (searchError: unknown) {
      setError(searchError instanceof Error ? searchError.message : 'No se pudo consultar el torneo.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="check-tournament-page">
      <NavBar />

      <main className="check-tournament-content">
        <p className="check-tournament-kicker">Consulta tu torneo</p>
        <h1 className="check-tournament-title">
          Encuentra tu competencia y revisa su resumen completo
        </h1>

        <CheckTournamentSearch onSearch={handleSearch} loading={loading} />

        {error && <p role="alert">{error}</p>}
        {tournament && <CheckTournamentSummary tournament={tournament} />}
      </main>
    </div>
  );
}
