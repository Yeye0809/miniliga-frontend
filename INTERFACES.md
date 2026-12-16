# Referencia de interfaces y tipos

Documento de consulta independiente: no se importa desde el código ni participa en la ejecución de la aplicación. Resume las interfaces y alias TypeScript declarados en `src/`.

**Convenciones:** `?` indica un campo opcional; `| null` indica que el valor también puede ser explícitamente nulo; `[]` indica una lista. Los nombres de campos se conservan como están en el código.

## Modelos y datos del dominio

### Entrenadores — `src/coach/interfaces/coach.interface.ts`

`CoachResponse` representa un entrenador registrado y su asociación a un único equipo y torneo. Si `activo` falta en datos existentes, se considera activo.

| Campo | Tipo |
|---|---|
| `id` | `number` |
| `nombre` | `string` |
| `apellido` | `string` |
| `cedula` | `string` |
| `correo` | `string` (opcional) |
| `telefono` | `string` |
| `equipoId` | `number` |
| `equipo` | `string` |
| `torneoId` | `number` |
| `activo` | `boolean` (opcional) |

`CoachRequest` es el tipo de datos enviado al crear un entrenador: contiene todos los campos de `CoachResponse` excepto `id` (`Omit<CoachResponse, "id">`).

### Jugadores — `src/player/interfaces/player-interface.ts`

`Position` es una unión de valores: `"PORTERO" | "DEFENSA" | "MEDIOCAMPISTA" | "DELANTERO"`.

`PlayerResponse` representa un jugador registrado. Si `activo` falta en datos existentes, se considera activo.

| Campo | Tipo |
|---|---|
| `id` | `number` |
| `nombre` | `string` |
| `apellido` | `string` |
| `telefono` | `string` |
| `posicion` | `Position` |
| `equipo` | `string` |
| `goals` | `number` (opcional) |
| `shirtNumber` | `number` (opcional) |
| `yellowCards` | `number` (opcional) |
| `redCards` | `number` (opcional) |
| `torneoId` | `number` (opcional) |

`PlayerRequest` describe los datos del formulario de registro:

| Campo | Tipo |
|---|---|
| `nombre` | `string` |
| `apellido` | `string` |
| `telefono` | `string` |
| `posicion` | `Position | ""` |
| `equipo` | `string` |
| `shirtNumber` | `string` |
| `torneoId` | `number` (opcional) |

### Equipos — `src/team/interfaces/team.interface.ts`

`TeamResponse` representa un equipo del torneo.

| Campo | Tipo |
|---|---|
| `id` | `number` |
| `nombre` | `string` |
| `torneo` | `string` |
| `activo` | `boolean` (opcional; si falta, el equipo se considera activo) |
| `entrenador` | `string` (opcional) |
| `jugadores` | `string[]` (opcional) |

`TeamRequest`, usado para crear un equipo, tiene `nombre: string` y `torneo: number`.

### Torneos — `src/tournaments/interfaces/Tournament.response.ts`

Alias usados por los campos del torneo:

| Tipo | Valores |
|---|---|
| `TournamentStatus` | `"ACTIVO" \| "PAUSADO" \| "FINALIZADO"` |
| `TournamentTeamCount` | `8 \| 16 \| 32` |
| `TournamentModality` | `"futbol-5" \| "futbol-7" \| "futbol-8" \| "futbol-11"` |

`TournamentResponse` representa un torneo existente.

| Campo | Tipo |
|---|---|
| `id` | `number` |
| `codigo` | `string` (único entre los torneos guardados; formato `XXXX-XXXX-XXXX`) |
| `nombre` | `string` |
| `fechaInicio` | `string` |
| `fechaFin` | `string` |
| `activo` | `boolean` |
| `estado` | `TournamentStatus` (opcional) |
| `descripcion` | `string` |
| `cantidadEquipos` | `TournamentTeamCount` |
| `modalidad` | `TournamentModality` |
| `faseGruposEliminatorias` | `boolean` |
| `tipoLiga` | `boolean` |

