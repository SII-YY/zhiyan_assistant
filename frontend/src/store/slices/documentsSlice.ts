import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ApiService } from '../../services/api';

// 文档接口
export interface Document {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  description?: string;
  tags: string[];
  version: number;
  parentId?: string;
  isFolder: boolean;
  path: string;
  permissions: DocumentPermissions;
  uploadedBy: string;
  uploadedByName?: string;
  createdAt: string;
  updatedAt: string;
  lastAccessedAt?: string;
  versions?: DocumentVersion[];
  children?: Document[];
}

// 文档权限接口
export interface DocumentPermissions {
  canView: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canShare: boolean;
  canDownload: boolean;
}

// 文档版本接口
export interface DocumentVersion {
  id: string;
  documentId: string;
  version: number;
  size: number;
  url: string;
  uploadedBy: string;
  uploadedByName?: string;
  createdAt: string;
  changelog?: string;
}

// 文档状态接口
export interface DocumentsState {
  documents: Document[];
  currentDocument: Document | null;
  isLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: {
    type?: string;
    search?: string;
    tags?: string[];
    uploadedBy?: string;
    dateRange?: {
      start?: string;
      end?: string;
    };
  };
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  viewMode: 'list' | 'grid' | 'tree';
  selectedDocuments: string[];
  uploadProgress: {
    [key: string]: {
      progress: number;
      status: 'pending' | 'uploading' | 'completed' | 'error';
      error?: string;
    };
  };
}

// 初始状态
const initialState: DocumentsState = {
  documents: [],
  currentDocument: null,
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
  filters: {},
  sortBy: 'updatedAt',
  sortOrder: 'desc',
  viewMode: 'list',
  selectedDocuments: [],
  uploadProgress: {},
};

