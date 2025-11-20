import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import {
  ChatMessage,
  ChatCompletionRequest,
  TaskBreakdownRequest,
  TaskBreakdownResponse,
  ScheduleSuggestionRequest,
  ScheduleSuggestionResponse,
  ToolRecommendationRequest,
  ToolRecommendationResponse,
  ContentGenerationRequest,
  ContentGenerationResponse
} from '../services/aiApi';
import { aiApi } from '../services/aiApi';

interface AIState {
  // 聊天相关状态
  chatMessages: ChatMessage[];
  isChatLoading: boolean;
  chatError: string | null;

  // 任务分解相关状态
  taskBreakdown: TaskBreakdownResponse | null;
  isTaskBreakdownLoading: boolean;
  taskBreakdownError: string | null;

  // 日程建议相关状态
  scheduleSuggestion: ScheduleSuggestionResponse | null;
  isScheduleSuggestionLoading: boolean;
  scheduleSuggestionError: string | null;

  // 工具推荐相关状态
  toolRecommendation: ToolRecommendationResponse | null;
  isToolRecommendationLoading: boolean;
  toolRecommendationError: string | null;

  // 内容生成相关状态
  generatedContent: ContentGenerationResponse | null;
  isContentGenerationLoading: boolean;
  contentGenerationError: string | null;

  // AI模型列表
  models: {
    id: string;
    name: string;
    description: string;
    capabilities: string[];
  }[];
  isModelsLoading: boolean;
  modelsError: string | null;

  // 操作
  sendMessage: (message: string, model?: string) => Promise<void>;
  clearChatMessages: () => void;
  
  getTaskBreakdown: (request: TaskBreakdownRequest) => Promise<void>;
  clearTaskBreakdown: () => void;
  
  getScheduleSuggestion: (request: ScheduleSuggestionRequest) => Promise<void>;
  clearScheduleSuggestion: () => void;
  
  getToolRecommendation: (request: ToolRecommendationRequest) => Promise<void>;
  clearToolRecommendation: () => void;
  
  generateContent: (request: ContentGenerationRequest) => Promise<void>;
  clearGeneratedContent: () => void;
  
  summarizeText: (text: string, options?: any) => Promise<{ summary: string; reasoning: string }>;
  translateText: (text: string, targetLanguage: string, sourceLanguage?: string) => Promise<any>;
  generateCode: (prompt: string, language: string, options?: any) => Promise<any>;
  explainCode: (code: string, language: string) => Promise<any>;
  
  getModels: () => Promise<void>;
  
  // 清除错误
  clearErrors: () => void;
}

