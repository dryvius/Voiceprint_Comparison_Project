export const AUDIO_CONFIG = {
  sampleRate: 16000,
  bitRate: 16,
  mimeType: 'audio/wav',
  fileExtension: '.wav',
} as const;

/** getUserMedia 音频轨道约束，由浏览器/系统在采集阶段做降噪与增益处理 */
export const AUDIO_TRACK_SET = {
  noiseSuppression: true,
  echoCancellation: true,
  autoGainControl: true,
} as const;

export const RECORDING_HINT = '建议录制 3~5 秒清晰人声，环境尽量安静';

/** 声纹注册时固定朗读的四位数字口令 */
export const REGISTER_DIGIT_PROMPT = '3726';

export const DIGIT_PROMPT_RECORDING_HINT =
  '请清晰朗读上方数字，建议录制 3~5 秒，环境尽量安静';
