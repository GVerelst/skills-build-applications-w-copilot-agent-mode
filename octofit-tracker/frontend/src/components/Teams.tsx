import { CapabilityCard } from './CapabilityCard.js';
import { useApiResource } from '../hooks/useApiResource.js';

type TeamsResponse = { teams: Array<{ name: string; mascot?: string; members: string[] }> };

export default function Teams() {
  const resource = useApiResource<TeamsResponse>('/api/teams');
  const teams = resource.data?.teams ?? [];
  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      loading={resource.loading}
      error={resource.error}
      isEmpty={teams.length === 0}
      emptyText="No teams yet."
    >
      <ul>{teams.map((team) => <li key={team.name}>{team.name}{team.mascot ? ` (${team.mascot})` : ''} — {team.members.length} members</li>)}</ul>
    </CapabilityCard>
  );
}
