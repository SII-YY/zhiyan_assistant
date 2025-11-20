import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

// 定义工具相关的类型
export interface Tool {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  icon?: string;
  rating: number;
  downloads: number;
  isFree: boolean;
  isRecommended: boolean;
  url: string;
  createdAt: string;
  updatedAt: string;
}

export interface ToolSearchParams {
  page?: number;
  limit?: number;
  category?: string;
  isFree?: boolean;
  isRecommended?: boolean;
  search?: string;
}

export interface ToolStatistics {
  totalTools: number;
  categoryDistribution: Record<string, number>;
  topRatedTools: Tool[];
  recentlyAdded: Tool[];
}

export interface AiRecommendationContext {
  projectContext: string;
  taskContext: string;
  userPreferences: {
    categories: string[];
    freeOnly: boolean;
  };
}

interface ToolsState {
  tools: Tool[];
  categories: string[];
  tags: string[];
  recommendedTools: Tool[];
  aiRecommendations: Tool[];
  statistics: ToolStatistics | null;
  currentTool: Tool | null;
  isLoading: boolean;
  error: Record<string, string | null>;
  searchParams: ToolSearchParams;
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

const initialState: ToolsState = {
  tools: [],
  categories: [
    '开发工具',
    '设计工具',
    '效率工具',
    '数据分析',
    '项目管理',
    '文档协作',
    '沟通工具',
    '学习资源',
    '其他'
  ],
  tags: [
    'AI', '免费', '开源', '付费', 'Web', '桌面', '移动', '插件', '在线工具'
  ],
  recommendedTools: [],
  aiRecommendations: [],
  statistics: null,
  currentTool: null,
  isLoading: false,
  error: {
    fetch: null,
    create: null,
    update: null,
    delete: null,
    rate: null,
    recommendations: null
  },
  searchParams: {
    page: 1,
    limit: 12
  },
  pagination: {
    page: 1,
    limit: 12,
    total: 0
  }
};

// 异步操作
export const fetchTools = createAsyncThunk(
  'tools/fetchTools',
  async (params: ToolSearchParams = {}) => {
    // 模拟API调用
    // 在实际应用中，这里会是一个真实的API调用
    return new Promise<{ tools: Tool[], total: number }>((resolve) => {
      setTimeout(() => {
        const mockTools: Tool[] = [
          {
            id: '1',
            name: 'Visual Studio Code',
            description: '轻量级但功能强大的源代码编辑器',
            category: '开发工具',
            tags: ['免费', '开源', '桌面'],
            rating: 4.8,
            downloads: 1000000,
            isFree: true,
            isRecommended: true,
            url: 'https://code.visualstudio.com/',
            createdAt: '2023-01-01',
            updatedAt: '2023-06-01'
          },
          {
            id: '2',
            name: 'Figma',
            description: '协作式界面设计工具',
            category: '设计工具',
            tags: ['免费', 'Web', '协作'],
            rating: 4.7,
            downloads: 800000,
            isFree: true,
            isRecommended: true,
            url: 'https://www.figma.com/',
            createdAt: '2023-02-01',
            updatedAt: '2023-07-01'
          },
          {
            id: '3',
            name: 'Notion',
            description: '一体化工作空间',
            category: '效率工具',
            tags: ['免费', '付费', 'Web', '桌面', '移动'],
            rating: 4.6,
            downloads: 600000,
            isFree: false,
            isRecommended: true,
            url: 'https://www.notion.so/',
            createdAt: '2023-03-01',
            updatedAt: '2023-08-01'
          }
        ];
        
        resolve({
          tools: mockTools,
          total: mockTools.length
        });
      }, 500);
    });
  }
);

export const fetchTool = createAsyncThunk(
  'tools/fetchTool',
  async (toolId: string) => {
    // 模拟API调用
    return new Promise<Tool>((resolve) => {
      setTimeout(() => {
        const mockTool: Tool = {
          id: toolId,
          name: 'Visual Studio Code',
          description: '轻量级但功能强大的源代码编辑器',
          category: '开发工具',
          tags: ['免费', '开源', '桌面'],
          rating: 4.8,
          downloads: 1000000,
          isFree: true,
          isRecommended: true,
          url: 'https://code.visualstudio.com/',
          createdAt: '2023-01-01',
          updatedAt: '2023-06-01'
        };
        
        resolve(mockTool);
      }, 300);
    });
  }
);

export const createTool = createAsyncThunk(
  'tools/createTool',
  async (toolData: Omit<Tool, 'id' | 'downloads' | 'createdAt' | 'updatedAt'>) => {
    // 模拟API调用
    return new Promise<Tool>((resolve) => {
      setTimeout(() => {
        const newTool: Tool = {
          ...toolData,
          id: Date.now().toString(),
          downloads: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        resolve(newTool);
      }, 500);
    });
  }
);

export const updateTool = createAsyncThunk(
  'tools/updateTool',
  async ({ id, toolData }: { id: string; toolData: Partial<Tool> }) => {
    // 模拟API调用
    return new Promise<Tool>((resolve) => {
      setTimeout(() => {
        const updatedTool: Tool = {
          id,
          name: toolData.name || '',
          description: toolData.description || '',
          category: toolData.category || '',
          tags: toolData.tags || [],
          icon: toolData.icon,
          rating: toolData.rating || 0,
          downloads: toolData.downloads || 0,
          isFree: toolData.isFree || false,
          isRecommended: toolData.isRecommended || false,
          url: toolData.url || '',
          createdAt: toolData.createdAt || '',
          updatedAt: new Date().toISOString()
        };
        
        resolve(updatedTool);
      }, 500);
    });
  }
);

export const deleteTool = createAsyncThunk(
  'tools/deleteTool',
  async (toolId: string) => {
    // 模拟API调用
    return new Promise<string>((resolve) => {
      setTimeout(() => {
        resolve(toolId);
      }, 300);
    });
  }
);

export const rateTool = createAsyncThunk(
  'tools/rateTool',
  async ({ toolId, rating }: { toolId: string; rating: number }) => {
    // 模拟API调用
    return new Promise<{ toolId: string; rating: number }>((resolve) => {
      setTimeout(() => {
        resolve({ toolId, rating });
      }, 300);
    });
  }
);

export const fetchCategories = createAsyncThunk(
  'tools/fetchCategories',
  async () => {
    // 模拟API调用
    return new Promise<string[]>((resolve) => {
      setTimeout(() => {
        resolve([
          '开发工具',
          '设计工具',
          '效率工具',
          '数据分析',
          '项目管理',
          '文档协作',
          '沟通工具',
          '学习资源',
          '其他'
        ]);
      }, 200);
    });
  }
);

export const fetchTags = createAsyncThunk(
  'tools/fetchTags',
  async () => {
    // 模拟API调用
    return new Promise<string[]>((resolve) => {
      setTimeout(() => {
        resolve([
          'AI', '免费', '开源', '付费', 'Web', '桌面', '移动', '插件', '在线工具'
        ]);
      }, 200);
    });
  }
);

export const fetchRecommendedTools = createAsyncThunk(
  'tools/fetchRecommendedTools',
  async ({ limit = 10 }: { limit?: number }) => {
    // 模拟API调用
    return new Promise<Tool[]>((resolve) => {
      setTimeout(() => {
        const mockTools: Tool[] = [
          {
            id: '1',
            name: 'Visual Studio Code',
            description: '轻量级但功能强大的源代码编辑器',
            category: '开发工具',
            tags: ['免费', '开源', '桌面'],
            rating: 4.8,
            downloads: 1000000,
            isFree: true,
            isRecommended: true,
            url: 'https://code.visualstudio.com/',
            createdAt: '2023-01-01',
            updatedAt: '2023-06-01'
          },
          {
            id: '2',
            name: 'Figma',
            description: '协作式界面设计工具',
            category: '设计工具',
            tags: ['免费', 'Web', '协作'],
            rating: 4.7,
            downloads: 800000,
            isFree: true,
            isRecommended: true,
            url: 'https://www.figma.com/',
            createdAt: '2023-02-01',
            updatedAt: '2023-07-01'
          }
        ];
        
        resolve(mockTools.slice(0, limit));
      }, 400);
    });
  }
);

export const fetchAiRecommendations = createAsyncThunk(
  'tools/fetchAiRecommendations',
  async (context: AiRecommendationContext) => {
    // 模拟API调用
    return new Promise<Tool[]>((resolve) => {
      setTimeout(() => {
        const mockTools: Tool[] = [
          {
            id: '4',
            name: 'ChatGPT',
            description: 'AI对话助手',
            category: 'AI工具',
            tags: ['AI', '免费', 'Web'],
            rating: 4.9,
            downloads: 2000000,
            isFree: true,
            isRecommended: true,
            url: 'https://chat.openai.com/',
            createdAt: '2023-04-01',
            updatedAt: '2023-09-01'
          },
          {
            id: '5',
            name: 'GitHub Copilot',
            description: 'AI代码助手',
            category: '开发工具',
            tags: ['AI', '付费', '插件'],
            rating: 4.7,
            downloads: 500000,
            isFree: false,
            isRecommended: true,
            url: 'https://github.com/features/copilot',
            createdAt: '2023-05-01',
            updatedAt: '2023-10-01'
          }
        ];
        
        resolve(mockTools);
      }, 800);
    });
  }
);

export const fetchStatistics = createAsyncThunk(
  'tools/fetchStatistics',
  async () => {
    // 模拟API调用
    return new Promise<ToolStatistics>((resolve) => {
      setTimeout(() => {
        const mockStats: ToolStatistics = {
          totalTools: 50,
          categoryDistribution: {
            '开发工具': 15,
            '设计工具': 8,
            '效率工具': 12,
            '数据分析': 5,
            '项目管理': 4,
            '文档协作': 3,
            '沟通工具': 2,
            '学习资源': 1
          },
          topRatedTools: [
            {
              id: '1',
              name: 'Visual Studio Code',
              description: '轻量级但功能强大的源代码编辑器',
              category: '开发工具',
              tags: ['免费', '开源', '桌面'],
              rating: 4.8,
              downloads: 1000000,
              isFree: true,
              isRecommended: true,
              url: 'https://code.visualstudio.com/',
              createdAt: '2023-01-01',
              updatedAt: '2023-06-01'
            }
          ],
          recentlyAdded: [
            {
              id: '6',
              name: '新工具',
              description: '最新添加的工具',
              category: '其他',
              tags: ['新'],
              rating: 4.0,
              downloads: 100,
              isFree: true,
              isRecommended: false,
              url: 'https://example.com',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }
          ]
        };
        
        resolve(mockStats);
      }, 300);
    });
  }
);

export const searchTools = createAsyncThunk(
  'tools/searchTools',
  async ({ query, params }: { query: string; params: ToolSearchParams }) => {
    // 模拟API调用
    return new Promise<{ tools: Tool[], total: number }>((resolve) => {
      setTimeout(() => {
        const mockTools: Tool[] = [
          {
            id: '1',
            name: 'Visual Studio Code',
            description: '轻量级但功能强大的源代码编辑器',
            category: '开发工具',
            tags: ['免费', '开源', '桌面'],
            rating: 4.8,
            downloads: 1000000,
            isFree: true,
            isRecommended: true,
            url: 'https://code.visualstudio.com/',
            createdAt: '2023-01-01',
            updatedAt: '2023-06-01'
          }
        ];
        
        resolve({
          tools: mockTools,
          total: mockTools.length
        });
      }, 400);
    });
  }
);

// 创建slice
const toolsSlice = createSlice({
  name: 'tools',
  initialState,
  reducers: {
    setSearchParams: (state, action: PayloadAction<ToolSearchParams>) => {
      state.searchParams = { ...state.searchParams, ...action.payload };
    },
    clearError: (state, action: PayloadAction<string>) => {
      state.error[action.payload as keyof typeof state.error] = null;
    },
    clearCurrentTool: (state) => {
      state.currentTool = null;
    }
  },
  extraReducers: (builder) => {
    // fetchTools
    builder
      .addCase(fetchTools.pending, (state) => {
        state.isLoading = true;
        state.error.fetch = null;
      })
      .addCase(fetchTools.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tools = action.payload.tools;
        state.pagination.total = action.payload.total;
      })
      .addCase(fetchTools.rejected, (state, action) => {
        state.isLoading = false;
        state.error.fetch = action.error.message || '获取工具列表失败';
      });
      
    // fetchTool
    builder
      .addCase(fetchTool.pending, (state) => {
        state.isLoading = true;
        state.error.fetch = null;
      })
      .addCase(fetchTool.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentTool = action.payload;
      })
      .addCase(fetchTool.rejected, (state, action) => {
        state.isLoading = false;
        state.error.fetch = action.error.message || '获取工具详情失败';
      });
      
    // createTool
    builder
      .addCase(createTool.pending, (state) => {
        state.isLoading = true;
        state.error.create = null;
      })
      .addCase(createTool.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tools.unshift(action.payload);
      })
      .addCase(createTool.rejected, (state, action) => {
        state.isLoading = false;
        state.error.create = action.error.message || '创建工具失败';
      });
      
    // updateTool
    builder
      .addCase(updateTool.pending, (state) => {
        state.isLoading = true;
        state.error.update = null;
      })
      .addCase(updateTool.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.tools.findIndex(tool => tool.id === action.payload.id);
        if (index !== -1) {
          state.tools[index] = action.payload;
        }
      })
      .addCase(updateTool.rejected, (state, action) => {
        state.isLoading = false;
        state.error.update = action.error.message || '更新工具失败';
      });
      
