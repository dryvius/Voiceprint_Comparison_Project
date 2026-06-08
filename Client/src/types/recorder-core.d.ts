declare module 'recorder-core' {
  interface RecorderOpenFailCallback {
    (message: string, isUserNotAllow: boolean): void;
  }

  interface RecorderStopSuccessCallback {
    (blob: Blob, duration: number): void;
  }

  interface RecorderStopFailCallback {
    (message: string): void;
  }

  interface RecorderProcessCallback {
    (
      buffers: Int16Array[],
      powerLevel: number,
      bufferDuration: number,
      bufferSampleRate: number,
      newBufferIndex: number,
      asyncEnd: () => void,
    ): boolean | void;
  }

  interface AudioTrackSet {
    deviceId?: string;
    groupId?: string;
    noiseSuppression?: boolean;
    echoCancellation?: boolean;
    autoGainControl?: boolean;
  }

  interface RecorderOptions {
    type: string;
    sampleRate?: number;
    bitRate?: number;
    audioTrackSet?: AudioTrackSet;
    onProcess?: RecorderProcessCallback;
  }

  interface RecorderInstance {
    open(success: () => void, fail?: RecorderOpenFailCallback): void;
    close(): void;
    start(): void;
    stop(success: RecorderStopSuccessCallback, fail?: RecorderStopFailCallback): void;
  }

  interface WaveViewOptions {
    elem: string | HTMLElement;
    scale?: number;
    speed?: number;
    lineWidth?: number;
  }

  interface WaveViewInstance {
    input(buffer: Int16Array, powerLevel: number, sampleRate: number): void;
  }

  interface RecorderStatic {
    (options: RecorderOptions): RecorderInstance;
    Support(): boolean;
    IsOpen(): boolean;
    WaveView(options: WaveViewOptions): WaveViewInstance;
  }

  const Recorder: RecorderStatic;
  export default Recorder;
}

declare module 'recorder-core/src/engine/wav';

declare module 'recorder-core/src/extensions/waveview';
