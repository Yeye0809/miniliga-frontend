import { nextMockId, writeMockCollection } from "../../data/mockStore";
import type { TournamentRequets, TournamentResponse } from "../interfaces/Tournament.response";
import { getTournamentCollection } from "./tournamentStorage";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const CreateTournament = async( tournament  : TournamentRequets ) : Promise<TournamentResponse > => {
    const tournaments = getTournamentCollection();
    const existingCodes = new Set(tournaments.map((item) => item.codigo.toUpperCase()));
    let codigo = "";
    for (let attempt = 0; attempt < 20; attempt += 1) {
        const values = crypto.getRandomValues(new Uint8Array(12));
        const candidate = Array.from(values, (value) => CODE_ALPHABET[value % CODE_ALPHABET.length]).join("");
        codigo = `${candidate.slice(0, 4)}-${candidate.slice(4, 8)}-${candidate.slice(8)}`;
        if (!existingCodes.has(codigo)) {
            break;
        }
        codigo = "";
    }
    if (!codigo) {
        throw new Error("No se pudo generar un código único para el torneo.");
    }

    const createdTournament: TournamentResponse = {
        ...tournament,
        id: nextMockId(tournaments),
        codigo,
        activo: true,
        estado: "ACTIVO",
    };
    writeMockCollection("tournaments", [...tournaments, createdTournament]);
    return createdTournament;
}