`TournamentRequets` (nombre usado en el código) representa los datos de creación. Sus campos son `nombre: string`, `fechaInicio: string`, `fechaFin: string`, `descripcion: string`, `cantidadEquipos: TournamentTeamCount`, `modalidad: TournamentModality`, `faseGruposEliminatorias: boolean` y `tipoLiga: boolean`.

`TournamentUpdateRequest` representa los datos editables del torneo. Extiende `Pick<TournamentRequets, "nombre" | "fechaInicio" | "fechaFin" | "descripcion">` y agrega `estado: TournamentStatus`.

### Partidos y grupos — `src/matches/interface/types.ts`

Alias de estado y fase:

| Tipo | Valores |
|---|---|
| `EstadoPartido` | `"PENDIENTE" \| "FINALIZADO" \| "EN_JUEGO"` |
| `FasePartido` | `"LIGA" \| "GRUPOS" \| "OCTAVOS" \| "CUARTOS" \| "SEMIFINAL" \| "FINAL"` |

`EquipoPartido` identifica a uno de los equipos en un partido: `id: number | string`, `nombre: string`, `color?: string` y `escudoUrl?: string | null`.

`Partido` representa un encuentro:

| Campo | Tipo |
|---|---|
| `id` | `number | string` |
| `torneoId` | `number` (opcional) |
| `grupoId` | `number | string | null` (opcional) |
| `grupoNombre` | `string | null` (opcional) |
| `fase` | `FasePartido` |
| `local` | `EquipoPartido` |
| `visitante` | `EquipoPartido` |
| `fechaHora` | `string` |
| `golesLocal` | `number | null` (opcional) |
| `golesVisitante` | `number | null` (opcional) |
| `goleadoresLocal` | `number[]` (opcional; identificadores de jugadores) |
| `goleadoresVisitante` | `number[]` (opcional; identificadores de jugadores) |
| `estado` | `EstadoPartido` |

`Grupo` identifica un grupo con `id: number | string` y `nombre: string`.

### Otros modelos

| Interfaz | Archivo / pertenencia | Campos |
|---|---|---|
| `MatcheResponse` | `src/matches/interface/matche-response.ts`; datos resumidos de partido para paneles. | `idPartido: number`, `equipoA: string`, `equipoB: string`, `finalizado: boolean`, `fase: string`, `fecha: string`. |
| `MatchUpdate` | `src/matches/actions/updateMatch.ts`; valores para actualizar marcador y fecha. | `partidoId: number \| string`, `fechaHora: string`, `golesLocal: number \| null`, `golesVisitante: number \| null`, `goleadoresLocal: number[]`, `goleadoresVisitante: number[]`. |
| `EquipoPosicion` | `src/standings/interfaces/standings.interface.ts`; estadísticas de un equipo en la tabla. | `nombre: string`, `pj: number`, `g: number`, `e: number`, `p: number`, `gf: number`, `gc: number`, `dg: number`, `puntos: number`. |
| `GrupoPosicion` | `src/standings/interfaces/standings.interface.ts`; una tabla identificada por grupo o liga. | `nombre: string`, `equipos: EquipoPosicion[]`. |
| `TopScorer` | `src/topScorers/interfaces/topScorer.interface.ts`; resumen de un goleador. | `nombre: string`, `apellido: string`, `equipo: string`, `goles: number`. |
| `TournamentSummaryData` | `src/checkTournament/interfaces/checkTournament.interface.ts`; resumen público de torneo. | `name: string`, `code: string`, `startDate: string`, `endDate: string`, `playedMatches: number`, `upcomingMatches: Partido[]`, `matchHistory: Partido[]`, `topScorers: TopScorer[]`. |
| `MockUser` | `src/auth/mockAuth.ts`; datos públicos del usuario de autenticación local. | `firstName: string`, `lastName: string`, `identityNumber: string`, `phone: string`, `email: string`. |
| `StoredUser` | `src/auth/mockAuth.ts`; usuario guardado localmente; extiende `MockUser`. | Agrega `salt: string` y `passwordHash: string`. |

