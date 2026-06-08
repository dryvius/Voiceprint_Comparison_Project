import { ref } from 'vue';
import {
  compareVoiceprints,
  deleteRegisteredUser,
  fetchRegisteredUsers,
  registerVoiceprint,
  verifyVoiceprint,
} from '@/api/voiceprint';
import type {
  VoiceprintCompareResult,
  VoiceprintRegisterResult,
  VoiceprintVerifyResult,
} from '@/types/voiceprint';

export function useVoiceprintActions(): {
  loading: ReturnType<typeof ref<boolean>>;
  actionError: ReturnType<typeof ref<string>>;
  register: (userId: string, audioBlob: Blob) => Promise<VoiceprintRegisterResult>;
  verify: (userId: string, audioBlob: Blob) => Promise<VoiceprintVerifyResult>;
  compare: (audioBlobA: Blob, audioBlobB: Blob) => Promise<VoiceprintCompareResult>;
  loadUsers: () => Promise<string[]>;
  removeUser: (userId: string) => Promise<void>;
} {
  const loading = ref(false);
  const actionError = ref('');

  async function register(userId: string, audioBlob: Blob): Promise<VoiceprintRegisterResult> {
    loading.value = true;
    actionError.value = '';

    try {
      return await registerVoiceprint(userId, audioBlob);
    } catch (error) {
      actionError.value = error instanceof Error ? error.message : '声纹注册失败';
      throw error;
    } finally {
      loading.value = false;
    }
  }

  async function verify(userId: string, audioBlob: Blob): Promise<VoiceprintVerifyResult> {
    loading.value = true;
    actionError.value = '';

    try {
      return await verifyVoiceprint(userId, audioBlob);
    } catch (error) {
      actionError.value = error instanceof Error ? error.message : '声纹验证失败';
      throw error;
    } finally {
      loading.value = false;
    }
  }

  async function compare(audioBlobA: Blob, audioBlobB: Blob): Promise<VoiceprintCompareResult> {
    loading.value = true;
    actionError.value = '';

    try {
      return await compareVoiceprints(audioBlobA, audioBlobB);
    } catch (error) {
      actionError.value = error instanceof Error ? error.message : '声纹比对失败';
      throw error;
    } finally {
      loading.value = false;
    }
  }

  async function loadUsers(): Promise<string[]> {
    loading.value = true;
    actionError.value = '';

    try {
      const result = await fetchRegisteredUsers();
      return result.users;
    } catch (error) {
      actionError.value = error instanceof Error ? error.message : '获取用户列表失败';
      throw error;
    } finally {
      loading.value = false;
    }
  }

  async function removeUser(userId: string): Promise<void> {
    loading.value = true;
    actionError.value = '';

    try {
      await deleteRegisteredUser(userId);
    } catch (error) {
      actionError.value = error instanceof Error ? error.message : '删除用户失败';
      throw error;
    } finally {
      loading.value = false;
    }
  }

  return {
    loading,
    actionError,
    register,
    verify,
    compare,
    loadUsers,
    removeUser,
  };
}
