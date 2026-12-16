import type { Partido } from '../../matches/interface/types';
import type { TopScorer } from '../../topScorers/interfaces/topScorer.interface';

export interface TournamentSummaryData {
  name: string;
  code: string;
  startDate: string;
  endDate: string;
  playedMatches: number;
  upcomingMatches: Partido[];
  matchHistory: Partido[];
  topScorers: TopScorer[];
}