## Estado compartido y presentación

### Contexto del torneo — `src/context/`

`TournamentProviderProps` son las propiedades del proveedor React: `children: ReactNode` y `torneoId: number`.

`TournamentContextProps` describe los valores disponibles en el contexto:

| Campo | Tipo |
|---|---|
| `players` | `PlayerResponse[]` |
| `teams` | `TeamResponse[]` |
| `torneoId` | `number` |
| `tournament` | `TournamentResponse | null` |
| `setPlayers` | `React.Dispatch<React.SetStateAction<PlayerResponse[]>>` |
| `setTeams` | `React.Dispatch<React.SetStateAction<TeamResponse[]>>` |
| `setTournament` | `React.Dispatch<React.SetStateAction<TournamentResponse | null>>` |
| `reLoadTeams` | `() => Promise<void>` |
| `reLoadPlayers` | `() => Promise<void>` |
| `reloadTournament` | `() => Promise<void>` |

### Tipos de interfaz general — `src/types.ts`

| Tipo | Campos | Descripción |
|---|---|---|
| `SidebarMenuItem` | `id: string`, `label: string`, `icon: LucideIcon` | Elemento del menú lateral. |
| `DashboardTab` | `id: string`, `label: string` | Pestaña del panel. |
| `ActionCardColor` | `"green" \| "blue" \| "orange" \| "purple"` | Colores disponibles para tarjetas de acción. |
| `ActionCardData` | `id: string`, `icon: LucideIcon`, `iconColor: ActionCardColor`, `title: string`, `description: string`, `buttonLabel: string`, `buttonColor: ActionCardColor` | Contenido y apariencia de una tarjeta de acción. |

## Interfaces locales de componentes y formularios

Estas interfaces describen propiedades de componentes React o datos temporales de formularios; no son entidades persistidas.

### Autenticación

| Interfaz | Pertenece a | Campos |
|---|---|---|
| `AuthPageProps` | `src/pages/authPage/AuthPage.tsx`; modo de la pantalla de autenticación. | `mode: "login" \| "register"`. |

### Entrenadores

| Interfaz | Pertenece a | Campos |
|---|---|---|
| `CoachFormData` | `src/pages/coachPage/CoachPage.tsx`; estado temporal del formulario. | `nombre: string`, `apellido: string`, `cedula: string`, `correo: string`, `telefono: string`, `equipoId: string`. |

### Registro de jugadores

| Interfaz | Pertenece a | Campos |
|---|---|---|
| `FormInputProps` | `src/RegisterPlayer/components/FormInput/FormInput.tsx`; propiedades del campo reutilizable. | `label: string`, `placeholder?: string`, `type?: string`, `icon?: ReactNode`, `id?: string`, `name?: string`, `onChange: (e: ChangeEvent<HTMLInputElement>) => void`, `value: string`. |
| `FormSelectProps<T>` | `src/RegisterPlayer/components/PlayerSelect/FormSelect.tsx`; propiedades del selector genérico. | `label: string`, `placeholder?: string`, `options: T[]`, `getValue: (option: T) => string \| number`, `getLabel: (option: T) => string`, `onChange: (e: ChangeEvent<HTMLSelectElement>) => void`, `value: string`, `icon?: ReactNode`, `id?: string`, `name?: string`. |
| `Props` de `FormActions` | `src/RegisterPlayer/components/FormActions/FormActions.tsx`; acciones del formulario. | `onClose: () => void`, `submitLabel?: string`. |
| `Prosp` | `src/RegisterPlayer/components/PlayerForm/PlayerForm.tsx`; propiedades del formulario de jugador. | `onClose: () => void`, `torneoId: number`, `player?: PlayerResponse`. |
| `Props` de `PlayerModal` | `src/RegisterPlayer/components/PlayerModal/PlayerModal.tsx`; propiedades del modal de jugador. | `onClose: () => void`, `torneoId: number`, `player?: PlayerResponse`. |

