
import { EquipoCard } from "./TeamCard";
import type { TeamResponse } from "../interfaces/team.interface";
import type { PlayerResponse } from "../../player/interfaces/player-interface";

interface TeamsProps{
    teams : TeamResponse[];
    players: PlayerResponse[];
    onTeamSelect: (team: TeamResponse) => void;
}

export function EquipoGrid( {teams, players, onTeamSelect} : TeamsProps){

    return (
        <div className="teams-grid">
            {teams.length === 0
                ? <p className="teams-grid__empty">No hay equipos activos que coincidan con la búsqueda.</p>
                :
                teams.map(team => (
                    <EquipoCard
                        key={team.id}
                        team={team}
                        playerCount={players.filter((player) => player.equipo === team.nombre).length}
                        onSelect={onTeamSelect}
                    />
                ))
            }
        </div>
    )
}