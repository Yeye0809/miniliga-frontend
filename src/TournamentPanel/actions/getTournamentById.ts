import type { TournamentResponse } from "../../tournaments/interfaces/Tournament.response";
import { getTournamentCollection } from "../../tournaments/actions/tournamentStorage";

export const getTournamentById = async(torneoId: number): Promise<TournamentResponse> => {
    const tournament = getTournamentCollection()
        .find((item) => item.id === torneoId && item.activo !== false);

    if (!tournament) {
        throw new Error("No se encontró el torneo solicitado.");
    }

    return tournament;
}