### Listado de jugadores y equipos

| Interfaz | Pertenece a | Campos |
|---|---|---|
| `Props` de `PlayerHeader` | `src/player/components/playerHeader/PlayerHeader.tsx`; cabecera de jugadores. | `onOpen: () => void`. |
| `PlayerProps` | `src/player/components/PlayerRow/PlayerRow.tsx`; datos y acciones de la fila. | `playerProps: PlayerResponse`, `onDeactivate: (player: PlayerResponse) => void`, `onEdit: (player: PlayerResponse) => void`, `deactivating: boolean`. |
| `PlayerSearchProps` | `src/player/components/playerSearch/PlayerSearch.tsx`; búsqueda de jugadores. | `value: string`, `onChange: (value: string) => void`. |
| `PlayerTableProps` | `src/player/components/PlayerTable/PlayerTable.tsx`; criterios del listado y callback de edición. | `search: string`, `teamFilter: string`, `onEdit: (player: PlayerResponse) => void`. |
| `TeamFilterProps` | `src/player/components/teamFilter/TeamFilter.tsx`; filtro reutilizable por equipo. | `teams: TeamResponse[]`, `value: string`, `onChange: (value: string) => void`. |
| `TeamProps` | `src/team/components/TeamCard.tsx`; propiedades de tarjeta de equipo. | `team: TeamResponse`, `playerCount: number`. |
| `TeamsProps` | `src/team/components/TeamGrid.tsx`; datos de la cuadrícula. | `teams: TeamResponse[]`, `players: PlayerResponse[]`. |
| `Props` de `TeamForm` | `src/team/components/TeamForm/TeamForm.tsx`; propiedades del formulario de equipo. | `torneoId: number`, `onClose: () => void`, `onTeamCreate: (team: TeamResponse) => void`. |

### Torneos y panel

| Interfaz | Pertenece a | Campos |
|---|---|---|
| `Props` de `FormTournament` | `src/tournaments/components/FormTournament.tsx`; callback al crear torneo. | `onTournamentCreate: Dispatch<SetStateAction<TournamentResponse[]>>`. |
| `TournamentProps` | `src/tournaments/components/TableItem.tsx`; fila de torneo. | `tournament: TournamentResponse`. |
| `TournamentsProps` | `src/tournaments/components/TournamentBracket.tsx`; listado de torneos. | `tournaments: TournamentResponse[]`. |
| `Props` de `HeaderPanel` | `src/TournamentPanel/components/HeaderPanel.tsx`; identificador de ruta. | `torneoId: string \| undefined`. |
| `Props` de `MatcheItem` | `src/TournamentPanel/components/MatcheItem.tsx`; partido resumido del panel. | `matche: MatcheResponse`. |
| `Props` de `MatchesCard` | `src/TournamentPanel/components/MatchesCard.tsx`; partidos del panel. | `matches: MatcheResponse[]`. |
| `StatsCardsProps` | `src/TournamentPanel/components/StatsCards.tsx`; cifras del resumen. | `teamsCount: number`, `matchesPlayed: number`, `goalsCount: number`, `playersCount: number`. |
| `TournamentSummaryProps` | `src/TournamentPanel/components/TournamentSumaryCard.tsx`; conteo de equipos. | `teamCount: number`. |

### Partidos

Alias de filtros declarados en `src/matches/components/filtrosPartidos/FiltrosPartidos.tsx`:

