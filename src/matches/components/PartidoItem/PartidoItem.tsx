
import { useState } from "react";
import type { Partido } from "../../interface/types";
import "./PartidoItem.css";
import EditarPartidoModal from "./EditarPartidoModal";
import { finishMatch } from "../../actions/updateMatch";

interface Props {
  partido: Partido;
  onPartidoActualizado: (partido: Partido) => void;
}

function formatearFecha(fechaHora: string) {
  const fecha = new Date(fechaHora);
  if (Number.isNaN(fecha.getTime())) return { fecha: "Fecha por confirmar", hora: "" };
  return {
    fecha: new Intl.DateTimeFormat("es-CO", { day: "2-digit", month: "short", year: "numeric" }).format(fecha),
    hora: new Intl.DateTimeFormat("es-CO", { hour: "2-digit", minute: "2-digit", hour12: false }).format(fecha),
  };
}

function Equipo({ nombre, color, escudoUrl }: { nombre: string; color?: string; escudoUrl?: string | null }) {
  return <div className="partido-item__equipo">
    {escudoUrl ? <img className="partido-item__escudo" src={escudoUrl} alt={`Escudo de ${nombre}`} /> : <span className="partido-item__escudo partido-item__escudo--placeholder" style={{ "--equipo-color": color || "#2d73e8" } as React.CSSProperties} aria-hidden="true">◆</span>}
    <span className="partido-item__nombre" title={nombre}>{nombre}</span>
  </div>;
}

export default function PartidoItem({ partido, onPartidoActualizado }: Props) {
  const [editando, setEditando] = useState(false);
  const [finalizando, setFinalizando] = useState(false);
  const [errorFinalizacion, setErrorFinalizacion] = useState<string | null>(null);
  const { fecha, hora } = formatearFecha(partido.fechaHora);
  const tieneMarcador = partido.golesLocal != null && partido.golesVisitante != null;
  const estadoTexto = partido.estado === "FINALIZADO" ? "Finalizado" : partido.estado === "EN_JUEGO" ? "En juego" : "Pendiente";

  async function handleFinishMatch() {
    setErrorFinalizacion(null);
    setFinalizando(true);
    try {
      onPartidoActualizado(await finishMatch(partido.id));
    } catch (finishError: unknown) {
      setErrorFinalizacion(finishError instanceof Error ? finishError.message : "No se pudo finalizar el partido.");
    } finally {
      setFinalizando(false);
    }
  }

  return <>
    <article className="partido-item">
    <div className="partido-item__fecha"><span>{fecha}</span>{hora && <span>{hora}</span>}</div>
    <Equipo nombre={partido.local.nombre} color={partido.local.color} escudoUrl={partido.local.escudoUrl} />
    <div className="partido-item__marcador" aria-label={tieneMarcador ? `Marcador ${partido.golesLocal} a ${partido.golesVisitante}` : "Partido sin marcador"}>
      {tieneMarcador ? `${partido.golesLocal} - ${partido.golesVisitante}` : "— : —"}
    </div>
    <Equipo nombre={partido.visitante.nombre} color={partido.visitante.color} escudoUrl={partido.visitante.escudoUrl} />
    <div className="partido-item__acciones">
      <span className={`partido-item__estado partido-item__estado--${partido.estado.toLowerCase()}`}>{estadoTexto}</span>
      <button type="button" className="partido-item__editar" onClick={() => setEditando(true)}>Editar partido</button>
      {partido.estado !== "FINALIZADO" && <button
        type="button"
        className="partido-item__finalizar"
        onClick={handleFinishMatch}
        disabled={finalizando}
      >
        {finalizando ? "Finalizando…" : "Finalizar partido"}
      </button>}
    </div>
    {errorFinalizacion && <p className="partido-item__error" role="alert">{errorFinalizacion}</p>}
    </article>
    {editando && <EditarPartidoModal
      partido={partido}
      onClose={() => setEditando(false)}
      onSave={onPartidoActualizado}
    />}
  </>;
}
