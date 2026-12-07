import type { Meditation, MeditationTrack } from '@/config/meditations';

export interface MeditationPlayback {
  track: MeditationTrack;
  positionSec: number;
}

export function selectMeditationPlayback(meditation: Meditation, random = Math.random): MeditationPlayback {
  const track = meditation.tracks[Math.floor(random() * meditation.tracks.length)];
  return { track, positionSec: 0 };
}

export function findResumePlayback(meditation: Meditation, progress: Record<string, number>): MeditationPlayback | null {
  for (const track of meditation.tracks) {
    const positionSec = progress[track.id];
    if (Number.isFinite(positionSec) && positionSec >= 5 && positionSec < meditation.minutes * 60) {
      return { track, positionSec };
    }
  }
  return null;
}

export function updateMeditationProgress(
  meditation: Meditation,
  progress: Record<string, number>,
  trackId: string,
  positionSec: number,
): Record<string, number> {
  const next = { ...progress };
  for (const track of meditation.tracks) next[track.id] = 0;
  next[trackId] = Math.max(0, Math.floor(positionSec));
  return next;
}
