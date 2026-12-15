import { useEffect, useState, type FormEvent } from "react";
import { getPlayers } from "../../../RegisterPlayer/actions/playerServices";
import type { PlayerResponse } from "../../../player/interfaces/player-interface";
import type { Partido } from "../../interface/types";
import { updateMatch } from "../../actions/updateMatch";
import "./EditarPartidoModal.css";

interface Props {
  partido: Partido;
  onClose: () => void;
  onSave: (partido: Partido) => void;
}

function crearListaGoleadores(marcador: string, ids: number[] = []): string[] {
  const cantidad = marcador === "" ? 0 : Number(marcador);
  return Array.from({ length: cantidad }, (_, index) => String(ids[index] ?? ""));
}

export default function EditarPartidoModal({ partido, onClose, onSave }: Props) {
  const [jugadores, setJugadores] = useState<PlayerResponse[]>([]);
  const [cargandoJugadores, setCargandoJugadores] = useState(true);
  const [fechaHora, setFechaHora] = useState(partido.fechaHora.slice(0, 16));
  const [golesLocal, setGolesLocal] = useState(partido.golesLocal == null ? "" : String(partido.golesLocal));
  const [golesVisitante, setGolesVisitante] = useState(partido.golesVisitante == null ? "" : String(partido.golesVisitante));
  const [goleadoresLocal, setGoleadoresLocal] = useState(() => crearListaGoleadores(
    partido.golesLocal == null ? "" : String(partido.golesLocal),
    partido.goleadoresLocal,
  ));
  const [goleadoresVisitante, setGoleadoresVisitante] = useState(() => crearListaGoleadores(
    partido.golesVisitante == null ? "" : String(partido.golesVisitante),
    partido.goleadoresVisitante,
  ));
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    let active = true;
    const cargarJugadores = partido.torneoId == null
      ? Promise.reject(new Error("No se pudo identificar el torneo de este partido."))
      : getPlayers(partido.torneoId);

    cargarJugadores
      .then((data) => {
        if (active) setJugadores(data);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "No se pudieron cargar los jugadores.");
      })
      .finally(() => {
        if (active) setCargandoJugadores(false);
      });

    return () => { active = false; };
  }, [partido.torneoId]);

  function handleGolesLocalChange(value: string) {
    setGolesLocal(value);
    setGoleadoresLocal((current) => Array.from(
      { length: value === "" ? 0 : Number(value) },
      (_, index) => current[index] ?? "",
    ));
  }

  function handleGolesVisitanteChange(value: string) {
    setGolesVisitante(value);
    setGoleadoresVisitante((current) => Array.from(
      { length: value === "" ? 0 : Number(value) },
      (_, index) => current[index] ?? "",
    ));
  }

  function actualizarGoleadorLocal(index: number, jugadorId: string) {
    setGoleadoresLocal((current) => current.map((id, currentIndex) => currentIndex === index ? jugadorId : id));
  }

  function actualizarGoleadorVisitante(index: number, jugadorId: string) {
    setGoleadoresVisitante((current) => current.map((id, currentIndex) => currentIndex === index ? jugadorId : id));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if ((golesLocal === "") !== (golesVisitante === "")) {
      setError("Completa el marcador de ambos equipos o deja ambos campos vacíos.");
      return;
    }

    const marcadorLocal = golesLocal === "" ? null : Number(golesLocal);
    const marcadorVisitante = golesVisitante === "" ? null : Number(golesVisitante);
    const idsGoleadoresLocal = goleadoresLocal.filter(Boolean).map(Number);
    const idsGoleadoresVisitante = goleadoresVisitante.filter(Boolean).map(Number);
    const cambioMarcador = marcadorLocal !== (partido.golesLocal ?? null)
      || marcadorVisitante !== (partido.golesVisitante ?? null);
    const cambioGoleadores = idsGoleadoresLocal.join(",") !== (partido.goleadoresLocal ?? []).join(",")
      || idsGoleadoresVisitante.join(",") !== (partido.goleadoresVisitante ?? []).join(",");

    if (marcadorLocal !== null && marcadorVisitante !== null && (cambioMarcador || cambioGoleadores)) {
      if (idsGoleadoresLocal.length !== marcadorLocal || idsGoleadoresVisitante.length !== marcadorVisitante) {
        setError("Selecciona un jugador responsable por cada gol del marcador.");
        return;
      }
    }

    setGuardando(true);
    try {
      const partidoActualizado = await updateMatch({
        partidoId: partido.id,
        fechaHora,
        golesLocal: marcadorLocal,
        golesVisitante: marcadorVisitante,
        goleadoresLocal: idsGoleadoresLocal,
        goleadoresVisitante: idsGoleadoresVisitante,
      });
      onSave(partidoActualizado);
      onClose();
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : "No se pudo actualizar el partido.");
    } finally {
      setGuardando(false);
    }
  }

  function renderGoleadores(
    equipoNombre: string,
    marcador: string,
    seleccionados: string[],
    alCambiar: (index: number, jugadorId: string) => void,
  ) {
    const cantidad = marcador === "" ? 0 : Number(marcador);
    const jugadoresEquipo = jugadores.filter((jugador) => jugador.equipo === equipoNombre);
    return (
      <fieldset className="editar-partido__goleadores">
        <legend>Goleadores: {equipoNombre}</legend>
        {cantidad === 0 ? <p>Sin goles asignados.</p> : Array.from({ length: cantidad }, (_, index) => (
          <label className="editar-partido__field" key={`${equipoNombre}-${index}`}>
            <span>Gol {index + 1}</span>
            <select
              value={seleccionados[index] ?? ""}
              onChange={(event) => alCambiar(index, event.currentTarget.value)}
              disabled={cargandoJugadores || jugadoresEquipo.length === 0}
            >
              <option value="">Selecciona un jugador</option>
              {jugadoresEquipo.map((jugador) => (
                <option key={jugador.id} value={jugador.id}>{jugador.nombre} {jugador.apellido}</option>
              ))}
            </select>
          </label>
        ))}
        {!cargandoJugadores && cantidad > 0 && jugadoresEquipo.length === 0 && (
          <p className="editar-partido__sin-jugadores">No hay jugadores registrados para este equipo.</p>
        )}
      </fieldset>
    );
  }

  return (
    <div className="editar-partido__overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !guardando) onClose();
    }}>
      <section className="editar-partido" role="dialog" aria-modal="true" aria-labelledby="editar-partido-title">
        <header className="editar-partido__header">
          <div>
            <h2 id="editar-partido-title">Editar partido</h2>
            <p>{partido.local.nombre} vs. {partido.visitante.nombre}</p>
          </div>
          <button type="button" className="editar-partido__cerrar" onClick={onClose} disabled={guardando} aria-label="Cerrar">
            ×
          </button>
        </header>

        <form onSubmit={handleSubmit}>
          <label className="editar-partido__field">
            <span>Fecha y hora</span>
            <input type="datetime-local" value={fechaHora} onChange={(event) => setFechaHora(event.currentTarget.value)} />
          </label>

          <div className="editar-partido__marcador">
            <label className="editar-partido__field">
              <span>{partido.local.nombre}</span>
              <input type="number" min="0" max="99" step="1" value={golesLocal} onChange={(event) => handleGolesLocalChange(event.currentTarget.value)} />
            </label>
            <span aria-hidden="true">–</span>
            <label className="editar-partido__field">
              <span>{partido.visitante.nombre}</span>
              <input type="number" min="0" max="99" step="1" value={golesVisitante} onChange={(event) => handleGolesVisitanteChange(event.currentTarget.value)} />
            </label>
          </div>

          {renderGoleadores(partido.local.nombre, golesLocal, goleadoresLocal, actualizarGoleadorLocal)}
          {renderGoleadores(partido.visitante.nombre, golesVisitante, goleadoresVisitante, actualizarGoleadorVisitante)}

          {error && <p className="editar-partido__error" role="alert">{error}</p>}

          <footer className="editar-partido__actions">
            <button type="button" onClick={onClose} disabled={guardando}>Cancelar</button>
            <button type="submit" disabled={guardando || cargandoJugadores}>
              {guardando ? "Guardando…" : "Guardar partido"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