// 获取文档列表异步操作
export const fetchDocuments = createAsyncThunk(
  'documents/fetchDocuments',
  async (params: {
    page?: number;
    limit?: number;
    type?: string;
    search?: string;
    tags?: string[];
    uploadedBy?: string;
    dateRange?: {
      start?: string;
      end?: string;
    };
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    parentId?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<{
        data: Document[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }>('/documents', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取文档列表失败');
    }
  }
);

// 获取文档详情异步操作
export const fetchDocumentById = createAsyncThunk(
  'documents/fetchDocumentById',
  async (documentId: string, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<Document>(`/documents/${documentId}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取文档详情失败');
    }
  }
);

// 上传文档异步操作
export const uploadDocument = createAsyncThunk(
  'documents/uploadDocument',
  async (params: {
    file: File;
    description?: string;
    tags?: string[];
    parentId?: string;
    onProgress?: (progress: number) => void;
  }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('file', params.file);
      if (params.description) {
        formData.append('description', params.description);
      }
      if (params.tags && params.tags.length > 0) {
        formData.append('tags', JSON.stringify(params.tags));
      }
      if (params.parentId) {
        formData.append('parentId', params.parentId);
      }
      
      const response = await ApiService.post<Document>('/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (params.onProgress && progressEvent.total) {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            params.onProgress(progress);
          }
        },
      });
      
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '上传文档失败');
    }
  }
);

// 更新文档信息异步操作
export const updateDocument = createAsyncThunk(
  'documents/updateDocument',
  async ({
    documentId,
    documentData,
  }: {
    documentId: string;
    documentData: Partial<Document>;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.put<Document>(`/documents/${documentId}`, documentData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '更新文档失败');
    }
  }
);

// 删除文档异步操作
export const deleteDocument = createAsyncThunk(
  'documents/deleteDocument',
  async (documentId: string, { rejectWithValue }) => {
    try {
      await ApiService.delete(`/documents/${documentId}`);
      return documentId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '删除文档失败');
    }
  }
);

// 批量删除文档异步操作
export const batchDeleteDocuments = createAsyncThunk(
  'documents/batchDeleteDocuments',
  async (documentIds: string[], { rejectWithValue }) => {
    try {
      await ApiService.post('/documents/batch/delete', { documentIds });
      return documentIds;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '批量删除文档失败');
    }
  }
);

// 移动文档异步操作
export const moveDocument = createAsyncThunk(
  'documents/moveDocument',
  async ({
    documentId,
    targetParentId,
  }: {
    documentId: string;
    targetParentId?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.post<Document>(`/documents/${documentId}/move`, { targetParentId });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '移动文档失败');
    }
  }
);

// 复制文档异步操作
export const copyDocument = createAsyncThunk(
  'documents/copyDocument',
  async ({
    documentId,
    targetParentId,
    newName,
  }: {
    documentId: string;
    targetParentId?: string;
    newName?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.post<Document>(`/documents/${documentId}/copy`, { targetParentId, newName });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '复制文档失败');
    }
  }
);

// 创建文件夹异步操作
export const createFolder = createAsyncThunk(
  'documents/createFolder',
  async (folderData: {
    name: string;
    parentId?: string;
    description?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.post<Document>('/documents/folders', folderData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '创建文件夹失败');
    }
  }
);

// 下载文档异步操作
export const downloadDocument = createAsyncThunk(
  'documents/downloadDocument',
  async (documentId: string, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<Blob>(`/documents/${documentId}/download`, {
        responseType: 'blob',
      });
      return {
        documentId,
        blob: response.data,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '下载文档失败');
    }
  }
);

// 获取文档版本列表异步操作
export const fetchDocumentVersions = createAsyncThunk(
  'documents/fetchDocumentVersions',
  async (documentId: string, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<DocumentVersion[]>(`/documents/${documentId}/versions`);
      return {
        documentId,
        versions: response.data,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取文档版本失败');
    }
  }
);

// 上传文档新版本异步操作
export const uploadDocumentVersion = createAsyncThunk(
  'documents/uploadDocumentVersion',
  async (params: {
    documentId: string;
    file: File;
    changelog?: string;
    onProgress?: (progress: number) => void;
  }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('file', params.file);
      if (params.changelog) {
        formData.append('changelog', params.changelog);
      }
      
      const response = await ApiService.post<DocumentVersion>(
        `/documents/${params.documentId}/versions`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent) => {
            if (params.onProgress && progressEvent.total) {
              const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
              params.onProgress(progress);
            }
          },
        }
      );
      
      return {
        documentId: params.documentId,
        version: response.data,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '上传文档版本失败');
    }
  }
);

// 恢复文档版本异步操作
export const restoreDocumentVersion = createAsyncThunk(
  'documents/restoreDocumentVersion',
  async (params: {
    documentId: string;
    versionId: string;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.post<Document>(
        `/documents/${params.documentId}/versions/${params.versionId}/restore`
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '恢复文档版本失败');
    }
  }
);

// 搜索文档异步操作
export const searchDocuments = createAsyncThunk(
  'documents/searchDocuments',
  async (params: {
    query: string;
    type?: string;
    tags?: string[];
    limit?: number;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<Document[]>('/documents/search', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '搜索文档失败');
    }
  }
);

// 创建文档切片
const documentsSlice = createSlice({
  name: 'documents',
  initialState,
  reducers: {
    // 清除错误
    clearError: (state) => {
      state.error = null;
    },
    // 设置加载状态
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    // 设置当前文档
    setCurrentDocument: (state, action: PayloadAction<Document | null>) => {
      state.currentDocument = action.payload;
    },
    // 清除当前文档
    clearCurrentDocument: (state) => {
      state.currentDocument = null;
    },
    // 设置过滤器
    setFilters: (state, action: PayloadAction<Partial<DocumentsState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    // 清除过滤器
    clearFilters: (state) => {
      state.filters = {};
    },
    // 设置排序
    setSorting: (state, action: PayloadAction<{ sortBy: string; sortOrder: 'asc' | 'desc' }>) => {
      state.sortBy = action.payload.sortBy;
      state.sortOrder = action.payload.sortOrder;
    },
    // 设置分页
    setPagination: (state, action: PayloadAction<Partial<DocumentsState['pagination']>>) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    // 设置视图模式
    setViewMode: (state, action: PayloadAction<'list' | 'grid' | 'tree'>) => {
      state.viewMode = action.payload;
    },
    // 设置选中的文档
    setSelectedDocuments: (state, action: PayloadAction<string[]>) => {
      state.selectedDocuments = action.payload;
    },
    // 添加选中的文档
    addSelectedDocument: (state, action: PayloadAction<string>) => {
      if (!state.selectedDocuments.includes(action.payload)) {
        state.selectedDocuments.push(action.payload);
      }
    },
    // 移除选中的文档
    removeSelectedDocument: (state, action: PayloadAction<string>) => {
      state.selectedDocuments = state.selectedDocuments.filter(id => id !== action.payload);
    },
    // 清除选中的文档
    clearSelectedDocuments: (state) => {
      state.selectedDocuments = [];
    },
    // 设置上传进度
    setUploadProgress: (state, action: PayloadAction<{
      documentId: string;
      progress: number;
      status: 'pending' | 'uploading' | 'completed' | 'error';
      error?: string;
    }>) => {
      const { documentId, progress, status, error } = action.payload;
      state.uploadProgress[documentId] = { progress, status, error };
    },
    // 清除上传进度
    clearUploadProgress: (state, action: PayloadAction<string>) => {
      delete state.uploadProgress[action.payload];
    },
  },
  extraReducers: (builder) => {
    // 获取文档列表
    builder
      .addCase(fetchDocuments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDocuments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.documents = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchDocuments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 获取文档详情
    builder
      .addCase(fetchDocumentById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDocumentById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentDocument = action.payload.data;
      })
      .addCase(fetchDocumentById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 上传文档
    builder
      .addCase(uploadDocument.pending, (state, action) => {
        const tempId = `temp_${Date.now()}`;
        state.uploadProgress[tempId] = { progress: 0, status: 'pending' };
      })
      .addCase(uploadDocument.fulfilled, (state, action) => {
        state.documents.unshift(action.payload.data);
        // 清除临时上传进度
        const tempId = Object.keys(state.uploadProgress).find(
          id => state.uploadProgress[id].status === 'uploading'
        );
        if (tempId) {
          delete state.uploadProgress[tempId];
        }
      })
      .addCase(uploadDocument.rejected, (state, action) => {
        state.error = action.payload as string;
        // 更新上传进度状态为错误
        const tempId = Object.keys(state.uploadProgress).find(
          id => state.uploadProgress[id].status === 'uploading'
        );
        if (tempId) {
          state.uploadProgress[tempId] = {
            ...state.uploadProgress[tempId],
            status: 'error',
            error: action.payload as string,
          };
        }
      });

    // 更新文档
    builder
      .addCase(updateDocument.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateDocument.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedDocument = action.payload.data;
        const index = state.documents.findIndex(d => d.id === updatedDocument.id);
        if (index !== -1) {
          state.documents[index] = updatedDocument;
        }
        if (state.currentDocument && state.currentDocument.id === updatedDocument.id) {
          state.currentDocument = updatedDocument;
        }
      })
      .addCase(updateDocument.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 删除文档
    builder
      .addCase(deleteDocument.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteDocument.fulfilled, (state, action) => {
        state.isLoading = false;
        state.documents = state.documents.filter(d => d.id !== action.payload);
        if (state.currentDocument && state.currentDocument.id === action.payload) {
          state.currentDocument = null;
        }
        // 从选中列表中移除
        state.selectedDocuments = state.selectedDocuments.filter(id => id !== action.payload);
      })
      .addCase(deleteDocument.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 批量删除文档
    builder
      .addCase(batchDeleteDocuments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(batchDeleteDocuments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.documents = state.documents.filter(d => !action.payload.includes(d.id));
        if (state.currentDocument && action.payload.includes(state.currentDocument.id)) {
          state.currentDocument = null;
        }
        // 从选中列表中移除
        state.selectedDocuments = state.selectedDocuments.filter(id => !action.payload.includes(id));
      })
      .addCase(batchDeleteDocuments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 移动文档
    builder
      .addCase(moveDocument.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(moveDocument.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedDocument = action.payload.data;
        const index = state.documents.findIndex(d => d.id === updatedDocument.id);
        if (index !== -1) {
          state.documents[index] = updatedDocument;
        }
        if (state.currentDocument && state.currentDocument.id === updatedDocument.id) {
          state.currentDocument = updatedDocument;
        }
      })
      .addCase(moveDocument.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 复制文档
    builder
      .addCase(copyDocument.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(copyDocument.fulfilled, (state, action) => {
        state.isLoading = false;
        state.documents.unshift(action.payload.data);
      })
      .addCase(copyDocument.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 创建文件夹
    builder
      .addCase(createFolder.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createFolder.fulfilled, (state, action) => {
        state.isLoading = false;
        state.documents.unshift(action.payload.data);
      })
      .addCase(createFolder.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 获取文档版本
    builder
      .addCase(fetchDocumentVersions.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDocumentVersions.fulfilled, (state, action) => {
        state.isLoading = false;
        const { documentId, versions } = action.payload;
        const document = state.documents.find(d => d.id === documentId);
        if (document) {
          document.versions = versions;
        }
        if (state.currentDocument && state.currentDocument.id === documentId) {
          state.currentDocument.versions = versions;
        }
      })
      .addCase(fetchDocumentVersions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 上传文档版本
    builder
      .addCase(uploadDocumentVersion.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(uploadDocumentVersion.fulfilled, (state, action) => {
        state.isLoading = false;
        const { documentId, version } = action.payload;
        const addVersion = (document: Document) => {
          if (!document.versions) {
            document.versions = [];
          }
          document.versions.unshift(version);
          // 更新文档版本号
          document.version = version.version;
        };
        const document = state.documents.find(d => d.id === documentId);
        if (document) {
          addVersion(document);
        }
        if (state.currentDocument && state.currentDocument.id === documentId) {
          addVersion(state.currentDocument);
        }
      })
      .addCase(uploadDocumentVersion.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 恢复文档版本
    builder
      .addCase(restoreDocumentVersion.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(restoreDocumentVersion.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedDocument = action.payload.data;
        const index = state.documents.findIndex(d => d.id === updatedDocument.id);
        if (index !== -1) {
          state.documents[index] = updatedDocument;
        }
        if (state.currentDocument && state.currentDocument.id === updatedDocument.id) {
          state.currentDocument = updatedDocument;
        }
      })
      .addCase(restoreDocumentVersion.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 搜索文档
    builder
      .addCase(searchDocuments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchDocuments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.documents = action.payload.data;
      })
      .addCase(searchDocuments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  clearError,
  setLoading,
  setCurrentDocument,
  clearCurrentDocument,
  setFilters,
  clearFilters,
  setSorting,
  setPagination,
  setViewMode,
  setSelectedDocuments,
  addSelectedDocument,
  removeSelectedDocument,
  clearSelectedDocuments,
  setUploadProgress,
  clearUploadProgress,
} = documentsSlice.actions;

export default documentsSlice.reducer;