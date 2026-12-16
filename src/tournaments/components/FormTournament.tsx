import React, { useState, type ChangeEvent, type Dispatch, type SetStateAction } from "react";
import { CreateTournament } from "../actions/createTournament";
import type { TournamentModality, TournamentRequets, TournamentResponse, TournamentTeamCount } from "../interfaces/Tournament.response";


interface Props{
    onTournamentCreate : Dispatch<SetStateAction<TournamentResponse[]>>
}

export const FormTournament = ({onTournamentCreate} : Props) => {

    const [form, setForm] = useState<TournamentRequets>({
        nombre: '',
        descripcion: '',
        fechaInicio: '',
        fechaFin: '',
        cantidadEquipos: 8,
        modalidad: 'futbol-5',
        faseGruposEliminatorias: false,
        tipoLiga: false,
    })
    const [error, setError] = useState("");
    const [createdCode, setCreatedCode] = useState("");

    const handleChange = (  e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> ) =>{
        const {name, value} = e.target;

        setForm((prev) => ({
            ...prev,
            [name] : value
        }))
    }

    const handleTeamCountChange = (e: ChangeEvent<HTMLSelectElement>) => {
        const teamCounts: Record<string, TournamentTeamCount> = {
            "8": 8,
            "16": 16,
            "32": 32,
        };
        const value = e.currentTarget.value;
        const cantidadEquipos = teamCounts[value];

        if (cantidadEquipos === undefined) {
            return;
        }

        setForm((prev) => ({
            ...prev,
            cantidadEquipos,
        }));
    }

    const handleModalityChange = (e: ChangeEvent<HTMLSelectElement>) => {
        const modalities: Record<string, TournamentModality> = {
            "futbol-5": "futbol-5",
            "futbol-7": "futbol-7",
            "futbol-8": "futbol-8",
            "futbol-11": "futbol-11",
        };
        const modalidad = modalities[e.currentTarget.value];

        if (modalidad === undefined) {
            return;
        }

        setForm((prev) => ({
            ...prev,
            modalidad,
        }));
    }

    const handleFormatChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.currentTarget;

        if (name === "faseGruposEliminatorias") {
            setForm((prev) => ({
                ...prev,
                faseGruposEliminatorias: checked,
                tipoLiga: false,
            }));
        } else {
            setForm((prev) => ({
                ...prev,
                faseGruposEliminatorias: false,
                tipoLiga: checked,
            }));
        }
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");
        setCreatedCode("");

        try {
            const tournamentCreated = await CreateTournament(form);

            onTournamentCreate((tournamentCurrent) => [...tournamentCurrent, tournamentCreated]);
            setCreatedCode(tournamentCreated.codigo);

            setForm({
                nombre: '',
                descripcion: '',
                fechaInicio: '',
                fechaFin: '',
                cantidadEquipos: 8,
                modalidad: 'futbol-5',
                faseGruposEliminatorias: false,
                tipoLiga: false,
            });
            
        } catch (error) {
            setError(error instanceof Error ? error.message : "No se pudo crear el torneo.");
        }
        
    }

  return (
     <form onSubmit={handleSubmit} className="form">

        <div className="field">
            <label htmlFor="nombre" className="label">Nombre del torneo</label>
            <input type="text" id="nombre" name="nombre" className="input" placeholder="Ingrese el nombre del torneo" required
                value={form.nombre} onChange={handleChange}
            />
        </div>

        <div className="field">
            <label htmlFor="descripcion" className="label">Descripción</label>
            <textarea id="descripcion" name="descripcion" className="input textarea" placeholder="Ingrese una breve descripción del torneo"
                value={form.descripcion} onChange={handleChange}
            ></textarea>
        </div>

        <div className="tournament-configuration">
            <div className="tournament-selects">
                <div className="field team-count-field">
                    <label htmlFor="cantidad-equipos" className="label">Cantidad de equipos</label>
                    <select
                        id="cantidad-equipos"
                        name="cantidadEquipos"
                        className="input team-count-select"
                        value={form.cantidadEquipos}
                        onChange={handleTeamCountChange}
                        required
                    >
                        <option value="8">8 equipos</option>
                        <option value="16">16 equipos</option>
                        <option value="32">32 equipos</option>
                    </select>
                </div>

                <div className="field modality-field">
                    <label htmlFor="modalidad" className="label">Modalidad</label>
                    <select
                        id="modalidad"
                        name="modalidad"
                        className="input modality-select"
                        value={form.modalidad}
                        onChange={handleModalityChange}
                        required
                    >
                        <option value="futbol-5">futbol-5</option>
                        <option value="futbol-7">futbol-7</option>
                        <option value="futbol-8">futbol-8</option>
                        <option value="futbol-11">futbol-11</option>
                    </select>
                </div>
            </div>

            <div className="tournament-format-row">
                <fieldset className="field tournament-formats">
                    <legend className="label">Formato del torneo</legend>
                    <label className="checkbox-option">
                        <input
                            type="checkbox"
                            name="faseGruposEliminatorias"
                            checked={form.faseGruposEliminatorias}
                            onChange={handleFormatChange}
                        />
                        <span>FaseGrupos+Eliminatorias</span>
                    </label>
                    <label className="checkbox-option">
                        <input
                            type="checkbox"
                            name="tipoLiga"
                            checked={form.tipoLiga}
                            onChange={handleFormatChange}
                        />
                        <span>TIPO-LIGA</span>
                    </label>
                </fieldset>
                    {(form.faseGruposEliminatorias || form.tipoLiga) && (
                        <p className="tournament-format-description" role="status" aria-live="polite">
                            {form.faseGruposEliminatorias
                                ? "Se generaran grupos de 4 equipos, avanzan a eliminatorias los 2 equipos con mas puntos de cada grupo, Puntos: victoria:3, empate:1, derrota: 0"
                                : "Todos contra todos, el equipo con mas puntos al final de la temporada gana Puntos: victoria:3, empate:1, derrota: 0"}
                        </p>
                    )}
            </div>
        </div>

        <div className="field-row">
            <div className="field">
                <label htmlFor="fecha-inicio" className="label">Fecha de inicio</label>
                <div className="input-wrap">
                <input type="date" id="fecha-inicio" name="fechaInicio" className="input input-date" required
                    value={form.fechaInicio} onChange={handleChange}
                />
                <svg className="icon-calendar" viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="4" y="5.5" width="16" height="14.5" rx="2" />
                    <path d="M4 10h16" />
                    <path d="M8.5 3.5v3M15.5 3.5v3" />
                </svg>
                </div>
            </div>

            <div className="field">
                <label htmlFor="fecha-fin" className="label">Fecha de finalización</label>
                <div className="input-wrap">
                <input type="date" id="fecha-fin" name="fechaFin" className="input input-date" required
                    value={form.fechaFin} onChange={handleChange}
                />
                <svg className="icon-calendar" viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="4" y="5.5" width="16" height="14.5" rx="2" />
                    <path d="M4 10h16" />
                    <path d="M8.5 3.5v3M15.5 3.5v3" />
                </svg>
                </div>
            </div>
        </div>

        <button type="submit" className="btn btn-primary">
            <svg className="icon-save" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14 3.5H7.5A1.5 1.5 0 0 0 6 5v14a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19V7.5L14 3.5z" />
                <path d="M14 3.5V7.5h4" />
                <path d="M9 12.5h6M9 15.5h6" />
            </svg>
            Crear torneo
        </button>
        {createdCode && <p role="status">Torneo creado. Código de consulta: <strong>{createdCode}</strong></p>}
        {error && <p role="alert">{error}</p>}

    </form>
  )
}
