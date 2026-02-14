export function getAnalytics() {
  return {
    totalReports: 47,
    resolvedReports: 32,
    resolutionRate: Math.round((32/47) * 100),
    priorityBreakdown: {
      High: 12,
      Medium: 23,
      Low: 12
    },
    trendsData: [15, 22, 18, 31, 25, 19, 28],
    topCategories: [
      { name: 'Infrastructure', count: 18 },
      { name: 'Safety', count: 14 },
      { name: 'Environment', count: 10 },
      { name: 'Transportation', count: 5 }
    ]
  };
}

export function updateAnalyticsOnReport() {
  return {
    totalReports: 48,
    resolvedReports: 32,
    resolutionRate: Math.round((32/48) * 100)
  };
}