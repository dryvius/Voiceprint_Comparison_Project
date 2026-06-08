<script setup lang="ts">
import { ref } from 'vue';
import DefaultLayout from '@/layouts/DefaultLayout.vue';
import AudioRecorder from '@/components/AudioRecorder.vue';
import DigitPrompt from '@/components/DigitPrompt.vue';
import { useVoiceprintActions } from '@/composables/useVoiceprint';
import { useVoiceprintStore } from '@/stores/voiceprint';
import { DIGIT_PROMPT_RECORDING_HINT, REGISTER_DIGIT_PROMPT } from '@/constants';
import { formatDateTime } from '@/utils/format';
import type { VoiceprintRegisterResult } from '@/types/voiceprint';

const userId = ref('');
const recordedBlob = ref<Blob | null>(null);
const registerResult = ref<VoiceprintRegisterResult | null>(null);
const formError = ref('');

const { loading, actionError, register } = useVoiceprintActions();
const voiceprintStore = useVoiceprintStore();

function handleRecorded(blob: Blob): void {
  recordedBlob.value = blob;
  registerResult.value = null;
  formError.value = '';
}

function handleCleared(): void {
  recordedBlob.value = null;
  registerResult.value = null;
}

async function handleSubmit(): Promise<void> {
  formError.value = '';
  registerResult.value = null;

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
    registerResult.value = await register(trimmedUserId, recordedBlob.value);
    await voiceprintStore.refreshUsers();
  } catch {
    // actionError 已设置
  }
}
</script>

<template>
  <DefaultLayout>
    <section class="page-intro">
      <h2>声纹注册</h2>
      <p>录入用户 ID，朗读固定数字口令并录制 WAV 音频，服务端将提取 192 维声纹向量并持久化存储。</p>
    </section>

    <DigitPrompt
      :digits="REGISTER_DIGIT_PROMPT"
      title="注册数字口令"
      description="注册时请朗读以下固定四位数字，后续验证时将使用不同的随机数字。"
    />

    <section class="form-card">
      <label class="form-label" for="register-user-id">用户 ID</label>
      <input
        id="register-user-id"
        v-model="userId"
        class="form-input"
        type="text"
        placeholder="例如：zhangsan"
        autocomplete="off"
      />
    </section>

    <AudioRecorder
      label="注册录音"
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
        {{ loading ? '注册中...' : '提交注册' }}
      </button>
    </div>

    <p v-if="formError" class="alert alert-error">{{ formError }}</p>
    <p v-if="actionError" class="alert alert-error">{{ actionError }}</p>

    <section v-if="registerResult" class="success-card">
      <h3>注册成功</h3>
      <p>用户：{{ registerResult.userId }}</p>
      <p>注册时间：{{ formatDateTime(registerResult.registeredAt) }}</p>
      <p>向量维度：{{ registerResult.embeddingSize }}</p>
    </section>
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

.success-card {
  padding: 20px;
  border-radius: 16px;
  background: rgba(34, 197, 94, 0.12);
  border: 1px solid rgba(34, 197, 94, 0.35);
}

.success-card h3 {
  margin: 0 0 10px;
}

.success-card p {
  margin: 4px 0;
}
</style>
