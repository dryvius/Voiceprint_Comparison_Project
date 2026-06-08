<script setup lang="ts">
import { onMounted } from 'vue';
import { useVoiceprintStore } from '@/stores/voiceprint';
import { deleteRegisteredUser } from '@/api/voiceprint';

const voiceprintStore = useVoiceprintStore();

async function handleDelete(userId: string): Promise<void> {
  const confirmed = window.confirm(`确定删除用户「${userId}」的声纹数据吗？`);
  if (!confirmed) {
    return;
  }

  await deleteRegisteredUser(userId);
  voiceprintStore.removeUserLocally(userId);
}

onMounted(async () => {
  try {
    await voiceprintStore.refreshUsers();
  } catch {
    // 错误信息已在 store 中
  }
});
</script>

<template>
  <section class="user-list">
    <header class="user-list__header">
      <div>
        <h3 class="user-list__title">已注册用户</h3>
        <p class="user-list__subtitle">共 {{ voiceprintStore.users.length }} 人</p>
      </div>
      <button
        type="button"
        class="btn btn-secondary"
        :disabled="voiceprintStore.loading"
        @click="voiceprintStore.refreshUsers()"
      >
        刷新列表
      </button>
    </header>

    <p v-if="voiceprintStore.errorMessage" class="user-list__error">
      {{ voiceprintStore.errorMessage }}
    </p>

    <ul v-if="voiceprintStore.users.length > 0" class="user-list__items">
      <li v-for="userId in voiceprintStore.users" :key="userId" class="user-list__item">
        <span>{{ userId }}</span>
        <button
          type="button"
          class="btn btn-danger btn-small"
          @click="handleDelete(userId)"
        >
          删除
        </button>
      </li>
    </ul>

    <p v-else class="user-list__empty">暂无注册用户，请先在「声纹注册」页面录入。</p>
  </section>
</template>

<style scoped>
.user-list {
  padding: 20px;
  border: 1px solid var(--border-color);
  border-radius: 16px;
  background: var(--surface-color);
}

.user-list__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.user-list__title {
  margin: 0;
  font-size: 18px;
}

.user-list__subtitle {
  margin: 4px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
}

.user-list__error {
  margin: 0 0 12px;
  color: var(--danger-color);
}

.user-list__items {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.user-list__item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--background-color);
}

.user-list__empty {
  margin: 0;
  color: var(--text-secondary);
}
</style>
