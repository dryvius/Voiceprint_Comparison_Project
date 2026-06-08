<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useAudioRecorder } from '@/composables/useAudioRecorder';
import { AUDIO_CONFIG, RECORDING_HINT } from '@/constants';
import { formatDuration } from '@/utils/format';

const props = defineProps<{
  label: string;
  disabled?: boolean;
  hint?: string;
}>();

const emit = defineEmits<{
  recorded: [blob: Blob];
  cleared: [];
}>();

const waveElementRef = ref<HTMLElement | null>(null);

const {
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
} = useAudioRecorder({ waveElementRef });

const isBusy = computed(() => status.value === 'opening' || status.value === 'processing');
const isRecording = computed(() => status.value === 'recording');
const hasRecording = computed(() => audioBlob.value !== null);
const canStart = computed(() => status.value === 'ready' && !props.disabled);
const canStop = computed(() => isRecording.value && !props.disabled);

const statusText = computed(() => {
  switch (status.value) {
    case 'idle':
      return '未初始化';
    case 'opening':
      return '正在请求麦克风权限...';
    case 'ready':
      return hasRecording.value ? '录音完成，可重新录制' : '就绪，点击开始录音';
    case 'recording':
      return '录音中...';
    case 'processing':
      return '正在处理录音...';
    case 'error':
      return '录音不可用';
    default:
      return '';
  }
});

async function handleStart(): Promise<void> {
  try {
    if (status.value === 'idle' || status.value === 'error') {
      await openRecorder();
    }

    startRecording();
  } catch {
    // errorMessage 已在 composable 中设置
  }
}

async function handleStop(): Promise<void> {
  try {
    const blob = await stopRecording();
    emit('recorded', blob);
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : '停止录音失败';
  }
}

function handleReset(): void {
  resetRecording();
  emit('cleared');
}

onMounted(async () => {
  if (isSupported) {
    try {
      await openRecorder();
    } catch {
      // 用户可能尚未授权，保留手动触发入口
    }
  }
});
</script>

<template>
  <section class="recorder-card">
    <header class="recorder-card__header">
      <div>
        <h3 class="recorder-card__title">{{ label }}</h3>
        <p class="recorder-card__hint">{{ hint ?? RECORDING_HINT }}</p>
      </div>
      <span class="recorder-card__format">
        {{ AUDIO_CONFIG.sampleRate }}Hz · {{ AUDIO_CONFIG.bitRate }}bit · WAV
      </span>
    </header>

    <div ref="waveElementRef" class="recorder-card__wave" aria-hidden="true" />

    <div class="recorder-card__meta">
      <span>状态：{{ statusText }}</span>
      <span>时长：{{ formatDuration(duration) }}</span>
      <span>音量：{{ powerLevel }}</span>
    </div>

    <p v-if="errorMessage" class="recorder-card__error">{{ errorMessage }}</p>

    <div class="recorder-card__actions">
      <button
        type="button"
        class="btn btn-primary"
        :disabled="!canStart"
        @click="handleStart"
      >
        开始录音
      </button>
      <button
        type="button"
        class="btn btn-danger"
        :disabled="!canStop"
        @click="handleStop"
      >
        停止录音
      </button>
      <button
        type="button"
        class="btn btn-secondary"
        :disabled="!hasRecording || isBusy || disabled"
        @click="handleReset"
      >
        清除重录
      </button>
    </div>

    <audio
      v-if="audioUrl"
      class="recorder-card__preview"
      :src="audioUrl"
      controls
    />
  </section>
</template>

<style scoped>
.recorder-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  border: 1px solid var(--border-color);
  border-radius: 16px;
  background: var(--surface-color);
}

.recorder-card__header {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
}

.recorder-card__title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.recorder-card__hint {
  margin: 6px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
}

.recorder-card__format {
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent-color);
  font-size: 12px;
  white-space: nowrap;
}

.recorder-card__wave {
  width: 100%;
  height: 96px;
  border-radius: 12px;
  background: #0f172a;
}

.recorder-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 20px;
  color: var(--text-secondary);
  font-size: 13px;
}

.recorder-card__error {
  margin: 0;
  color: var(--danger-color);
  font-size: 14px;
}

.recorder-card__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.recorder-card__preview {
  width: 100%;
}
</style>
