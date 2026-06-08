<script setup lang="ts">
import { ref } from 'vue';
import DefaultLayout from '@/layouts/DefaultLayout.vue';
import AudioRecorder from '@/components/AudioRecorder.vue';
import DigitPrompt from '@/components/DigitPrompt.vue';
import SimilarityResult from '@/components/SimilarityResult.vue';
import { useVoiceprintActions } from '@/composables/useVoiceprint';
import { DIGIT_PROMPT_RECORDING_HINT } from '@/constants';
import { generateRandomDigitPrompt } from '@/utils/digitPrompt';
import type { VoiceprintVerifyResult } from '@/types/voiceprint';

const userId = ref('');
const recordedBlob = ref<Blob | null>(null);
const verifyResult = ref<VoiceprintVerifyResult | null>(null);
const formError = ref('');
const digitPrompt = ref(generateRandomDigitPrompt());

const { loading, actionError, verify } = useVoiceprintActions();

function handleRecorded(blob: Blob): void {
  recordedBlob.value = blob;
  verifyResult.value = null;
  formError.value = '';
}

function handleCleared(): void {
  recordedBlob.value = null;
  verifyResult.value = null;
}

function refreshDigitPrompt(): void {
  digitPrompt.value = generateRandomDigitPrompt();
  recordedBlob.value = null;
  verifyResult.value = null;
  formError.value = '';
}

async function handleSubmit(): Promise<void> {
  formError.value = '';
  verifyResult.value = null;

  const trimmedUserId = userId.value.trim();
  if (!trimmedUserId) {
    formError.value = '请输入用户 ID';
    return;
  }

  if (!recordedBlob.value) {
    formError.value = '请先完成录音';
    return;
  }

  try {
    verifyResult.value = await verify(trimmedUserId, recordedBlob.value);
  } catch {
    // actionError 已设置
  }
}
</script>

<template>
  <DefaultLayout>
    <section class="page-intro">
      <h2>声纹验证</h2>
      <p>输入已注册用户 ID，朗读随机数字口令并录制当前语音，与注册声纹进行余弦相似度比对。</p>
    </section>

    <DigitPrompt
      :digits="digitPrompt"
      title="验证数字口令"
      description="每次验证会生成新的随机四位数字，请按顺序清晰朗读。"
      show-refresh
      :refresh-disabled="loading"
      @refresh="refreshDigitPrompt"
    />

    <section class="form-card">
      <label class="form-label" for="verify-user-id">用户 ID</label>
      <input
        id="verify-user-id"
        v-model="userId"
        class="form-input"
        type="text"
        placeholder="请输入已注册的用户 ID"
        autocomplete="off"
      />
    </section>

    <AudioRecorder
      :key="digitPrompt"
      label="验证录音"
      :hint="DIGIT_PROMPT_RECORDING_HINT"
      :disabled="loading"
      @recorded="handleRecorded"
      @cleared="handleCleared"
    />

    <div class="actions">
      <button
        type="button"
        class="btn btn-primary"
        :disabled="loading"
        @click="handleSubmit"
      >
        {{ loading ? '验证中...' : '开始验证' }}
      </button>
    </div>

    <p v-if="formError" class="alert alert-error">{{ formError }}</p>
    <p v-if="actionError" class="alert alert-error">{{ actionError }}</p>

    <SimilarityResult
      v-if="verifyResult"
      :result="verifyResult"
      :title="`用户 ${verifyResult.userId} 验证结果`"
    />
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

.form-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.actions {
  display: flex;
  gap: 10px;
}
</style>