| Tipo | Valores |
|---|---|
| `FiltroFase` | `"TODOS" \| "GRUPOS" \| FasePartido` |
| `FiltroEstado` | `"TODOS" \| "PENDIENTE" \| "FINALIZADO"` |

| Interfaz | Pertenece a | Campos |
|---|---|---|
| `Props` de `PartidosPage` | `src/pages/matchesPage/MatchesPage.tsx`; datos y acciones de la vista. | `nombreTorneo: string`, `formatoTorneo?: string`, `grupos: Grupo[]`, `partidos: Partido[]`, `onPartidoActualizado: (partido: Partido) => void`, `tipoLiga?: boolean`, `puedeIniciar?: boolean`, `iniciandoPartidos?: boolean`, `onIniciarPartidos?: () => void`, `actionError?: string \| null`, `cargando?: boolean`, `error?: string \| null`. |
| `Props` de `FiltrosPartidos` | `src/matches/components/filtrosPartidos/FiltrosPartidos.tsx`; estado y callbacks de filtros. | `fase: FiltroFase`, `estado: FiltroEstado`, `fasesDisponibles: FiltroFase[]`, `onFaseChange: (fase: FiltroFase) => void`, `onEstadoChange: (estado: FiltroEstado) => void`. |
| `Props` de `GrupoPartidos` | `src/matches/components/grupoPartidos/GrupoPartidos.tsx`; partidos de un grupo. | `grupo: Grupo`, `partidos: Partido[]`, `inicialmenteAbierto?: boolean`, `onPartidoActualizado: (partido: Partido) => void`. |
| `Props` de `FaseEliminatoria` | `src/matches/components/faseEliminatorias/FaseEliminatoria.tsx`; partidos de una fase eliminatoria. | `fase: FasePartido`, `partidos: Partido[]`, `onPartidoActualizado: (partido: Partido) => void`. |
| `Props` de `PartidoItem` | `src/matches/components/PartidoItem/PartidoItem.tsx`; partido y callback al editarlo. | `partido: Partido`, `onPartidoActualizado: (partido: Partido) => void`. |
| `Props` de `EditarPartidoModal` | `src/matches/components/PartidoItem/EditarPartidoModal.tsx`; partido y acciones del modal. | `partido: Partido`, `onClose: () => void`, `onSave: (partido: Partido) => void`. |
| `Props` de `ResumenPartidos` | `src/matches/components/resumenPartido/ResumenPartidos.tsx`; partidos que se resumen. | `partidos: Partido[]`. |

### Tablas de posiciones y goleadores

| Interfaz | Pertenece a | Campos |
|---|---|---|
| `StandingsRowProps` | `src/standings/components/StandingsRow/StandingsRow.tsx`; fila de posiciones. | `equipo: EquipoPosicion`, `posicion: number`. |
| `StandingsTableProps` | `src/standings/components/StandingsTable/StandingsTable.tsx`; tabla por grupo o liga. | `grupo: GrupoPosicion`. |
| `TopScorersTableProps` | `src/topScorers/components/TopScorersTable/TopScorersTable.tsx`; colección de goleadores. | `scorers: TopScorer[]`. |
| `TopScorerTableRowProps` | `src/topScorers/components/TopScorersTable/TopScorerTableRow.tsx`; goleador de una fila. | `scorer: TopScorer`. |

### Consulta pública del torneo

| Interfaz | Pertenece a | Campos |
|---|---|---|
| `CheckTournamentSummaryProps` | `src/checkTournament/components/CheckTournamentSummary/CheckTournamentSummary.tsx`; resumen que se presenta. | `tournament: TournamentSummaryData`. |
| `PartidoProximoItemProps` | `src/checkTournament/components/CheckTournamentSummary/PartidoProximoItem.tsx`; partido próximo. | `partido: Partido`. |
| `HistorialPartidoItemProps` | `src/checkTournament/components/CheckTournamentSummary/HistorialPartidoItem.tsx`; partido del historial. | `partido: Partido`. |
