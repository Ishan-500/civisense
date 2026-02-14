// Global analytics state management
let globalStats = {
  totalReports: 4293,
  resolvedReports: 3847,
  totalVotes: 15247,
  activeUsers: 15000
};

export const getGlobalStats = () => {
  const stored = localStorage.getItem('civisense-stats');
  if (stored) {
    globalStats = JSON.parse(stored);
  }
  return globalStats;
};

export const updateGlobalStats = (updates) => {
  globalStats = { ...globalStats, ...updates };
  localStorage.setItem('civisense-stats', JSON.stringify(globalStats));
  
  // Trigger custom event for real-time updates
  window.dispatchEvent(new CustomEvent('statsUpdated', { detail: globalStats }));
  return globalStats;
};

export const addNewReport = () => {
  const newStats = updateGlobalStats({
    totalReports: globalStats.totalReports + 1
  });
  // Force recalculation and update
  setTimeout(() => recalculateStats(), 100);
  return newStats;
};

export const resolveReport = () => {
  const newStats = updateGlobalStats({
    resolvedReports: globalStats.resolvedReports + 1
  });
  // Force recalculation and update
  setTimeout(() => recalculateStats(), 100);
  return newStats;
};

export const addVote = () => {
  return updateGlobalStats({
    totalVotes: globalStats.totalVotes + 1
  });
};

export const getResolutionRate = () => {
  const stats = getGlobalStats();
  if (stats.totalReports === 0) return '0.0';
  return ((stats.resolvedReports / stats.totalReports) * 100).toFixed(1);
};

export const recalculateStats = () => {
  const stats = getGlobalStats();
  const rate = getResolutionRate();
  window.dispatchEvent(new CustomEvent('statsUpdated', { detail: { ...stats, resolutionRate: rate } }));
  return stats;
};