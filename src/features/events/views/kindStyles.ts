import type { EventKind } from '@/features/events/models/event';

export const KIND_BADGE_CLASS: Record<EventKind, string> = {
  cup: 'bg-cup-bg text-cup',
  challenge: 'bg-challenge-bg text-challenge',
  prerelease: 'bg-prerelease-bg text-prerelease',
  other: 'bg-surface-2 text-ink-soft',
};

export const KIND_DOT_CLASS: Record<EventKind, string> = {
  cup: 'bg-cup',
  challenge: 'bg-challenge',
  prerelease: 'bg-prerelease',
  other: 'bg-ink-soft',
};
