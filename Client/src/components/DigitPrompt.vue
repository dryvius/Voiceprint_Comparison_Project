<script setup lang="ts">
import { computed } from 'vue';
import { splitDigitPrompt } from '@/utils/digitPrompt';

const props = defineProps<{
  digits: string;
  title: string;
  description: string;
  showRefresh?: boolean;
  refreshDisabled?: boolean;
}>();

defineEmits<{
  refresh: [];
}>();

const digitList = computed(() => splitDigitPrompt(props.digits));
</script>

<template>
  <section class="digit-prompt">
    <header class="digit-prompt__header">
      <div>
        <h3 class="digit-prompt__title">{{ title }}</h3>
        <p class="digit-prompt__description">{{ description }}</p>
      </div>
      <button
        v-if="showRefresh"
        type="button"
        class="btn btn-secondary digit-prompt__refresh"
        :disabled="refreshDisabled"
        @click="$emit('refresh')"
      >
        换一组数字
      </button>
    </header>

    <div class="digit-prompt__digits" role="group" :aria-label="`朗读数字 ${digits}`">
      <span
        v-for="(digit, index) in digitList"
        :key="`${digits}-${index}`"
        class="digit-prompt__digit"
      >
        {{ digit }}
      </span>
    </div>
  </section>
</template>

<style scoped>
.digit-prompt {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  border: 1px solid var(--border-color);
  border-radius: 16px;
  background: linear-gradient(180deg, rgba(37, 99, 235, 0.06) 0%, var(--surface-color) 100%);
}

.digit-prompt__header {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
}

.digit-prompt__title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.digit-prompt__description {
  margin: 6px 0 0;
  color: var(--text-secondary);
  font-size: 14px;
}

.digit-prompt__refresh {
  flex-shrink: 0;
}

.digit-prompt__digits {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

.digit-prompt__digit {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 72px;
  border-radius: 14px;
  background: var(--surface-color);
  border: 2px solid var(--accent-color);
  color: var(--accent-color);
  font-size: 36px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  box-shadow: 0 8px 24px rgba(37, 99, 235, 0.12);
}
</style>
