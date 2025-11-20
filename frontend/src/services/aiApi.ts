import axios from 'axios';
import { api } from './api';

// AI服务接口定义
export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: string;
}

export interface ChatCompletionRequest {
  messages: ChatMessage[];
  model?: string;
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

export interface ChatCompletionResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: {
    index: number;
    message: ChatMessage;
    finish_reason: string;
  }[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface TaskBreakdownRequest {
  taskTitle: string;
  taskDescription: string;
  projectContext?: string;
  preferences?: {
    maxSubtasks?: number;
    includeTimeEstimates?: boolean;
    includeDependencies?: boolean;
  };
}

export interface Subtask {
  id: string;
  title: string;
  description: string;
  estimatedHours?: number;
  dependencies?: string[];
  priority: 'low' | 'medium' | 'high';
}

export interface TaskBreakdownResponse {
  subtasks: Subtask[];
  totalEstimatedHours?: number;
  reasoning: string;
}

export interface ScheduleSuggestionRequest {
  startDate: string;
  endDate: string;
  workingHours?: number;
  tasks?: {
    id: string;
    title: string;
    estimatedHours: number;
    priority: 'low' | 'medium' | 'high';
    deadline?: string;
  }[];
  preferences?: {
    workStartTime?: string;
    workEndTime?: string;
    breakDuration?: number;
    weekendsOff?: boolean;
  };
}

export interface ScheduleEvent {
  id: string;
  taskId: string;
  title: string;
  startTime: string;
  endTime: string;
  type: 'work' | 'break' | 'meeting';
}

export interface ScheduleSuggestionResponse {
  events: ScheduleEvent[];
  reasoning: string;
  utilization: number;
}

export interface ToolRecommendationRequest {
  projectContext?: string;
  taskContext?: string;
  userPreferences?: {
    categories?: string[];
    freeOnly?: boolean;
    complexity?: 'beginner' | 'intermediate' | 'advanced';
  };
}

export interface ToolRecommendation {
  toolId: string;
  name: string;
  description: string;
  category: string;
  url: string;
  isFree: boolean;
  rating: number;
  reasoning: string;
}

export interface ToolRecommendationResponse {
  recommendations: ToolRecommendation[];
  reasoning: string;
}

export interface ContentGenerationRequest {
  type: 'email' | 'report' | 'summary' | 'outline' | 'blog';
  topic: string;
  keyPoints?: string[];
  tone?: 'formal' | 'casual' | 'professional' | 'friendly';
  length?: 'short' | 'medium' | 'long';
  language?: string;
}

export interface ContentGenerationResponse {
  content: string;
  reasoning: string;
}

// AI服务API
export const aiApi = {
  // 聊天完成
  chatCompletion: async (data: ChatCompletionRequest): Promise<ChatCompletionResponse> => {
    const response = await api.post<ChatCompletionResponse>('/ai/chat', data);
    return response.data;
  },

  // 任务分解
  taskBreakdown: async (data: TaskBreakdownRequest): Promise<TaskBreakdownResponse> => {
    const response = await api.post<TaskBreakdownResponse>('/ai/task-breakdown', data);
    return response.data;
  },

  // 日程建议
  scheduleSuggestion: async (data: ScheduleSuggestionRequest): Promise<ScheduleSuggestionResponse> => {
    const response = await api.post<ScheduleSuggestionResponse>('/ai/schedule-suggestion', data);
    return response.data;
  },

  // 工具推荐
  toolRecommendation: async (data: ToolRecommendationRequest): Promise<ToolRecommendationResponse> => {
    const response = await api.post<ToolRecommendationResponse>('/ai/tool-recommendation', data);
    return response.data;
  },

  // 内容生成
  generateContent: async (data: ContentGenerationRequest): Promise<ContentGenerationResponse> => {
    const response = await api.post<ContentGenerationResponse>('/ai/generate-content', data);
    return response.data;
  },

  // 文本摘要
  summarizeText: async (text: string, options?: {
    length?: 'short' | 'medium' | 'long';
    language?: string;
  }): Promise<{ summary: string; reasoning: string }> => {
    const response = await api.post<{ summary: string; reasoning: string }>('/ai/summarize', {
      text,
      ...options
    });
    return response.data;
  },

  // 文本翻译
  translateText: async (text: string, targetLanguage: string, sourceLanguage?: string): Promise<{
    translatedText: string;
    sourceLanguage: string;
    targetLanguage: string;
    confidence: number;
  }> => {
    const response = await api.post<{
      translatedText: string;
      sourceLanguage: string;
      targetLanguage: string;
      confidence: number;
    }>('/ai/translate', {
      text,
      targetLanguage,
      sourceLanguage
    });
    return response.data;
  },

  // 代码生成
  generateCode: async (prompt: string, language: string, options?: {
    includeComments?: boolean;
    includeTests?: boolean;
    framework?: string;
  }): Promise<{
    code: string;
    explanation: string;
    language: string;
  }> => {
    const response = await api.post<{
      code: string;
      explanation: string;
      language: string;
    }>('/ai/generate-code', {
      prompt,
      language,
      ...options
    });
    return response.data;
  },

  // 代码解释
  explainCode: async (code: string, language: string): Promise<{
    explanation: string;
    complexity: 'low' | 'medium' | 'high';
    suggestions: string[];
  }> => {
    const response = await api.post<{
      explanation: string;
      complexity: 'low' | 'medium' | 'high';
      suggestions: string[];
    }>('/ai/explain-code', {
      code,
      language
    });
    return response.data;
  },

  // 获取AI模型列表
  getModels: async (): Promise<{
    id: string;
    name: string;
    description: string;
    capabilities: string[];
  }[]> => {
    const response = await api.get<{
      id: string;
      name: string;
      description: string;
      capabilities: string[];
    }[]>('/ai/models');
    return response.data;
  }
};