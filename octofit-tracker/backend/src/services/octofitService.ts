import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

type ServiceError = Error & { status: number };

function serviceError(status: number, message: string): ServiceError {
  return Object.assign(new Error(message), { status });
}

function inputObject(input: unknown): Record<string, unknown> {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw serviceError(400, 'Request body must be an object');
  }
  return input as Record<string, unknown>;
}

function focusForActivity(type: string): string {
  const normalized = type.toLowerCase();
  if (['run', 'running', 'cycle', 'cycling', 'walk', 'walking', 'swim', 'swimming'].includes(normalized)) {
    return 'endurance';
  }
  return normalized;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(rawInput: unknown) {
  const input = inputObject(rawInput);
  const { userId, teamId, type, minutes } = input;
  if (
    typeof userId !== 'string' || !mongoose.isValidObjectId(userId)
    || typeof teamId !== 'string' || !mongoose.isValidObjectId(teamId)
    || typeof type !== 'string' || !type.trim()
    || typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes < 1
  ) {
    throw serviceError(400, 'Activity requires valid userId, teamId, type, and positive minutes');
  }

  const [userExists, teamExists] = await Promise.all([
    User.exists({ _id: userId }),
    Team.exists({ _id: teamId }),
  ]);
  if (!userExists || !teamExists) {
    throw serviceError(404, 'Activity user or team was not found');
  }

  const activity = await Activity.create({
    user: userId,
    team: teamId,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
  return activity.toObject();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(rawInput: unknown) {
  const input = inputObject(rawInput);
  const { name, mascot } = input;
  const members = input.members ?? [];
  if (typeof name !== 'string' || !name.trim()) {
    throw serviceError(400, 'Team name is required');
  }
  if (typeof mascot !== 'string' || !mascot.trim()) {
    throw serviceError(400, 'Team mascot is required');
  }
  if (!Array.isArray(members) || !members.every((member) => typeof member === 'string' && mongoose.isValidObjectId(member))) {
    throw serviceError(400, 'Team members must be valid user IDs');
  }
  if (members.length > 0) {
    const existingMembers = await User.countDocuments({ _id: { $in: members } });
    if (existingMembers !== members.length) {
      throw serviceError(404, 'One or more team members were not found');
    }
  }
  return Team.create({ name: name.trim(), mascot: mascot.trim(), members });
}

export async function getLeaderboard() {
  const [teams, pointTotals] = await Promise.all([
    Team.find().select('name').lean(),
    Activity.aggregate<{ _id: mongoose.Types.ObjectId; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const totalsByTeam = new Map(pointTotals.map(({ _id, totalPoints }) => [_id.toString(), totalPoints]));
  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: totalsByTeam.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((team, index) => ({ ...team, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) {
    throw serviceError(404, 'User was not found');
  }

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const goal = user.fitnessGoal?.trim();
  const preferredFocus = goal || (recentActivity ? focusForActivity(recentActivity.type) : undefined);
  const workouts = await Workout.find().lean();
  workouts.sort((left, right) => {
    const leftMatches = left.focus.toLowerCase() === preferredFocus?.toLowerCase();
    const rightMatches = right.focus.toLowerCase() === preferredFocus?.toLowerCase();
    return Number(rightMatches) - Number(leftMatches) || left.title.localeCompare(right.title);
  });

  return workouts.map((workout) => ({
    ...workout,
    reason: workout.focus.toLowerCase() === preferredFocus?.toLowerCase()
      ? `Recommended because it matches your ${goal ? 'fitness goal' : 'recent activity pattern'}: ${preferredFocus}.`
      : `Suggested as another option to support your ${goal ? 'fitness goal' : 'recent activity pattern'}.`,
  }));
}

export { User };
