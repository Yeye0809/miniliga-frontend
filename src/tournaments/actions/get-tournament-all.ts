import type { TournamentResponse } from "../interfaces/Tournament.response";
import { getTournamentCollection } from "./tournamentStorage";

export const getTournamentAll = async() : Promise<TournamentResponse[]>=>{
    return getTournamentCollection()
        .filter((tournament) => tournament.activo !== false);
}