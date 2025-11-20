import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

// 定义AI相关的类型
export interface AIConversation {
  id: string;
  title: string;
  messages: AIMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AIAssistantState {
  conversations: AIConversation[];
  currentConversation: AIConversation | null;
  isLoading: boolean;
  isSending: boolean;
  error: string | null;
}

const initialState: AIAssistantState = {
  conversations: [],
  currentConversation: null,
  isLoading: false,
  isSending: false,
  error: null,
};

// 异步操作
export const fetchConversations = createAsyncThunk(
  'ai/fetchConversations',
  async () => {
    // 模拟API调用
    return new Promise<AIConversation[]>((resolve) => {
      setTimeout(() => {
        const mockConversations: AIConversation[] = [
          {
            id: '1',
            title: '项目规划讨论',
            messages: [
              {
                id: '1',
                role: 'user',
                content: '如何规划一个新项目？',
                timestamp: '2023-10-01T10:00:00Z'
              },
              {
                id: '2',
                role: 'assistant',
                content: '规划一个新项目需要考虑以下几个方面：1. 明确项目目标和范围 2. 制定项目计划和时间表 3. 分配资源和人员 4. 设定里程碑和交付物 5. 建立沟通机制',
                timestamp: '2023-10-01T10:00:30Z'
              }
            ],
            createdAt: '2023-10-01T10:00:00Z',
            updatedAt: '2023-10-01T10:00:30Z'
          },
          {
            id: '2',
            title: '技术选型建议',
            messages: [
              {
                id: '3',
                role: 'user',
                content: '前端框架应该如何选择？',
                timestamp: '2023-10-02T14:00:00Z'
              },
              {
                id: '4',
                role: 'assistant',
                content: '选择前端框架时需要考虑：1. 项目规模和复杂度 2. 团队技术栈熟悉度 3. 社区支持和生态系统 4. 性能需求 5. 维护成本。React、Vue和Angular都是优秀的选择，各有优势。',
                timestamp: '2023-10-02T14:00:45Z'
              }
            ],
            createdAt: '2023-10-02T14:00:00Z',
            updatedAt: '2023-10-02T14:00:45Z'
          }
        ];
        
        resolve(mockConversations);
      }, 500);
    });
  }
);

export const fetchConversation = createAsyncThunk(
  'ai/fetchConversation',
  async (conversationId: string) => {
    // 模拟API调用
    return new Promise<AIConversation>((resolve) => {
      setTimeout(() => {
        const mockConversation: AIConversation = {
          id: conversationId,
          title: '项目规划讨论',
          messages: [
            {
              id: '1',
              role: 'user',
              content: '如何规划一个新项目？',
              timestamp: '2023-10-01T10:00:00Z'
            },
            {
              id: '2',
              role: 'assistant',
              content: '规划一个新项目需要考虑以下几个方面：1. 明确项目目标和范围 2. 制定项目计划和时间表 3. 分配资源和人员 4. 设定里程碑和交付物 5. 建立沟通机制',
              timestamp: '2023-10-01T10:00:30Z'
            }
          ],
          createdAt: '2023-10-01T10:00:00Z',
          updatedAt: '2023-10-01T10:00:30Z'
        };
        
        resolve(mockConversation);
      }, 300);
    });
  }
);

export const createConversation = createAsyncThunk(
  'ai/createConversation',
  async (title: string) => {
    // 模拟API调用
    return new Promise<AIConversation>((resolve) => {
      setTimeout(() => {
        const newConversation: AIConversation = {
          id: Date.now().toString(),
          title,
          messages: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        resolve(newConversation);
      }, 300);
    });
  }
);

export const sendMessage = createAsyncThunk(
  'ai/sendMessage',
  async ({ conversationId, message }: { conversationId: string; message: string }) => {
    // 模拟API调用
    return new Promise<{ userMessage: AIMessage; assistantMessage: AIMessage }>((resolve) => {
      setTimeout(() => {
        const userMessage: AIMessage = {
          id: Date.now().toString(),
          role: 'user',
          content: message,
          timestamp: new Date().toISOString()
        };
        
        // 模拟AI回复
        const assistantMessage: AIMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `这是对"${message}"的回复。在实际应用中，这里会是AI模型的实际回复内容。`,
          timestamp: new Date().toISOString()
        };
        
        resolve({ userMessage, assistantMessage });
      }, 1000);
    });
  }
);

export const deleteConversation = createAsyncThunk(
  'ai/deleteConversation',
  async (conversationId: string) => {
    // 模拟API调用
    return new Promise<string>((resolve) => {
      setTimeout(() => {
        resolve(conversationId);
      }, 300);
    });
  }
);

// 创建slice
const aiSlice = createSlice({
  name: 'ai',
  initialState,
  reducers: {
    setCurrentConversation: (state, action: PayloadAction<AIConversation | null>) => {
      state.currentConversation = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    // fetchConversations
    builder
      .addCase(fetchConversations.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.conversations = action.payload;
      })
      .addCase(fetchConversations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || '获取对话列表失败';
      });
      
    // fetchConversation
    builder
      .addCase(fetchConversation.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchConversation.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentConversation = action.payload;
      })
      .addCase(fetchConversation.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || '获取对话详情失败';
      });
      
    // createConversation
    builder
      .addCase(createConversation.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createConversation.fulfilled, (state, action) => {
        state.isLoading = false;
        state.conversations.unshift(action.payload);
        state.currentConversation = action.payload;
      })
      .addCase(createConversation.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || '创建对话失败';
      });
      
    // sendMessage
    builder
      .addCase(sendMessage.pending, (state) => {
        state.isSending = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.isSending = false;
        const { userMessage, assistantMessage } = action.payload;
        
        if (state.currentConversation) {
          state.currentConversation.messages.push(userMessage, assistantMessage);
          state.currentConversation.updatedAt = assistantMessage.timestamp;
          
          // 更新对话列表中的对应项
          const index = state.conversations.findIndex(
            conv => conv.id === state.currentConversation?.id
          );
          if (index !== -1) {
            state.conversations[index] = { ...state.currentConversation };
          }
        }
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.isSending = false;
        state.error = action.error.message || '发送消息失败';
      });
      
    // deleteConversation
    builder
      .addCase(deleteConversation.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteConversation.fulfilled, (state, action) => {
        state.isLoading = false;
        state.conversations = state.conversations.filter(
          conv => conv.id !== action.payload
        );
        
        if (state.currentConversation?.id === action.payload) {
          state.currentConversation = null;
        }
      })
      .addCase(deleteConversation.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || '删除对话失败';
      });
  }
});

export const { setCurrentConversation, clearError } = aiSlice.actions;
export default aiSlice.reducer;