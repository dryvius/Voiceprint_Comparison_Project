import request, { unwrapApiResponse } from '@/api/request';
import type {
  HealthCheckResult,
  VoiceprintCompareResult,
  VoiceprintRegisterResult,
  VoiceprintUsersResult,
  VoiceprintVerifyResult,
} from '@/types/voiceprint';

function createAudioFormData(fieldName: string, blob: Blob, fileName: string): FormData {
  const formData = new FormData();
  formData.append(fieldName, blob, fileName);
  return formData;
}

export async function fetchHealthCheck(): Promise<HealthCheckResult> {
  const response = await request.get('/health');
  return unwrapApiResponse(response);
}

export async function registerVoiceprint(userId: string, audioBlob: Blob): Promise<VoiceprintRegisterResult> {
  const formData = createAudioFormData('audio', audioBlob, `${userId}-register.wav`);
  formData.append('userId', userId);

  const response = await request.post('/voiceprint/register', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return unwrapApiResponse(response);
}

export async function verifyVoiceprint(userId: string, audioBlob: Blob): Promise<VoiceprintVerifyResult> {
  const formData = createAudioFormData('audio', audioBlob, `${userId}-verify.wav`);
  formData.append('userId', userId);

  const response = await request.post('/voiceprint/verify', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return unwrapApiResponse(response);
}

export async function compareVoiceprints(
  audioBlobA: Blob,
  audioBlobB: Blob,
): Promise<VoiceprintCompareResult> {
  const formData = new FormData();
  formData.append('audioA', audioBlobA, 'audio-a.wav');
  formData.append('audioB', audioBlobB, 'audio-b.wav');

  const response = await request.post('/voiceprint/compare', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return unwrapApiResponse(response);
}

export async function fetchRegisteredUsers(): Promise<VoiceprintUsersResult> {
  const response = await request.get('/voiceprint/users');
  return unwrapApiResponse(response);
}

export async function deleteRegisteredUser(userId: string): Promise<void> {
  const response = await request.delete(`/voiceprint/users/${encodeURIComponent(userId)}`);
  const payload = response.data;

  if (!payload.success) {
    throw new Error(payload.message ?? '删除用户失败');
  }
}