export const useAIStore = create<AIState>()(
  devtools(
    (set, get) => ({
      // 初始状态
      chatMessages: [],
      isChatLoading: false,
      chatError: null,

      taskBreakdown: null,
      isTaskBreakdownLoading: false,
      taskBreakdownError: null,

      scheduleSuggestion: null,
      isScheduleSuggestionLoading: false,
      scheduleSuggestionError: null,

      toolRecommendation: null,
      isToolRecommendationLoading: false,
      toolRecommendationError: null,

      generatedContent: null,
      isContentGenerationLoading: false,
      contentGenerationError: null,

      models: [],
      isModelsLoading: false,
      modelsError: null,

      // 发送聊天消息
      sendMessage: async (message, model) => {
        const { chatMessages } = get();
        const userMessage: ChatMessage = {
          role: 'user',
          content: message,
          timestamp: new Date().toISOString()
        };

        set({
          chatMessages: [...chatMessages, userMessage],
          isChatLoading: true,
          chatError: null
        });

        try {
          const request: ChatCompletionRequest = {
            messages: [...chatMessages, userMessage],
            model
          };

          const response = await aiApi.chatCompletion(request);
          const assistantMessage: ChatMessage = {
            role: 'assistant',
            content: response.choices[0].message.content,
            timestamp: new Date().toISOString()
          };

          set(state => ({
            chatMessages: [...state.chatMessages, assistantMessage],
            isChatLoading: false
          }));
        } catch (error) {
          set({
            chatError: error instanceof Error ? error.message : '发送消息失败',
            isChatLoading: false
          });
        }
      },

      // 清除聊天消息
      clearChatMessages: () => set({ chatMessages: [] }),

      // 获取任务分解
      getTaskBreakdown: async (request) => {
        set({
          isTaskBreakdownLoading: true,
          taskBreakdownError: null
        });

        try {
          const response = await aiApi.taskBreakdown(request);
          set({
            taskBreakdown: response,
            isTaskBreakdownLoading: false
          });
        } catch (error) {
          set({
            taskBreakdownError: error instanceof Error ? error.message : '获取任务分解失败',
            isTaskBreakdownLoading: false
          });
        }
      },

      // 清除任务分解
      clearTaskBreakdown: () => set({ taskBreakdown: null }),

      // 获取日程建议
      getScheduleSuggestion: async (request) => {
        set({
          isScheduleSuggestionLoading: true,
          scheduleSuggestionError: null
        });

        try {
          const response = await aiApi.scheduleSuggestion(request);
          set({
            scheduleSuggestion: response,
            isScheduleSuggestionLoading: false
          });
        } catch (error) {
          set({
            scheduleSuggestionError: error instanceof Error ? error.message : '获取日程建议失败',
            isScheduleSuggestionLoading: false
          });
        }
      },

      // 清除日程建议
      clearScheduleSuggestion: () => set({ scheduleSuggestion: null }),

      // 获取工具推荐
      getToolRecommendation: async (request) => {
        set({
          isToolRecommendationLoading: true,
          toolRecommendationError: null
        });

        try {
          const response = await aiApi.toolRecommendation(request);
          set({
            toolRecommendation: response,
            isToolRecommendationLoading: false
          });
        } catch (error) {
          set({
            toolRecommendationError: error instanceof Error ? error.message : '获取工具推荐失败',
            isToolRecommendationLoading: false
          });
        }
      },

      // 清除工具推荐
      clearToolRecommendation: () => set({ toolRecommendation: null }),

      // 生成内容
      generateContent: async (request) => {
        set({
          isContentGenerationLoading: true,
          contentGenerationError: null
        });

        try {
          const response = await aiApi.generateContent(request);
          set({
            generatedContent: response,
            isContentGenerationLoading: false
          });
        } catch (error) {
          set({
            contentGenerationError: error instanceof Error ? error.message : '生成内容失败',
            isContentGenerationLoading: false
          });
        }
      },

      // 清除生成内容
      clearGeneratedContent: () => set({ generatedContent: null }),

      // 文本摘要
      summarizeText: async (text, options) => {
        try {
          return await aiApi.summarizeText(text, options);
        } catch (error) {
          console.error('文本摘要失败:', error);
          throw error;
        }
      },

      // 文本翻译
      translateText: async (text, targetLanguage, sourceLanguage) => {
        try {
          return await aiApi.translateText(text, targetLanguage, sourceLanguage);
        } catch (error) {
          console.error('文本翻译失败:', error);
          throw error;
        }
      },

      // 代码生成
      generateCode: async (prompt, language, options) => {
        try {
          return await aiApi.generateCode(prompt, language, options);
        } catch (error) {
          console.error('代码生成失败:', error);
          throw error;
        }
      },

      // 代码解释
      explainCode: async (code, language) => {
        try {
          return await aiApi.explainCode(code, language);
        } catch (error) {
          console.error('代码解释失败:', error);
          throw error;
        }
      },

      // 获取AI模型列表
      getModels: async () => {
        set({
          isModelsLoading: true,
          modelsError: null
        });

        try {
          const models = await aiApi.getModels();
          set({
            models,
            isModelsLoading: false
          });
        } catch (error) {
          set({
            modelsError: error instanceof Error ? error.message : '获取AI模型列表失败',
            isModelsLoading: false
          });
        }
      },

      // 清除所有错误
      clearErrors: () => set({
        chatError: null,
        taskBreakdownError: null,
        scheduleSuggestionError: null,
        toolRecommendationError: null,
        contentGenerationError: null,
        modelsError: null
      })
    }),
    {
      name: 'ai-store'
    }
  )
);