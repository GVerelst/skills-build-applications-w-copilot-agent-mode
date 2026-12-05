import { CapabilityCard } from './CapabilityCard.js';
import { useApiResource } from '../hooks/useApiResource.js';

type ActivitiesResponse = { activities: Array<{ type: string; minutes: number; points: number }> };

export default function Activities() {
  const resource = useApiResource<ActivitiesResponse>('/api/activities');
  const activities = resource.data?.activities ?? [];
  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      loading={resource.loading}
      error={resource.error}
      isEmpty={activities.length === 0}
      emptyText="No activities yet."
    >
      <ul>{activities.map((activity, index) => <li key={`${activity.type}-${index}`}>{activity.type}: {activity.minutes} minutes, {activity.points} points</li>)}</ul>
    </CapabilityCard>
  );
}
