<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import DefaultLayout from '@/layouts/DefaultLayout.vue';
import UserList from '@/components/UserList.vue';
import { fetchHealthCheck } from '@/api/voiceprint';
import type { HealthCheckResult } from '@/types/voiceprint';

const health = ref<HealthCheckResult | null>(null);
const healthError = ref('');

const featureCards = [
  {
    title: '声纹注册',
    description: '录制 WAV 音频并提取 192 维 embedding 存入服务端。',
    to: '/register',
  },
  {
    title: '声纹验证',
    description: '与已注册声纹进行余弦相似度比对，完成身份打卡。',
    to: '/verify',
  },
  {
    title: '双段比对',
    description: '无需注册，直接比较两段录音是否为同一人。',
    to: '/compare',
  },
] as const;

onMounted(async () => {
  try {
    health.value = await fetchHealthCheck();
  } catch (error) {
    healthError.value = error instanceof Error ? error.message : '无法连接服务端';
  }
});
</script>

<template>
  <DefaultLayout>
    <section class="hero">
      <h2 class="hero__title">前端录音 · 后端 ONNX 推理</h2>
      <p class="hero__description">
        使用 recorder-core 在浏览器端录制 16000Hz 16bit PCM WAV，上传至 Node.js 服务端进行 ERes2NetV2 声纹提取与比对。
      </p>
    </section>

    <section v-if="health" class="status-card">
      <div class="status-card__item">
        <span class="status-card__label">服务状态</span>
        <strong>{{ health.status }}</strong>
      </div>
      <div class="status-card__item">
        <span class="status-card__label">模型</span>
        <strong>{{ health.model }}</strong>
      </div>
      <div class="status-card__item">
        <span class="status-card__label">采样率</span>
        <strong>{{ health.sampleRate }} Hz</strong>
      </div>
      <div class="status-card__item">
        <span class="status-card__label">相似度阈值</span>
        <strong>{{ (health.similarityThreshold * 100).toFixed(0) }}%</strong>
      </div>
      <div v-if="health.database" class="status-card__item">
        <span class="status-card__label">数据库</span>
        <strong>{{ health.database }}</strong>
      </div>
    </section>

    <p v-else-if="healthError" class="alert alert-error">{{ healthError }}</p>

    <section class="feature-grid">
      <RouterLink
        v-for="card in featureCards"
        :key="card.to"
        :to="card.to"
        class="feature-card"
      >
        <h3>{{ card.title }}</h3>
        <p>{{ card.description }}</p>
      </RouterLink>
    </section>

    <UserList />
  </DefaultLayout>
</template>

<style scoped>
.hero__title {
  margin: 0 0 10px;
  font-size: 28px;
}

.hero__description {
  margin: 0;
  color: var(--text-secondary);
  line-height: 1.7;
}

.status-card {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
  padding: 18px;
  border: 1px solid var(--border-color);
  border-radius: 16px;
  background: var(--surface-color);
}

.status-card__item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.status-card__label {
  color: var(--text-secondary);
  font-size: 13px;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}

.feature-card {
  padding: 20px;
  border: 1px solid var(--border-color);
  border-radius: 16px;
  background: var(--surface-color);
  color: inherit;
  text-decoration: none;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.feature-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(15, 23, 42, 0.08);
}

.feature-card h3 {
  margin: 0 0 8px;
}

.feature-card p {
  margin: 0;
  color: var(--text-secondary);
  line-height: 1.6;
}
</style>
