
import { useEffect, useState } from 'react';
import { EquipoGrid } from '../../team/components/TeamGrid';
import { TeamForm } from '../../team/components/TeamForm/TeamForm';
import { TeamDetailsModal } from '../../team/components/TeamDetailsModal';

import './TeamPage.css';
import { useTournament } from '../../context/useTournament';
import { useNavigate } from "react-router-dom";
import { getTournamentMatches } from "../../matches/actions/getUpcomingMatches";
import { getCoachesByTournament } from "../../team/actions/manageTeam";
import type { CoachResponse } from "../../coach/interfaces/coach.interface";
import type { TeamResponse } from "../../team/interfaces/team.interface";


export function TeamPage(){

    const {reLoadTeams, reLoadPlayers, reloadTournament, torneoId, teams, players, setTeams, setPlayers, tournament } = useTournament();
    const navigate = useNavigate();

    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [partidosIniciados, setPartidosIniciados] = useState(false);
    const [cargandoLimites, setCargandoLimites] = useState(true);
    const [selectedTeam, setSelectedTeam] = useState<TeamResponse | null>(null);
    const [coaches, setCoaches] = useState<CoachResponse[]>([]);
    
    useEffect(()=>{      
        let active = true;
        Promise.all([reLoadTeams(), reLoadPlayers(), reloadTournament(), getTournamentMatches(torneoId), getCoachesByTournament(torneoId)])
            .then(([, , , partidos, loadedCoaches]) => {
                if (active) {
                    setPartidosIniciados(partidos.length > 0);
                    setCoaches(loadedCoaches);
                    setLoadError("");
                }
            })
            .catch((error: unknown) => {
                if (active) setLoadError(error instanceof Error ? error.message : "No se pudo cargar la información del torneo.");
            })
            .finally(() => {
                if (active) setCargandoLimites(false);
            });
        return () => { active = false; };
    },[torneoId, reLoadTeams, reLoadPlayers, reloadTournament])

    const filteredTeams = teams.filter( team => team.activo !== false && team.nombre.toLowerCase().includes(search.toLowerCase()));
    const tournamentIsCurrent = tournament?.id === torneoId;
    const equiposActivos = teams.filter((team) => team.activo !== false);
    const limiteDeEquiposAlcanzado = tournament !== null && equiposActivos.length >= tournament.cantidadEquipos;
    const bloquearAgregarEquipo = cargandoLimites || Boolean(loadError) || !tournamentIsCurrent || partidosIniciados || limiteDeEquiposAlcanzado;
   
    if( !torneoId ){
        return <h1>Torneo no existe</h1>
    }

    return(
    <main className="content">
        {loadError && <p role="alert">{loadError}</p>}

        <header className="page-header">
            <div className="page-header-left">
                <button className="back-btn" aria-label="Volver al panel" onClick={() => navigate("..")}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
                </button>
                <h1>Equipos</h1>
            </div>
            <button 
                className="add-team-btn"
                onClick={ () => setShowForm(true) }
                disabled={bloquearAgregarEquipo}
                aria-describedby="team-limit-status"
                >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
                Agregar equipo
            </button>
        </header>

        <p className={`team-limit-status${partidosIniciados ? " team-limit-status--locked" : ""}`} id="team-limit-status" role="status">
            {cargandoLimites || !tournamentIsCurrent
                ? "Cargando límite de equipos…"
                : partidosIniciados
                    ? "No se pueden agregar equipos porque los partidos ya fueron iniciados."
                    : `${equiposActivos.length} de ${tournament.cantidadEquipos} equipos registrados.`}
        </p>

        <div className="search-bar">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            <input 
                type="text" placeholder="Buscar equipo..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
            />
        </div>

        { showForm && !bloquearAgregarEquipo && (
            <div className='modal-overlay'>
                <div className='modal-containers'>
                    <TeamForm onClose={()=>setShowForm(false)} torneoId={Number(torneoId)} 
                    onTeamCreate={(newTeam) => {
                        setTeams(currentTeams => [...currentTeams, newTeam]);
                    }}/>
                </div>
            </div>
            )
        }

        <EquipoGrid teams={filteredTeams} players={players} onTeamSelect={setSelectedTeam}/>

        {selectedTeam && <TeamDetailsModal
            team={selectedTeam}
            players={players.filter((player) => player.equipo === selectedTeam.nombre)}
            coach={coaches.find((coach) => coach.equipoId === selectedTeam.id)}
            torneoId={torneoId}
            onClose={() => setSelectedTeam(null)}
            onTeamUpdated={(updatedTeam, previousName) => {
                setTeams((currentTeams) => currentTeams.map((team) => team.id === updatedTeam.id ? updatedTeam : team));
                setPlayers((currentPlayers) => currentPlayers.map((player) => (
                    player.equipo === previousName ? { ...player, equipo: updatedTeam.nombre } : player
                )));
                setCoaches((currentCoaches) => currentCoaches.map((coach) => (
                    coach.equipoId === updatedTeam.id ? { ...coach, equipo: updatedTeam.nombre } : coach
                )));
                setSelectedTeam(updatedTeam);
            }}
            onTeamDeactivated={(teamId) => {
                setTeams((currentTeams) => currentTeams.filter((team) => team.id !== teamId));
                setSelectedTeam(null);
            }}
        />}

    </main>
    )
}