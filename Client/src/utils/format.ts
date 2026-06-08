export function formatDuration(seconds: number): string {
  const totalSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(totalSeconds / 60);
  const remainSeconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainSeconds).padStart(2, '0')}`;
}

export function formatSimilarity(similarity: number): string {
  return `${(similarity * 100).toFixed(2)}%`;
}

export function formatDateTime(isoString: string): string {
  return new Date(isoString).toLocaleString('zh-CN');
}
