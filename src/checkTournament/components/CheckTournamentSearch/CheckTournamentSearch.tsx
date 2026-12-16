import { useState, type FormEvent } from 'react';
import './CheckTournamentSearch.css';

interface CheckTournamentSearchProps {
  onSearch: (code: string) => void;
  loading: boolean;
}

export function CheckTournamentSearch({ onSearch, loading }: CheckTournamentSearchProps) {
  const [code, setCode] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(code);
  }

  return (
    <form className="check-tournament-form" aria-label="Buscar torneo" onSubmit={handleSubmit}>
      <input
        type="text"
        className="check-tournament-input"
        placeholder="Ingresa el código del torneo"
        aria-label="Código del torneo"
        value={code}
        onChange={(event) => setCode(event.currentTarget.value)}
        required
      />
      <button type="submit" className="check-tournament-button" disabled={loading}>
        {loading ? 'Buscando…' : 'Buscar'}
      </button>
    </form>
  );
}
