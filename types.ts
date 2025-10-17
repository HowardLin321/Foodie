export interface AnalysisResult {
  topRecommendations: string[];
  leastRecommended: string[];
  sources: { web: { uri: string; title: string } }[];
}