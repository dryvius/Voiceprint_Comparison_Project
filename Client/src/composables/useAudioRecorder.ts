import { ref, onUnmounted, type Ref } from 'vue';
import Recorder from 'recorder-core';
import 'recorder-core/src/engine/wav';
import 'recorder-core/src/extensions/waveview';
import { AUDIO_CONFIG, AUDIO_TRACK_SET } from '@/constants';

export type RecorderStatus = 'idle' | 'opening' | 'ready' | 'recording' | 'processing' | 'error';

interface UseAudioRecorderOptions {
  waveElementRef: Ref<HTMLElement | null>;
}

interface UseAudioRecorderReturn {
  status: Ref<RecorderStatus>;
  duration: Ref<number>;
  powerLevel: Ref<number>;
  errorMessage: Ref<string>;
  audioBlob: Ref<Blob | null>;
  audioUrl: Ref<string | null>;
  isSupported: boolean;
  openRecorder: () => Promise<void>;
  startRecording: () => void;
  stopRecording: () => Promise<Blob>;
  resetRecording: () => void;
  closeRecorder: () => void;
}

export function useAudioRecorder(options: UseAudioRecorderOptions): UseAudioRecorderReturn {
  const status = ref<RecorderStatus>('idle');
  const duration = ref(0);
  const powerLevel = ref(0);
  const errorMessage = ref('');
  const audioBlob = ref<Blob | null>(null);
  const audioUrl = ref<string | null>(null);

  const isSupported = Recorder.Support();
  let recorderInstance: ReturnType<typeof Recorder> | null = null;
  let waveViewInstance: ReturnType<typeof Recorder.WaveView> | null = null;

  function revokeAudioUrl(): void {
    if (audioUrl.value) {
      URL.revokeObjectURL(audioUrl.value);
      audioUrl.value = null;
    }
  }

  function resetRecording(): void {
    revokeAudioUrl();
    audioBlob.value = null;
    duration.value = 0;
    powerLevel.value = 0;
    errorMessage.value = '';

    if (status.value !== 'error') {
      status.value = recorderInstance ? 'ready' : 'idle';
    }
  }

  function closeRecorder(): void {
    if (recorderInstance) {
      recorderInstance.close();
      recorderInstance = null;
    }

    waveViewInstance = null;
    resetRecording();
    status.value = 'idle';
  }

  async function openRecorder(): Promise<void> {
    if (!isSupported) {
      status.value = 'error';
      errorMessage.value = '当前浏览器不支持录音功能';
      throw new Error(errorMessage.value);
    }

    if (recorderInstance) {
      status.value = 'ready';
      return;
    }

    status.value = 'opening';
    errorMessage.value = '';

    await new Promise<void>((resolve, reject) => {
      recorderInstance = Recorder({
        type: 'wav',
        sampleRate: AUDIO_CONFIG.sampleRate,
        bitRate: AUDIO_CONFIG.bitRate,
        audioTrackSet: { ...AUDIO_TRACK_SET },
        onProcess: (
          buffers: Int16Array[],
          level: number,
          bufferDuration: number,
          bufferSampleRate: number,
        ) => {
          duration.value = bufferDuration / 1000;
          powerLevel.value = level;

          if (waveViewInstance && buffers.length > 0) {
            waveViewInstance.input(buffers[buffers.length - 1], level, bufferSampleRate);
          }
        },
      });

      recorderInstance.open(
        () => {
          if (options.waveElementRef.value) {
            waveViewInstance = Recorder.WaveView({
              elem: options.waveElementRef.value,
              lineWidth: 2,
              speed: 8,
            });
          }

          status.value = 'ready';
          resolve();
        },
        (message: string, isUserNotAllow: boolean) => {
          status.value = 'error';
          errorMessage.value = isUserNotAllow
            ? '麦克风权限被拒绝，请在浏览器设置中允许访问'
            : `无法打开录音：${message}`;
          reject(new Error(errorMessage.value));
        },
      );
    });
  }

  function startRecording(): void {
    if (!recorderInstance) {
      throw new Error('录音器尚未初始化');
    }

    resetRecording();
    recorderInstance.start();
    status.value = 'recording';
  }

  async function stopRecording(): Promise<Blob> {
    if (!recorderInstance) {
      throw new Error('录音器尚未初始化');
    }

    status.value = 'processing';

    const blob = await new Promise<Blob>((resolve, reject) => {
      recorderInstance?.stop(
        (resultBlob: Blob) => {
          resolve(resultBlob);
        },
        (message: string) => {
          reject(new Error(message));
        },
      );
    });

    audioBlob.value = blob;
    revokeAudioUrl();
    audioUrl.value = URL.createObjectURL(blob);
    status.value = 'ready';

    return blob;
  }

  onUnmounted(() => {
    closeRecorder();
  });

  return {
    status,
    duration,
    powerLevel,
    errorMessage,
    audioBlob,
    audioUrl,
    isSupported,
    openRecorder,
    startRecording,
    stopRecording,
    resetRecording,
    closeRecorder,
  };
}
