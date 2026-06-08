<script setup lang="ts">
import { ref } from 'vue';
import DefaultLayout from '@/layouts/DefaultLayout.vue';
import AudioRecorder from '@/components/AudioRecorder.vue';
import SimilarityResult from '@/components/SimilarityResult.vue';
import { useVoiceprintActions } from '@/composables/useVoiceprint';
import type { VoiceprintCompareResult } from '@/types/voiceprint';

const audioBlobA = ref<Blob | null>(null);
const audioBlobB = ref<Blob | null>(null);
const compareResult = ref<VoiceprintCompareResult | null>(null);
const formError = ref('');

const { loading, actionError, compare } = useVoiceprintActions();

function handleRecordedA(blob: Blob): void {
  audioBlobA.value = blob;
  compareResult.value = null;
  formError.value = '';
}

function handleRecordedB(blob: Blob): void {
  audioBlobB.value = blob;
  compareResult.value = null;
  formError.value = '';
}

function handleClearedA(): void {
  audioBlobA.value = null;
  compareResult.value = null;
}

function handleClearedB(): void {
  audioBlobB.value = null;
  compareResult.value = null;
}

async function handleSubmit(): Promise<void> {
  formError.value = '';
  compareResult.value = null;

  if (!audioBlobA.value || !audioBlobB.value) {
    formError.value = '请先完成两段录音';
    return;
  }

  try {
    compareResult.value = await compare(audioBlobA.value, audioBlobB.value);
  } catch {
    // actionError 已设置
  }
}
</script>

<template>
  <DefaultLayout>
    <section class="page-intro">
      <h2>双段声纹比对</h2>
      <p>分别录制两段 WAV 音频，服务端将直接提取 embedding 并计算余弦相似度。</p>
    </section>

    <div class="compare-grid">
      <AudioRecorder
        label="音频 A"
        :disabled="loading"
        @recorded="handleRecordedA"
        @cleared="handleClearedA"
      />
      <AudioRecorder
        label="音频 B"
        :disabled="loading"
        @recorded="handleRecordedB"
        @cleared="handleClearedB"
      />
    </div>

    <div class="actions">
      <button
        type="button"
        class="btn btn-primary"
        :disabled="loading"
        @click="handleSubmit"
      >
        {{ loading ? '比对中...' : '开始比对' }}
      </button>
    </div>

    <p v-if="formError" class="alert alert-error">{{ formError }}</p>
    <p v-if="actionError" class="alert alert-error">{{ actionError }}</p>

    <SimilarityResult v-if="compareResult" :result="compareResult" />
  </DefaultLayout>
</template>

<style scoped>
.page-intro h2 {
  margin: 0 0 8px;
  font-size: 26px;
}

.page-intro p {
  margin: 0;
  color: var(--text-secondary);
}

.compare-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 16px;
}

.actions {
  display: flex;
  gap: 10px;
}
</style>
