import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { Tool, ToolSearchParams, ToolRecommendationRequest, ToolStatistics } from '../services/toolsApi';
import { toolsApi } from '../services/toolsApi';

interface ToolsState {
  // 状态
  tools: Tool[];
  currentTool: Tool | null;
  categories: string[];
  tags: string[];
  recommendedTools: Tool[];
  aiRecommendations: Tool[];
  statistics: ToolStatistics | null;
  isLoading: boolean;
  error: string | null;
  searchParams: ToolSearchParams;
  pagination: {
    page: number;
    limit: number;
    total: number;
  };

  // 操作
  fetchTools: (params?: ToolSearchParams) => Promise<void>;
  fetchTool: (id: string) => Promise<void>;
  createTool: (toolData: any) => Promise<void>;
  updateTool: (id: string, toolData: any) => Promise<void>;
  deleteTool: (id: string) => Promise<void>;
  fetchCategories: () => Promise<void>;
  fetchTags: () => Promise<void>;
  fetchRecommendedTools: (params?: { limit?: number }) => Promise<void>;
  fetchAiRecommendations: (data: ToolRecommendationRequest) => Promise<void>;
  rateTool: (id: string, rating: number) => Promise<void>;
  fetchStatistics: () => Promise<void>;
  searchTools: (query: string, params?: Omit<ToolSearchParams, 'query'>) => Promise<void>;
  setSearchParams: (params: Partial<ToolSearchParams>) => void;
  clearError: () => void;
  clearCurrentTool: () => void;
}

export const useToolsStore = create<ToolsState>()(
  devtools(
    (set, get) => ({
      // 初始状态
      tools: [],
      currentTool: null,
      categories: [],
      tags: [],
      recommendedTools: [],
      aiRecommendations: [],
      statistics: null,
      isLoading: false,
      error: null,
      searchParams: {
        page: 1,
        limit: 20,
        sortBy: 'createdAt',
        sortOrder: 'desc'
      },
      pagination: {
        page: 1,
        limit: 20,
        total: 0
      },

      // 获取工具列表
      fetchTools: async (params) => {
        set({ isLoading: true, error: null });
        
        try {
          const mergedParams = { ...get().searchParams, ...params };
          const response = await toolsApi.getTools(mergedParams);
          
          set({
            tools: response.tools,
            pagination: {
              page: mergedParams.page || 1,
              limit: mergedParams.limit || 20,
              total: response.total
            },
            searchParams: mergedParams,
            isLoading: false
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '获取工具列表失败',
            isLoading: false
          });
        }
      },

      // 获取单个工具
      fetchTool: async (id) => {
        set({ isLoading: true, error: null });
        
        try {
          const tool = await toolsApi.getTool(id);
          set({
            currentTool: tool,
            isLoading: false
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '获取工具详情失败',
            isLoading: false
          });
        }
      },

      // 创建工具
      createTool: async (toolData) => {
        set({ isLoading: true, error: null });
        
        try {
          const newTool = await toolsApi.createTool(toolData);
          set(state => ({
            tools: [newTool, ...state.tools],
            isLoading: false
          }));
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '创建工具失败',
            isLoading: false
          });
        }
      },

      // 更新工具
      updateTool: async (id, toolData) => {
        set({ isLoading: true, error: null });
        
        try {
          const updatedTool = await toolsApi.updateTool(id, toolData);
          set(state => ({
            tools: state.tools.map(tool => 
              tool.id === id ? updatedTool : tool
            ),
            currentTool: state.currentTool?.id === id ? updatedTool : state.currentTool,
            isLoading: false
          }));
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '更新工具失败',
            isLoading: false
          });
        }
      },

      // 删除工具
      deleteTool: async (id) => {
        set({ isLoading: true, error: null });
        
        try {
          await toolsApi.deleteTool(id);
          set(state => ({
            tools: state.tools.filter(tool => tool.id !== id),
            currentTool: state.currentTool?.id === id ? null : state.currentTool,
            isLoading: false
          }));
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '删除工具失败',
            isLoading: false
          });
        }
      },

      // 获取工具分类
      fetchCategories: async () => {
        try {
          const categories = await toolsApi.getCategories();
          set({ categories });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '获取工具分类失败'
          });
        }
      },

      // 获取工具标签
      fetchTags: async () => {
        try {
          const tags = await toolsApi.getTags();
          set({ tags });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '获取工具标签失败'
          });
        }
      },

      // 获取推荐工具
      fetchRecommendedTools: async (params) => {
        try {
          const tools = await toolsApi.getRecommendedTools(params);
          set({ recommendedTools: tools });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '获取推荐工具失败'
          });
        }
      },

      // 获取AI推荐工具
      fetchAiRecommendations: async (data) => {
        set({ isLoading: true, error: null });
        
        try {
          const tools = await toolsApi.getAiToolRecommendations(data);
          set({
            aiRecommendations: tools,
            isLoading: false
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '获取AI推荐工具失败',
            isLoading: false
          });
        }
      },

      // 评价工具
      rateTool: async (id, rating) => {
        set({ isLoading: true, error: null });
        
        try {
          const updatedTool = await toolsApi.rateTool(id, rating);
          set(state => ({
            tools: state.tools.map(tool => 
              tool.id === id ? updatedTool : tool
            ),
            currentTool: state.currentTool?.id === id ? updatedTool : state.currentTool,
            isLoading: false
          }));
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '评价工具失败',
            isLoading: false
          });
        }
      },

      // 获取工具统计信息
      fetchStatistics: async () => {
        try {
          const statistics = await toolsApi.getToolStatistics();
          set({ statistics });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '获取工具统计信息失败'
          });
        }
      },

      // 搜索工具
      searchTools: async (query, params) => {
        set({ isLoading: true, error: null });
        
        try {
          const response = await toolsApi.searchTools(query, params);
          set({
            tools: response.tools,
            pagination: {
              page: params?.page || 1,
              limit: params?.limit || 20,
              total: response.total
            },
            searchParams: { query, ...params },
            isLoading: false
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '搜索工具失败',
            isLoading: false
          });
        }
      },

      // 设置搜索参数
      setSearchParams: (params) => {
        set(state => ({
          searchParams: { ...state.searchParams, ...params }
        }));
      },

      // 清除错误
      clearError: () => set({ error: null }),

      // 清除当前工具
      clearCurrentTool: () => set({ currentTool: null })
    }),
    {
      name: 'tools-store'
    }
  )
);