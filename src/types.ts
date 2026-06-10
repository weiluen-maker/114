export interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
}

export interface HistoryRecord {
  id: string;
  timestamp: string; // ISO String
  originalText: string;
  summary: string[];
  quiz: QuizQuestion[];
}

export interface ApiConfig {
  provider: "gemini" | "openai";
  customApiKey: string;
}
