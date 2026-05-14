import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useMemo, useRef, useState } from 'react';

import type { RecordingFile } from '../types';

type RecordingController = {
  durationLabel: string;
  error: string | null;
  file: RecordingFile | null;
  hasRecording: boolean;
  isRecording: boolean;
  isPlaying: boolean;
  isStopping: boolean;
  play: () => Promise<void>;
  playbackLabel: string;
  playbackProgressPercent: `${number}%`;
  reset: () => void;
  start: () => Promise<boolean>;
  stop: () => Promise<boolean>;
};

const fallbackMimeType = 'audio/mp4';

export function useRecordingController(): RecordingController {
  const [file, setFile] = useState<RecordingFile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeRecordingUri, setActiveRecordingUri] = useState<string | null>(null);
  const [isStopping, setIsStopping] = useState(false);
  const activeRecordingUriRef = useRef<string | null>(null);
  const fileRef = useRef<RecordingFile | null>(null);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY, (status) => {
    if (status.url) {
      activeRecordingUriRef.current = status.url;
      setActiveRecordingUri(status.url);
    }
    if (status.error) {
      setError(status.error);
    }
  });
  const recorderState = useAudioRecorderState(recorder);
  const player = useAudioPlayer(file?.uri ?? null);
  const playerStatus = useAudioPlayerStatus(player);

  const durationSeconds = Math.max(
    1,
    Math.round((recorderState.durationMillis ?? file?.durationSeconds ?? 0) / 1000),
  );

  const durationLabel = useMemo(() => {
    return formatDuration(durationSeconds);
  }, [durationSeconds]);

  const playbackDuration = playerStatus.duration || file?.durationSeconds || 0;
  const playbackProgress =
    playbackDuration > 0
      ? Math.min(1, Math.max(0, playerStatus.currentTime / playbackDuration))
      : 0;
  const playbackLabel = `${formatDuration(
    Math.round(playerStatus.currentTime),
  )} / ${formatDuration(Math.round(playbackDuration))}`;

  const start = async () => {
    setError(null);
    setActiveRecordingUri(null);
    activeRecordingUriRef.current = null;

    const permission = await AudioModule.requestRecordingPermissionsAsync();
    if (!permission.granted) {
      setError('Microphone permission was denied.');
      return false;
    }

    await setAudioModeAsync({
      allowsRecording: true,
      playsInSilentMode: true,
    });

    player.pause();
    fileRef.current = null;
    setFile(null);
    await recorder.prepareToRecordAsync();
    recorder.record();
    rememberRecordingUri(recorder.uri ?? recorder.getStatus().url ?? null);
    return true;
  };

  const stop = async () => {
    setError(null);
    setIsStopping(true);

    const uriBeforeStop =
      recorder.uri ??
      recorder.getStatus().url ??
      recorderState.url ??
      activeRecordingUriRef.current ??
      activeRecordingUri;
    const durationBeforeStop = Math.max(
      1,
      Math.round((recorderState.durationMillis || recorder.currentTime * 1000 || 0) / 1000),
    );

    try {
      await recorder.stop();
    } catch (stopError: unknown) {
      setError(
        stopError instanceof Error
          ? stopError.message
          : 'Unable to finish recording.',
      );
      setIsStopping(false);
      return false;
    }

    const uri =
      recorder.uri ??
      recorder.getStatus().url ??
      recorderState.url ??
      activeRecordingUriRef.current ??
      uriBeforeStop;
    if (!uri) {
      setError('Recording file was not created.');
      setIsStopping(false);
      return false;
    }

    try {
      const nextFile = {
        durationSeconds: durationBeforeStop,
        fileName: getFileName(uri),
        mimeType: fallbackMimeType,
        sizeBytes: 1,
        uri,
      };

      fileRef.current = nextFile;
      setFile(nextFile);
      activeRecordingUriRef.current = null;
      setActiveRecordingUri(null);
      return true;
    } catch (fileError: unknown) {
      setError(
        fileError instanceof Error
          ? fileError.message
          : 'Unable to read recording file.',
      );
      return false;
    } finally {
      setIsStopping(false);
    }
  };

  const play = async () => {
    if (!file) {
      return;
    }

    await setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true,
    });
    player.replace(file.uri);
    await player.seekTo(0);
    player.play();
  };

  const reset = () => {
    player.pause();
    setError(null);
    fileRef.current = null;
    activeRecordingUriRef.current = null;
    setActiveRecordingUri(null);
    setFile(null);
  };

  const rememberRecordingUri = (uri: string | null) => {
    if (!uri) {
      return;
    }

    activeRecordingUriRef.current = uri;
    setActiveRecordingUri(uri);
  };

  return {
    durationLabel,
    error,
    file,
    hasRecording: Boolean(file),
    isRecording: recorderState.isRecording,
    isPlaying: playerStatus.playing,
    isStopping,
    play,
    playbackLabel,
    playbackProgressPercent: `${Math.max(4, Math.round(playbackProgress * 100))}%` as `${number}%`,
    reset,
    start,
    stop,
  };
}

function getFileName(uri: string) {
  return uri.split('/').filter(Boolean).pop() ?? `readu-${Date.now()}.m4a`;
}

function formatDuration(totalSeconds: number) {
  const safeSeconds = Math.max(0, totalSeconds);
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = `${safeSeconds % 60}`.padStart(2, '0');
  return `${minutes}:${seconds}`;
}
