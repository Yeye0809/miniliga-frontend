import { useState, type FormEvent } from "react";
import type { CoachResponse } from "../../coach/interfaces/coach.interface";
import type { PlayerResponse } from "../../player/interfaces/player-interface";
import { deactivateTeam, updateTeamName } from "../actions/manageTeam";
import type { TeamResponse } from "../interfaces/team.interface";

interface Props {
  team: TeamResponse;
  players: PlayerResponse[];
  coach?: CoachResponse;
  torneoId: number;
  onClose: () => void;
  onTeamUpdated: (team: TeamResponse, previousName: string) => void;
  onTeamDeactivated: (teamId: number) => void;
}

export function TeamDetailsModal({
  team,
  players,
  coach,
  torneoId,
  onClose,
  onTeamUpdated,
  onTeamDeactivated,
}: Props) {
  const [nombre, setNombre] = useState(team.nombre);
  const [editando, setEditando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setGuardando(true);
    try {
      const updatedTeam = await updateTeamName(team.id, torneoId, nombre);
      onTeamUpdated(updatedTeam, team.nombre);
      setEditando(false);
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : "No se pudo actualizar el equipo.");
    } finally {
      setGuardando(false);
    }
  }

  async function handleDeactivate() {
    if (!window.confirm(`¿Desactivar el equipo ${team.nombre}? Se conservarán sus datos, pero dejará de aparecer entre los equipos activos.`)) {
      return;
    }
    setError("");
    setGuardando(true);
    try {
      await deactivateTeam(team.id, torneoId);
      onTeamDeactivated(team.id);
    } catch (deactivateError: unknown) {
      setError(deactivateError instanceof Error ? deactivateError.message : "No se pudo desactivar el equipo.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="team-details-overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !guardando) onClose();
    }}>
      <section className="team-details" role="dialog" aria-modal="true" aria-labelledby="team-details-title">
        <header className="team-details__header">
          <div className="team-details__crest" aria-hidden="true">⚽</div>
          <div className="team-details__heading">
            {editando ? (
              <form className="team-details__edit-form" onSubmit={handleSave}>
                <h2 id="team-details-title">Editar equipo</h2>
                <label htmlFor="team-details-name">Nombre del equipo</label>
                <input id="team-details-name" value={nombre} onChange={(event) => setNombre(event.currentTarget.value)} maxLength={80} required />
                <div className="team-details__edit-actions">
                  <button type="button" onClick={() => { setNombre(team.nombre); setEditando(false); }} disabled={guardando}>Cancelar</button>
                  <button type="submit" disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</button>
                </div>
              </form>
            ) : (
              <>
                <h2 id="team-details-title">{team.nombre}</h2>
                <p>Equipo del torneo</p>
              </>
            )}
          </div>
          <button type="button" className="team-details__close" onClick={onClose} disabled={guardando} aria-label="Cerrar">×</button>
        </header>

        <section className="team-details__section" aria-labelledby="team-details-coach">
          <h3 id="team-details-coach">Entrenador</h3>
          {coach ? (
            <dl className="team-details__coach">
              <div><dt>Nombre</dt><dd>{coach.nombre} {coach.apellido}</dd></div>
              <div><dt>Cédula</dt><dd>{coach.cedula}</dd></div>
              <div><dt>Teléfono</dt><dd>{coach.telefono}</dd></div>
              {coach.correo && <div><dt>Correo</dt><dd>{coach.correo}</dd></div>}
            </dl>
          ) : <p className="team-details__empty">{team.entrenador || "Este equipo no tiene entrenador asignado."}</p>}
        </section>

        <section className="team-details__section" aria-labelledby="team-details-players">
          <h3 id="team-details-players">Jugadores <span>{players.length}</span></h3>
          {players.length > 0 ? (
            <ul className="team-details__players">
              {players.map((player) => (
                <li key={player.id}>
                  <div><strong>{player.nombre} {player.apellido}</strong><span>{player.posicion}</span></div>
                  <span>{player.telefono}</span>
                </li>
              ))}
            </ul>
          ) : <p className="team-details__empty">Este equipo todavía no tiene jugadores registrados.</p>}
        </section>

        {error && <p className="team-details__error" role="alert">{error}</p>}

        {!editando && <footer className="team-details__actions">
          <button type="button" className="team-details__deactivate" onClick={handleDeactivate} disabled={guardando}>
            {guardando ? "Procesando…" : "Eliminar"}
          </button>
          <button type="button" className="team-details__edit" onClick={() => { setError(""); setEditando(true); }} disabled={guardando}>
            Editar equipo
          </button>
        </footer>}
      </section>
    </div>
  );
}
