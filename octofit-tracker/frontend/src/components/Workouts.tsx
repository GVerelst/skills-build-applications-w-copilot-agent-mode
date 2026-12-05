import { CapabilityCard } from './CapabilityCard.js';
import { useApiResource } from '../hooks/useApiResource.js';

type WorkoutsResponse = {
  suggestions: Array<{ title: string; focus: string; minutes: number; difficulty: string; reason: string }>;
};

export default function Workouts() {
  const resource = useApiResource<WorkoutsResponse>('/api/workouts/suggestions/mona%40example.com');
  const suggestions = resource.data?.suggestions ?? [];
  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      loading={resource.loading}
      error={resource.error}
      isEmpty={suggestions.length === 0}
      emptyText="No workout suggestions are available."
    >
      <ul>{suggestions.map((workout) => (
        <li key={workout.title}>
          <strong>{workout.title}</strong> — {workout.focus}, {workout.minutes} minutes ({workout.difficulty}). {workout.reason}
        </li>
      ))}</ul>
    </CapabilityCard>
  );
}
