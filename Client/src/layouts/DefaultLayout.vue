<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue';
</script>

<template>
  <div class="layout">
    <PageHeader />
    <main class="layout__main">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.layout {
  width: min(1080px, calc(100% - 32px));
  margin: 0 auto;
  padding: 24px 0 48px;
}

.layout__main {
  display: flex;
  flex-direction: column;
  gap: 24px;
}
</style>
