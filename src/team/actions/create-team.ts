import { mockMatches, mockTeams } from "../../data/mockData";
import { nextMockId, readMockCollection, writeMockCollection } from "../../data/mockStore";
import type { TeamRequest, TeamResponse } from "../interfaces/team.interface";
import { getTournamentCollection } from "../../tournaments/actions/tournamentStorage";


export const createTeam = async ( teamData : TeamRequest)  => {
    const teams = readMockCollection("teams", mockTeams);
    const tournament = getTournamentCollection()
        .find((item) => item.id === teamData.torneo && item.activo !== false);
    if (!tournament) {
        throw new Error("No se puede crear un equipo para un torneo inexistente.");
    }
    const tournamentTeams = teams.filter((team) => Number(team.torneo) === teamData.torneo);
    const equiposActivos = tournamentTeams.filter((team) => team.activo !== false);
    if (readMockCollection("matches", mockMatches).some((match) => match.torneoId === teamData.torneo)) {
        throw new Error("No se pueden agregar equipos después de iniciar los partidos.");
    }
    if (equiposActivos.length >= tournament.cantidadEquipos) {
        throw new Error(`Este torneo ya tiene el máximo de ${tournament.cantidadEquipos} equipos.`);
    }
    if (tournamentTeams.some((team) =>
        team.nombre.toLocaleLowerCase() === teamData.nombre.trim().toLocaleLowerCase()
    )) {
        throw new Error("Ya existe un equipo con ese nombre en este torneo.");
    }

    const createdTeam: TeamResponse = {
        id: nextMockId(teams),
        nombre: teamData.nombre.trim(),
        torneo: String(teamData.torneo),
        activo: true,
    };
    writeMockCollection("teams", [...teams, createdTeam]);
    return createdTeam;
}
