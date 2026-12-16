import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import { useTournament } from "../../context/useTournament";
import { createCoach, deactivateCoach, getCoaches, updateCoach } from "../../coach/actions/coachServices";
import type { CoachResponse } from "../../coach/interfaces/coach.interface";
import type { TeamResponse } from "../../team/interfaces/team.interface";
import "./CoachPage.css";

interface CoachFormData {
  nombre: string;
  apellido: string;
  cedula: string;
  correo: string;
  telefono: string;
  equipoId: string;
}

const EMPTY_FORM: CoachFormData = {
  nombre: "",
  apellido: "",
  cedula: "",
  correo: "",
  telefono: "",
  equipoId: "",
};

function CoachForm({
  torneoId,
  teams,
  coaches,
  coach,
  onClose,
  onSaved,
}: {
  torneoId: number;
  teams: TeamResponse[];
  coaches: CoachResponse[];
  coach?: CoachResponse;
  onClose: () => void;
  onSaved: (coach: CoachResponse) => void;
}) {
  const [formData, setFormData] = useState<CoachFormData>(() => coach ? {
    nombre: coach.nombre,
    apellido: coach.apellido,
    cedula: coach.cedula,
    correo: coach.correo ?? "",
    telefono: coach.telefono,
    equipoId: String(coach.equipoId),
  } : EMPTY_FORM);
  const [error, setError] = useState("");

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = event.currentTarget;
    setFormData((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      let savedCoach: CoachResponse;
      if (coach) {
        savedCoach = await updateCoach(coach.id, torneoId, formData);
      } else {
        const team = teams.find((candidate) => candidate.id === Number(formData.equipoId));
        if (!team) {
          throw new Error("Selecciona un equipo válido.");
        }

        savedCoach = await createCoach({
          ...formData,
          equipoId: team.id,
          equipo: team.nombre,
          torneoId,
        });
      }
      onSaved(savedCoach);
      onClose();
    } catch (createError: unknown) {
      setError(createError instanceof Error ? createError.message : "No se pudo guardar el entrenador.");
    }
  }

  return (
    <div className="coach-modal-overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="coach-modal" role="dialog" aria-modal="true" aria-labelledby="coach-modal-title">
        <header className="coach-modal__header">
          <div className="coach-modal__icon" aria-hidden="true">♟</div>
          <div>
            <h2 id="coach-modal-title">{coach ? "Editar entrenador" : "Agregar entrenador"}</h2>
            <p>{coach ? "Actualiza los datos del entrenador." : "Completa la información y asigna un equipo."}</p>
          </div>
          <button type="button" className="coach-modal__close" onClick={onClose} aria-label="Cerrar">×</button>
        </header>

        <form className="coach-form" onSubmit={handleSubmit}>
          <div className="coach-form__row">
            <label className="coach-form__field">
              <span>Nombre</span>
              <input name="nombre" value={formData.nombre} onChange={handleChange} required autoComplete="given-name" />
            </label>
            <label className="coach-form__field">
              <span>Apellido</span>
              <input name="apellido" value={formData.apellido} onChange={handleChange} required autoComplete="family-name" />
            </label>
          </div>
          <label className="coach-form__field">
            <span>Cédula</span>
            <input name="cedula" value={formData.cedula} onChange={handleChange} required />
          </label>
          <label className="coach-form__field">
            <span>Correo electrónico <small>(opcional)</small></span>
            <input type="email" name="correo" value={formData.correo} onChange={handleChange} autoComplete="email" />
          </label>
          <label className="coach-form__field">
            <span>Número de teléfono</span>
            <input type="tel" name="telefono" value={formData.telefono} onChange={handleChange} required autoComplete="tel" />
          </label>
          {coach ? (
            <div className="coach-form__field">
              <span>Equipo asignado</span>
              <input value={coach.equipo} readOnly />
            </div>
          ) : (
            <label className="coach-form__field">
              <span>Equipo</span>
              <select name="equipoId" value={formData.equipoId} onChange={handleChange} required>
                <option value="">Selecciona un equipo</option>
                {teams.map((team) => {
                  const hasCoach = coaches.some((existingCoach) => existingCoach.equipoId === team.id);
                  return <option key={team.id} value={team.id} disabled={hasCoach}>
                    {team.nombre}{hasCoach ? " (ya tiene entrenador)" : ""}
                  </option>
                })}
              </select>
            </label>
          )}
          {error && <p className="coach-form__error" role="alert">{error}</p>}
          <footer className="coach-form__actions">
            <button type="button" className="coach-form__cancel" onClick={onClose}>Cancelar</button>
            <button type="submit" className="coach-form__submit">{coach ? "Guardar cambios" : "Registrar entrenador"}</button>
          </footer>
        </form>
      </section>
    </div>
  );
}

