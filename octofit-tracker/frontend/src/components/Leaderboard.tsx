import { CapabilityCard } from './CapabilityCard.js';
import { useApiResource } from '../hooks/useApiResource.js';

type LeaderboardResponse = { leaderboard: Array<{ teamName: string; totalPoints: number; rank: number }> };

export default function Leaderboard() {
  const resource = useApiResource<LeaderboardResponse>('/api/leaderboard');
  const leaderboard = resource.data?.leaderboard ?? [];
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      loading={resource.loading}
      error={resource.error}
      isEmpty={leaderboard.length === 0}
      emptyText="No leaderboard rankings yet."
    >
      <ol>{leaderboard.map((entry) => <li key={entry.teamName}>{entry.teamName}: {entry.totalPoints} points (rank {entry.rank})</li>)}</ol>
    </CapabilityCard>
  );
}
