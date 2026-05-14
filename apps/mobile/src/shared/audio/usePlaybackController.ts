import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';
import { useMemo } from 'react';

type PlaybackController = {
  isBuffering: boolean;
  isPlaying: boolean;
  play: () => Promise<void>;
  progressLabel: string;
  progressPercent: `${number}%`;
};

export function usePlaybackController(audioUrl: string | null): PlaybackController {
  const player = useAudioPlayer(audioUrl);
  const status = useAudioPlayerStatus(player);

  const duration = status.duration || 0;
  const progress = duration > 0 ? status.currentTime / duration : 0;

  const progressLabel = useMemo(
    () =>
      `${formatDuration(Math.round(status.currentTime))} / ${formatDuration(
        Math.round(duration),
      )}`,
    [duration, status.currentTime],
  );

  const play = async () => {
    if (!audioUrl) {
      return;
    }

    await setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true,
    });
    player.replace(audioUrl);
    await player.seekTo(0);
    player.play();
  };

  return {
    isBuffering: status.isBuffering,
    isPlaying: status.playing,
    play,
    progressLabel,
    progressPercent: `${Math.max(
      4,
      Math.round(Math.min(1, Math.max(0, progress)) * 100),
    )}%` as `${number}%`,
  };
}

function formatDuration(totalSeconds: number) {
  const safeSeconds = Math.max(0, totalSeconds);
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = `${safeSeconds % 60}`.padStart(2, '0');
  return `${minutes}:${seconds}`;
}