function CoachTable({
  coaches,
  onEdit,
  onDeactivate,
  deactivatingCoachId,
}: {
  coaches: CoachResponse[];
  onEdit: (coach: CoachResponse) => void;
  onDeactivate: (coach: CoachResponse) => void;
  deactivatingCoachId: number | null;
}) {
  return (
    <section className="coaches-table" aria-label="Listado de entrenadores">
      <div className="coaches-table__scroll">
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Apellido</th>
              <th>Cédula</th>
              <th>Correo</th>
              <th>Teléfono</th>
              <th>Equipo</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {coaches.map((coach) => (
              <tr key={coach.id}>
                <td>{coach.nombre}</td>
                <td>{coach.apellido}</td>
                <td>{coach.cedula}</td>
                <td>{coach.correo || "—"}</td>
                <td>{coach.telefono}</td>
                <td>{coach.equipo}</td>
                <td>
                  <div className="coaches-table__actions">
                    <button
                      type="button"
                      className="coaches-table__edit"
                      onClick={() => onEdit(coach)}
                      disabled={deactivatingCoachId === coach.id}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="coaches-table__delete"
                      onClick={() => onDeactivate(coach)}
                      disabled={deactivatingCoachId === coach.id}
                    >
                      {deactivatingCoachId === coach.id ? "Eliminando…" : "Eliminar"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {coaches.length === 0 && (
              <tr>
                <td className="coaches-table__empty" colSpan={7}>No hay entrenadores que coincidan con los filtros.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function CoachPage() {
  const { torneoId: torneoIdParam } = useParams<{ torneoId: string }>();
  const torneoId = Number(torneoIdParam);
  const { teams, reLoadTeams } = useTournament();
  const [coaches, setCoaches] = useState<CoachResponse[]>([]);
  const [search, setSearch] = useState("");
  const [teamFilter, setTeamFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [deactivatingCoachId, setDeactivatingCoachId] = useState<number | null>(null);
  const [editingCoach, setEditingCoach] = useState<CoachResponse | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([getCoaches(torneoId), reLoadTeams()])
      .then(([loadedCoaches]) => {
        if (active) {
          setCoaches(loadedCoaches);
          setError("");
        }
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "No se pudieron cargar los entrenadores.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [torneoId, reLoadTeams]);

  const filteredCoaches = useMemo(() => coaches.filter((coach) => {
    const searchable = `${coach.nombre} ${coach.apellido} ${coach.cedula} ${coach.correo ?? ""} ${coach.telefono}`.toLowerCase();
    return coach.activo !== false
      && searchable.includes(search.toLowerCase())
      && (!teamFilter || coach.equipo === teamFilter);
  }), [coaches, search, teamFilter]);

  function closeForm() {
    setShowForm(false);
    setEditingCoach(null);
  }

  function handleCoachSaved(savedCoach: CoachResponse) {
    setCoaches((currentCoaches) => editingCoach
      ? currentCoaches.map((currentCoach) => currentCoach.id === savedCoach.id ? savedCoach : currentCoach)
      : [...currentCoaches, savedCoach]);
    void reLoadTeams().catch((loadError: unknown) => {
      setError(loadError instanceof Error ? loadError.message : "No se pudo actualizar el equipo asignado.");
    });
  }

  async function handleDeactivate(coach: CoachResponse) {
    if (!window.confirm(`¿Eliminar al entrenador ${coach.nombre} ${coach.apellido}? Se conservarán sus datos, pero dejará de aparecer entre los entrenadores activos.`)) {
      return;
    }

    setError("");
    setDeactivatingCoachId(coach.id);
    try {
      await deactivateCoach(coach.id, torneoId);
      setCoaches((currentCoaches) => currentCoaches.filter((currentCoach) => currentCoach.id !== coach.id));
      void reLoadTeams().catch((loadError: unknown) => {
        setError(loadError instanceof Error ? loadError.message : "No se pudo actualizar el equipo asignado.");
      });
    } catch (deactivateError: unknown) {
      setError(deactivateError instanceof Error ? deactivateError.message : "No se pudo desactivar el entrenador.");
    } finally {
      setDeactivatingCoachId(null);
    }
  }

  return (
    <main className="coaches-page">
      <header className="coaches-header">
        <div>
          <p className="coaches-header__eyebrow">Administración del torneo</p>
          <h1>Entrenadores</h1>
        </div>
        <button type="button" className="coaches-header__add" onClick={() => { setEditingCoach(null); setShowForm(true); }} disabled={teams.length === 0}>
          <span aria-hidden="true">+</span> Agregar entrenador
        </button>
      </header>

      <section className="coaches-toolbar" aria-label="Búsqueda y filtros">
        <label className="coaches-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Buscar entrenador..."
            aria-label="Buscar entrenador"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
          />
        </label>
        <label className="coaches-filter">
          <span>Equipo</span>
          <select value={teamFilter} onChange={(event) => setTeamFilter(event.currentTarget.value)}>
            <option value="">Todos los equipos</option>
            {teams.map((team) => <option key={team.id} value={team.nombre}>{team.nombre}</option>)}
          </select>
        </label>
      </section>

      {error && <p className="coaches-page__error" role="alert">{error}</p>}
      {loading ? <p className="coaches-page__message">Cargando entrenadores...</p> : (
        <CoachTable
          coaches={filteredCoaches}
          onEdit={(coach) => {
            setEditingCoach(coach);
            setShowForm(true);
          }}
          onDeactivate={handleDeactivate}
          deactivatingCoachId={deactivatingCoachId}
        />
      )}
      {teams.length === 0 && !loading && <p className="coaches-page__message">Primero debes registrar equipos para poder asignar entrenadores.</p>}

      {showForm && (
        <CoachForm
          torneoId={torneoId}
          teams={teams}
          coaches={coaches}
          coach={editingCoach ?? undefined}
          onClose={closeForm}
          onSaved={handleCoachSaved}
        />
      )}
    </main>
  );
}