    // deleteTool
    builder
      .addCase(deleteTool.pending, (state) => {
        state.isLoading = true;
        state.error.delete = null;
      })
      .addCase(deleteTool.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tools = state.tools.filter(tool => tool.id !== action.payload);
      })
      .addCase(deleteTool.rejected, (state, action) => {
        state.isLoading = false;
        state.error.delete = action.error.message || '删除工具失败';
      });
      
    // rateTool
    builder
      .addCase(rateTool.pending, (state) => {
        state.error.rate = null;
      })
      .addCase(rateTool.fulfilled, (state, action) => {
        const { toolId, rating } = action.payload;
        const index = state.tools.findIndex(tool => tool.id === toolId);
        if (index !== -1) {
          state.tools[index].rating = rating;
        }
      })
      .addCase(rateTool.rejected, (state, action) => {
        state.error.rate = action.error.message || '评价工具失败';
      });
      
    // fetchCategories
    builder
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      });
      
    // fetchTags
    builder
      .addCase(fetchTags.fulfilled, (state, action) => {
        state.tags = action.payload;
      });
      
    // fetchRecommendedTools
    builder
      .addCase(fetchRecommendedTools.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchRecommendedTools.fulfilled, (state, action) => {
        state.isLoading = false;
        state.recommendedTools = action.payload;
      })
      .addCase(fetchRecommendedTools.rejected, (state) => {
        state.isLoading = false;
      });
      
    // fetchAiRecommendations
    builder
      .addCase(fetchAiRecommendations.pending, (state) => {
        state.isLoading = true;
        state.error.recommendations = null;
      })
      .addCase(fetchAiRecommendations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.aiRecommendations = action.payload;
      })
      .addCase(fetchAiRecommendations.rejected, (state, action) => {
        state.isLoading = false;
        state.error.recommendations = action.error.message || '获取AI推荐失败';
      });
      
    // fetchStatistics
    builder
      .addCase(fetchStatistics.fulfilled, (state, action) => {
        state.statistics = action.payload;
      });
      
    // searchTools
    builder
      .addCase(searchTools.pending, (state) => {
        state.isLoading = true;
        state.error.fetch = null;
      })
      .addCase(searchTools.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tools = action.payload.tools;
        state.pagination.total = action.payload.total;
      })
      .addCase(searchTools.rejected, (state, action) => {
        state.isLoading = false;
        state.error.fetch = action.error.message || '搜索工具失败';
      });
  }
});

export const { setSearchParams, clearError, clearCurrentTool } = toolsSlice.actions;
export default toolsSlice.reducer;