import { useEffect, useState } from "react"
import { PlayerHeader } from "../../player/components/playerHeader/PlayerHeader"
import { PlayerSearch } from "../../player/components/playerSearch/PlayerSearch"
import { PlayerTable } from "../../player/components/PlayerTable/PlayerTable"
import { TeamFilter } from "../../player/components/teamFilter/TeamFilter"
import {PlayerModal} from "../../RegisterPlayer/components/PlayerModal/PlayerModal"
import { useParams } from "react-router-dom"
import { useTournament } from "../../context/useTournament"
import type { PlayerResponse } from "../../player/interfaces/player-interface";


export const PlayerPage = () => {

  const {torneoId} = useParams<{torneoId : string}>(); 
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [search, setSearch] = useState("");
  const [teamFilter, setTeamFilter] = useState("");
  const [loadError, setLoadError] = useState("");
  const [editingPlayer, setEditingPlayer] = useState<PlayerResponse | null>(null);
  const { teams, torneoId: tournamentId, reLoadTeams } = useTournament();


  const openModal = () => {
    setEditingPlayer(null);
    setIsModalOpen(true);
  };
  const closeModal = () => {
    setEditingPlayer(null);
    setIsModalOpen(false);
  };

  useEffect(() => {
    reLoadTeams().catch((error: unknown) => {
      setLoadError(error instanceof Error ? error.message : "No se pudieron cargar los equipos.");
    });
  }, [tournamentId, reLoadTeams]);

  return (
    <main className="players-page">
      {loadError && <p role="alert">{loadError}</p>}
      <PlayerHeader onOpen={openModal}/>
      <section className="players-page__toolbar" aria-label="Búsqueda y filtros">
        <PlayerSearch value={search} onChange={setSearch} />
        <TeamFilter teams={teams} value={teamFilter} onChange={setTeamFilter} />
      </section>
      <PlayerTable
        search={search}
        teamFilter={teamFilter}
        onEdit={(player) => {
          setEditingPlayer(player);
          setIsModalOpen(true);
        }}
      />
      {
        isModalOpen && <PlayerModal torneoId={Number(torneoId)} onClose={closeModal} player={editingPlayer ?? undefined}/>
      }
    </main>
  )
}
