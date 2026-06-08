import { defineStore } from 'pinia';
import { ref } from 'vue';
import { fetchRegisteredUsers } from '@/api/voiceprint';

export const useVoiceprintStore = defineStore('voiceprint', () => {
  const users = ref<string[]>([]);
  const loading = ref(false);
  const errorMessage = ref('');

  async function refreshUsers(): Promise<void> {
    loading.value = true;
    errorMessage.value = '';

    try {
      const result = await fetchRegisteredUsers();
      users.value = result.users;
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : '加载用户列表失败';
      throw error;
    } finally {
      loading.value = false;
    }
  }

  function removeUserLocally(userId: string): void {
    users.value = users.value.filter((item) => item !== userId);
  }

  return {
    users,
    loading,
    errorMessage,
    refreshUsers,
    removeUserLocally,
  };
});
