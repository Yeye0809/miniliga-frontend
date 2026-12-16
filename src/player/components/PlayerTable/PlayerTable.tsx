import { PlayerRow } from "../PlayerRow/PlayerRow";

import './PlayerTable.css';
import { useEffect, useState } from "react";
import { useTournament } from "../../../context/useTournament";
import { deactivatePlayer } from "../../actions/managePlayer";
import type { PlayerResponse } from "../../interfaces/player-interface";

interface PlayerTableProps {
  search: string;
  teamFilter: string;
  onEdit: (player: PlayerResponse) => void;
}

export const PlayerTable = ({ search, teamFilter, onEdit }: PlayerTableProps) => {

  const {players, reLoadPlayers, setPlayers, torneoId} = useTournament();
  const [error, setError] = useState("");
  const [deactivatingPlayerId, setDeactivatingPlayerId] = useState<number | null>(null);

   useEffect(()=>{ 
      let active = true;
      reLoadPlayers().catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "No se pudieron cargar los jugadores.");
      });
      return () => { active = false; };
    },[torneoId, reLoadPlayers]);

    async function handleDeactivate(player: PlayerResponse) {
      if (!window.confirm(`¿Eliminar a ${player.nombre} ${player.apellido}? Se conservarán sus datos, pero dejará de aparecer entre los jugadores activos.`)) {
        return;
      }

      setError("");
      setDeactivatingPlayerId(player.id);
      try {
        await deactivatePlayer(player.id, torneoId);
        setPlayers((currentPlayers) => currentPlayers.filter((currentPlayer) => currentPlayer.id !== player.id));
      } catch (deactivateError: unknown) {
        setError(deactivateError instanceof Error ? deactivateError.message : "No se pudo desactivar el jugador.");
      } finally {
        setDeactivatingPlayerId(null);
      }
    }

    const filteredPlayers = players.filter((player) => {
      const searchable = `${player.nombre} ${player.apellido} ${player.telefono}`.toLowerCase();
      return player.activo !== false
        && searchable.includes(search.toLowerCase())
        && (!teamFilter || player.equipo === teamFilter);
    });

  return (
   <section className="players-table" aria-label="Listado de jugadores">
      {error && <p role="alert">{error}</p>}
      <div className="players-table__scroll">
        <table className="players-table__table">
          <thead className="players-table__head">
            <tr>
              <th className="players-table__heading players-table__heading--left">Nombre</th>
              <th className="players-table__heading players-table__heading--left">Apellido</th>
              <th className="players-table__heading players-table__heading--left">Teléfono</th>
              <th className="players-table__heading players-table__heading--left">Posición</th>
              <th className="players-table__heading players-table__heading--left">Equipo</th>
              <th className="players-table__heading">Goles</th>
              <th className="players-table__heading">Nº camiseta</th>
              <th className="players-table__heading">Amarillas</th>
              <th className="players-table__heading">Rojas</th>
              <th className="players-table__heading players-table__heading--actions">
                <span className="players-table__sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredPlayers.map((player) => (
              <PlayerRow
                key={player.id}
                playerProps={player}
                onDeactivate={handleDeactivate}
                onEdit={onEdit}
                deactivating={deactivatingPlayerId === player.id}
              />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
