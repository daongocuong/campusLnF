export function normalizeMatchScore(score: number) {
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function getMatchScoreClassName(score: number) {
  if (score >= 80) {
    return "bg-primary-navy text-white";
  }

  if (score >= 60) {
    return "bg-found text-white";
  }

  return "bg-status-expired text-status-expiredForeground";
}
