<script setup lang="ts">
import { computed } from 'vue';
import { formatSimilarity } from '@/utils/format';
import type { VoiceprintCompareResult } from '@/types/voiceprint';

const props = defineProps<{
  result: VoiceprintCompareResult;
  title?: string;
}>();

const similarityPercent = computed(() => formatSimilarity(props.result.similarity));
</script>

<template>
  <section
    class="result-card"
    :class="result.isMatch ? 'result-card--success' : 'result-card--fail'"
  >
    <h3 class="result-card__title">{{ title ?? '比对结果' }}</h3>
    <div class="result-card__score">{{ similarityPercent }}</div>
    <p class="result-card__status">
      {{ result.isMatch ? '声纹匹配，验证通过' : '声纹不匹配，验证失败' }}
    </p>
    <p class="result-card__threshold">
      判定阈值：{{ formatSimilarity(result.threshold) }}
    </p>
  </section>
</template>

<style scoped>
.result-card {
  padding: 24px;
  border-radius: 16px;
  border: 1px solid transparent;
}

.result-card--success {
  background: rgba(34, 197, 94, 0.12);
  border-color: rgba(34, 197, 94, 0.35);
}

.result-card--fail {
  background: rgba(239, 68, 68, 0.12);
  border-color: rgba(239, 68, 68, 0.35);
}

.result-card__title {
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 600;
}

.result-card__score {
  font-size: 40px;
  font-weight: 700;
  line-height: 1.2;
}

.result-card__status {
  margin: 8px 0 0;
  font-size: 15px;
}

.result-card__threshold {
  margin: 6px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
}
</style>
