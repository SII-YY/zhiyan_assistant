import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { 
  File, 
  FileCreate, 
  FileUpdate, 
  FileListResponse, 
  FileUploadResponse,
  FileVersion,
  FileVersionCreate,
  FileVersionListResponse,
  FileShare,
  FileShareCreate,
  FileShareUpdate,
  FileShareListResponse,
  FileComment,
  FileCommentCreate,
  FileCommentUpdate,
  FileCommentListResponse,
  FileStatisticsResponse,
  FileFilters,
  FileType,
  FileStatus,
  ShareType,
  FilePermission,
  FilesApiService
} from '../../services/filesApi';

// 文件状态接口
interface FilesState {
  // 文件列表
  files: File[];
  currentFile: File | null;
  filesPagination: {
    page: number;
    pageSize: number;
    total: number;
  };
  filesFilters: FileFilters;
  filesLoading: boolean;
  filesError: string | null;
  
  // 文件上传
  uploadProgress: number;
  uploadLoading: boolean;
  uploadError: string | null;
  uploadResult: FileUploadResponse | null;
  
  // 文件版本
  fileVersions: FileVersion[];
  currentFileVersion: FileVersion | null;
  fileVersionsPagination: {
    page: number;
    pageSize: number;
    total: number;
  };
  fileVersionsLoading: boolean;
  fileVersionsError: string | null;
  
  // 文件分享
  fileShares: FileShare[];
  currentFileShare: FileShare | null;
  fileSharesPagination: {
    page: number;
    pageSize: number;
    total: number;
  };
  fileSharesLoading: boolean;
  fileSharesError: string | null;
  
  // 文件评论
  fileComments: FileComment[];
  currentFileComment: FileComment | null;
  fileCommentsPagination: {
    page: number;
    pageSize: number;
    total: number;
  };
  fileCommentsLoading: boolean;
  fileCommentsError: string | null;
  
  // 文件统计
  fileStatistics: FileStatisticsResponse | null;
  fileStatisticsLoading: boolean;
  fileStatisticsError: string | null;
  
  // 分享给我的文件
  sharedWithMeFiles: FileShare[];
  sharedWithMePagination: {
    page: number;
    pageSize: number;
    total: number;
  };
  sharedWithMeLoading: boolean;
  sharedWithMeError: string | null;
  
  // 我分享的文件
  mySharedFiles: FileShare[];
  mySharedPagination: {
    page: number;
    pageSize: number;
    total: number;
  };
  mySharedLoading: boolean;
  mySharedError: string | null;
}

// 初始状态
const initialState: FilesState = {
  files: [],
  currentFile: null,
  filesPagination: {
    page: 1,
    pageSize: 20,
    total: 0
  },
  filesFilters: {},
  filesLoading: false,
  filesError: null,
  
  uploadProgress: 0,
  uploadLoading: false,
  uploadError: null,
  uploadResult: null,
  
  fileVersions: [],
  currentFileVersion: null,
  fileVersionsPagination: {
    page: 1,
    pageSize: 20,
    total: 0
  },
  fileVersionsLoading: false,
  fileVersionsError: null,
  
  fileShares: [],
  currentFileShare: null,
  fileSharesPagination: {
    page: 1,
    pageSize: 20,
    total: 0
  },
  fileSharesLoading: false,
  fileSharesError: null,
  
  fileComments: [],
  currentFileComment: null,
  fileCommentsPagination: {
    page: 1,
    pageSize: 20,
    total: 0
  },
  fileCommentsLoading: false,
  fileCommentsError: null,
  
  fileStatistics: null,
  fileStatisticsLoading: false,
  fileStatisticsError: null,
  
  sharedWithMeFiles: [],
  sharedWithMePagination: {
    page: 1,
    pageSize: 20,
    total: 0
  },
  sharedWithMeLoading: false,
  sharedWithMeError: null,
  
  mySharedFiles: [],
  mySharedPagination: {
    page: 1,
    pageSize: 20,
    total: 0
  },
  mySharedLoading: false,
  mySharedError: null
};

// 异步thunk - 获取文件列表
export const fetchFiles = createAsyncThunk(
  'files/fetchFiles',
  async (params?: {
    skip?: number;
    limit?: number;
    file_type?: string;
    status?: string;
    project_id?: string;
    task_id?: string;
    start_date?: string;
    end_date?: string;
    search?: string;
  }) => {
    const response = await FilesApiService.getFiles(params);
    return response;
  }
);

// 异步thunk - 获取单个文件
export const fetchFile = createAsyncThunk(
  'files/fetchFile',
  async (fileId: string) => {
    const response = await FilesApiService.getFile(fileId);
    return response;
  }
);

// 异步thunk - 更新文件
export const updateFile = createAsyncThunk(
  'files/updateFile',
  async ({ fileId, data }: { fileId: string; data: FileUpdate }) => {
    const response = await FilesApiService.updateFile(fileId, data);
    return response;
  }
);

// 异步thunk - 删除文件
export const deleteFile = createAsyncThunk(
  'files/deleteFile',
  async (fileId: string) => {
    await FilesApiService.deleteFile(fileId);
    return fileId;
  }
);

// 异步thunk - 上传文件
export const uploadFile = createAsyncThunk(
  'files/uploadFile',
  async ({ 
    file, 
    options 
  }: { 
    file: File; 
    options?: {
      project_id?: string;
      task_id?: string;
      description?: string;
      tags?: string;
      is_public?: boolean;
    };
  }) => {
    const response = await FilesApiService.uploadFile(file, options);
    return response;
  }
);

// 异步thunk - 获取文件版本列表
export const fetchFileVersions = createAsyncThunk(
  'files/fetchFileVersions',
  async ({ 
    fileId, 
    params 
  }: { 
    fileId: string; 
    params?: {
      skip?: number;
      limit?: number;
    };
  }) => {
    const response = await FilesApiService.getFileVersions(fileId, params);
    return response;
  }
);

// 异步thunk - 创建文件版本
export const createFileVersion = createAsyncThunk(
  'files/createFileVersion',
  async ({ 
    fileId, 
    data 
  }: { 
    fileId: string; 
    data: FileVersionCreate;
  }) => {
    const response = await FilesApiService.createFileVersion(fileId, data);
    return response;
  }
);

// 异步thunk - 获取文件分享列表
export const fetchFileShares = createAsyncThunk(
  'files/fetchFileShares',
  async ({ 
    fileId, 
    params 
  }: { 
    fileId: string; 
    params?: {
      skip?: number;
      limit?: number;
    };
  }) => {
    const response = await FilesApiService.getFileShares(fileId, params);
    return response;
  }
);

// 异步thunk - 创建文件分享
export const createFileShare = createAsyncThunk(
  'files/createFileShare',
  async ({ 
    fileId, 
    data 
  }: { 
    fileId: string; 
    data: FileShareCreate;
  }) => {
    const response = await FilesApiService.createFileShare(fileId, data);
    return response;
  }
);

// 异步thunk - 更新文件分享
export const updateFileShare = createAsyncThunk(
  'files/updateFileShare',
  async ({ 
    shareId, 
    data 
  }: { 
    shareId: string; 
    data: FileShareUpdate;
  }) => {
    const response = await FilesApiService.updateFileShare(shareId, data);
    return response;
  }
);

// 异步thunk - 删除文件分享
export const deleteFileShare = createAsyncThunk(
  'files/deleteFileShare',
  async (shareId: string) => {
    await FilesApiService.deleteFileShare(shareId);
    return shareId;
  }
);

// 异步thunk - 获取文件评论列表
export const fetchFileComments = createAsyncThunk(
  'files/fetchFileComments',
  async ({ 
    fileId, 
    params 
  }: { 
    fileId: string; 
    params?: {
      skip?: number;
      limit?: number;
    };
  }) => {
    const response = await FilesApiService.getFileComments(fileId, params);
    return response;
  }
);

// 异步thunk - 创建文件评论
export const createFileComment = createAsyncThunk(
  'files/createFileComment',
  async ({ 
    fileId, 
    data 
  }: { 
    fileId: string; 
    data: FileCommentCreate;
  }) => {
    const response = await FilesApiService.createFileComment(fileId, data);
    return response;
  }
);

// 异步thunk - 更新文件评论
export const updateFileComment = createAsyncThunk(
  'files/updateFileComment',
  async ({ 
    commentId, 
    data 
  }: { 
    commentId: string; 
    data: FileCommentUpdate;
  }) => {
    const response = await FilesApiService.updateFileComment(commentId, data);
    return response;
  }
);

// 异步thunk - 删除文件评论
export const deleteFileComment = createAsyncThunk(
  'files/deleteFileComment',
  async (commentId: string) => {
    await FilesApiService.deleteFileComment(commentId);
    return commentId;
  }
);

// 异步thunk - 获取文件统计
export const fetchFileStatistics = createAsyncThunk(
  'files/fetchFileStatistics',
  async (params?: {
    start_date?: string;
    end_date?: string;
  }) => {
    const response = await FilesApiService.getFileStatistics(params);
    return response;
  }
);

// 异步thunk - 获取分享给我的文件
export const fetchSharedWithMeFiles = createAsyncThunk(
  'files/fetchSharedWithMeFiles',
  async (params?: {
    skip?: number;
    limit?: number;
  }) => {
    const response = await FilesApiService.getSharedWithMeFiles(params);
    return response;
  }
);

// 异步thunk - 获取我分享的文件
export const fetchMySharedFiles = createAsyncThunk(
  'files/fetchMySharedFiles',
  async (params?: {
    skip?: number;
    limit?: number;
  }) => {
    const response = await FilesApiService.getMySharedFiles(params);
    return response;
  }
);

// 创建切片
const filesSlice = createSlice({
  name: 'files',
  initialState,
  reducers: {
    // 设置文件过滤器
    setFilesFilters: (state, action: PayloadAction<FileFilters>) => {
      state.filesFilters = action.payload;
    },
    
    // 设置文件分页
    setFilesPagination: (state, action: PayloadAction<{ page: number; pageSize: number }>) => {
      state.filesPagination.page = action.payload.page;
      state.filesPagination.pageSize = action.payload.pageSize;
    },
    
    // 设置上传进度
    setUploadProgress: (state, action: PayloadAction<number>) => {
      state.uploadProgress = action.payload;
    },
    
    // 清除上传结果
    clearUploadResult: (state) => {
      state.uploadResult = null;
      state.uploadError = null;
    },
    
    // 清除当前文件
    clearCurrentFile: (state) => {
      state.currentFile = null;
    },
    
    // 清除文件版本
    clearFileVersions: (state) => {
      state.fileVersions = [];
      state.currentFileVersion = null;
    },
    
    // 清除文件分享
    clearFileShares: (state) => {
      state.fileShares = [];
      state.currentFileShare = null;
    },
    
    // 清除文件评论
    clearFileComments: (state) => {
      state.fileComments = [];
      state.currentFileComment = null;
    },
    
    // 清除文件统计
    clearFileStatistics: (state) => {
      state.fileStatistics = null;
    },
    
    // 清除分享给我的文件
    clearSharedWithMeFiles: (state) => {
      state.sharedWithMeFiles = [];
    },
    
    // 清除我分享的文件
    clearMySharedFiles: (state) => {
      state.mySharedFiles = [];
    },
    
    // 重置所有错误
    clearErrors: (state) => {
      state.filesError = null;
      state.uploadError = null;
      state.fileVersionsError = null;
      state.fileSharesError = null;
      state.fileCommentsError = null;
      state.fileStatisticsError = null;
      state.sharedWithMeError = null;
      state.mySharedError = null;
    }
  },
  extraReducers: (builder) => {
    // 获取文件列表
    builder
      .addCase(fetchFiles.pending, (state) => {
        state.filesLoading = true;
        state.filesError = null;
      })
      .addCase(fetchFiles.fulfilled, (state, action) => {
        state.filesLoading = false;
        state.files = action.payload.items;
        state.filesPagination.total = action.payload.total;
        state.filesPagination.page = action.payload.page;
        state.filesPagination.pageSize = action.payload.pageSize;
      })
      .addCase(fetchFiles.rejected, (state, action) => {
        state.filesLoading = false;
        state.filesError = action.error.message || '获取文件列表失败';
      });
    
    // 获取单个文件
    builder
      .addCase(fetchFile.pending, (state) => {
        state.filesLoading = true;
        state.filesError = null;
      })
      .addCase(fetchFile.fulfilled, (state, action) => {
        state.filesLoading = false;
        state.currentFile = action.payload;
      })
      .addCase(fetchFile.rejected, (state, action) => {
        state.filesLoading = false;
        state.filesError = action.error.message || '获取文件详情失败';
      });
    
    // 更新文件
    builder
      .addCase(updateFile.pending, (state) => {
        state.filesLoading = true;
        state.filesError = null;
      })
      .addCase(updateFile.fulfilled, (state, action) => {
        state.filesLoading = false;
        // 更新文件列表中的文件
        const index = state.files.findIndex(file => file.id === action.payload.id);
        if (index !== -1) {
          state.files[index] = action.payload;
        }
        // 更新当前文件
        if (state.currentFile && state.currentFile.id === action.payload.id) {
          state.currentFile = action.payload;
        }
      })
      .addCase(updateFile.rejected, (state, action) => {
        state.filesLoading = false;
        state.filesError = action.error.message || '更新文件失败';
      });
    
    // 删除文件
    builder
      .addCase(deleteFile.pending, (state) => {
        state.filesLoading = true;
        state.filesError = null;
      })
      .addCase(deleteFile.fulfilled, (state, action) => {
        state.filesLoading = false;
        // 从文件列表中移除文件
        state.files = state.files.filter(file => file.id !== action.payload);
        // 如果删除的是当前文件，清除当前文件
        if (state.currentFile && state.currentFile.id === action.payload) {
          state.currentFile = null;
        }
      })
      .addCase(deleteFile.rejected, (state, action) => {
        state.filesLoading = false;
        state.filesError = action.error.message || '删除文件失败';
      });
    
    // 上传文件
    builder
      .addCase(uploadFile.pending, (state) => {
        state.uploadLoading = true;
        state.uploadError = null;
        state.uploadProgress = 0;
      })
      .addCase(uploadFile.fulfilled, (state, action) => {
        state.uploadLoading = false;
        state.uploadProgress = 100;
        state.uploadResult = action.payload;
      })
      .addCase(uploadFile.rejected, (state, action) => {
        state.uploadLoading = false;
        state.uploadError = action.error.message || '上传文件失败';
      });
    
    // 获取文件版本列表
    builder
      .addCase(fetchFileVersions.pending, (state) => {
        state.fileVersionsLoading = true;
        state.fileVersionsError = null;
      })
      .addCase(fetchFileVersions.fulfilled, (state, action) => {
        state.fileVersionsLoading = false;
        state.fileVersions = action.payload.items;
        state.fileVersionsPagination.total = action.payload.total;
        state.fileVersionsPagination.page = action.payload.page;
        state.fileVersionsPagination.pageSize = action.payload.pageSize;
      })
      .addCase(fetchFileVersions.rejected, (state, action) => {
        state.fileVersionsLoading = false;
        state.fileVersionsError = action.error.message || '获取文件版本列表失败';
      });
    
    // 创建文件版本
    builder
      .addCase(createFileVersion.pending, (state) => {
        state.fileVersionsLoading = true;
        state.fileVersionsError = null;
      })
      .addCase(createFileVersion.fulfilled, (state, action) => {
        state.fileVersionsLoading = false;
        // 添加到版本列表
        state.fileVersions.unshift(action.payload);
        state.fileVersionsPagination.total += 1;
      })
      .addCase(createFileVersion.rejected, (state, action) => {
        state.fileVersionsLoading = false;
        state.fileVersionsError = action.error.message || '创建文件版本失败';
      });
    
    // 获取文件分享列表
    builder
      .addCase(fetchFileShares.pending, (state) => {
        state.fileSharesLoading = true;
        state.fileSharesError = null;
      })
      .addCase(fetchFileShares.fulfilled, (state, action) => {
        state.fileSharesLoading = false;
        state.fileShares = action.payload.items;
        state.fileSharesPagination.total = action.payload.total;
        state.fileSharesPagination.page = action.payload.page;
        state.fileSharesPagination.pageSize = action.payload.pageSize;
      })
      .addCase(fetchFileShares.rejected, (state, action) => {
        state.fileSharesLoading = false;
        state.fileSharesError = action.error.message || '获取文件分享列表失败';
      });
    
    // 创建文件分享
    builder
      .addCase(createFileShare.pending, (state) => {
        state.fileSharesLoading = true;
        state.fileSharesError = null;
      })
      .addCase(createFileShare.fulfilled, (state, action) => {
        state.fileSharesLoading = false;
        // 添加到分享列表
        state.fileShares.unshift(action.payload);
        state.fileSharesPagination.total += 1;
      })
      .addCase(createFileShare.rejected, (state, action) => {
        state.fileSharesLoading = false;
        state.fileSharesError = action.error.message || '创建文件分享失败';
      });
    
    // 更新文件分享
    builder
      .addCase(updateFileShare.pending, (state) => {
        state.fileSharesLoading = true;
        state.fileSharesError = null;
      })
      .addCase(updateFileShare.fulfilled, (state, action) => {
        state.fileSharesLoading = false;
        // 更新分享列表中的分享
        const index = state.fileShares.findIndex(share => share.id === action.payload.id);
        if (index !== -1) {
          state.fileShares[index] = action.payload;
        }
        // 更新当前分享
        if (state.currentFileShare && state.currentFileShare.id === action.payload.id) {
          state.currentFileShare = action.payload;
        }
      })
      .addCase(updateFileShare.rejected, (state, action) => {
        state.fileSharesLoading = false;
        state.fileSharesError = action.error.message || '更新文件分享失败';
      });
    
    // 删除文件分享
    builder
      .addCase(deleteFileShare.pending, (state) => {
        state.fileSharesLoading = true;
        state.fileSharesError = null;
      })
      .addCase(deleteFileShare.fulfilled, (state, action) => {
        state.fileSharesLoading = false;
        // 从分享列表中移除分享
        state.fileShares = state.fileShares.filter(share => share.id !== action.payload);
        // 如果删除的是当前分享，清除当前分享
        if (state.currentFileShare && state.currentFileShare.id === action.payload) {
          state.currentFileShare = null;
        }
      })
      .addCase(deleteFileShare.rejected, (state, action) => {
        state.fileSharesLoading = false;
        state.fileSharesError = action.error.message || '删除文件分享失败';
      });
    
    // 获取文件评论列表
    builder
      .addCase(fetchFileComments.pending, (state) => {
        state.fileCommentsLoading = true;
        state.fileCommentsError = null;
      })
      .addCase(fetchFileComments.fulfilled, (state, action) => {
        state.fileCommentsLoading = false;
        state.fileComments = action.payload.items;
        state.fileCommentsPagination.total = action.payload.total;
        state.fileCommentsPagination.page = action.payload.page;
        state.fileCommentsPagination.pageSize = action.payload.pageSize;
      })
      .addCase(fetchFileComments.rejected, (state, action) => {
        state.fileCommentsLoading = false;
        state.fileCommentsError = action.error.message || '获取文件评论列表失败';
      });
    
    // 创建文件评论
    builder
      .addCase(createFileComment.pending, (state) => {
        state.fileCommentsLoading = true;
        state.fileCommentsError = null;
      })
      .addCase(createFileComment.fulfilled, (state, action) => {
        state.fileCommentsLoading = false;
        // 添加到评论列表
        state.fileComments.push(action.payload);
        state.fileCommentsPagination.total += 1;
      })
      .addCase(createFileComment.rejected, (state, action) => {
        state.fileCommentsLoading = false;
        state.fileCommentsError = action.error.message || '创建文件评论失败';
      });
    
    // 更新文件评论
    builder
      .addCase(updateFileComment.pending, (state) => {
        state.fileCommentsLoading = true;
        state.fileCommentsError = null;
      })
      .addCase(updateFileComment.fulfilled, (state, action) => {
        state.fileCommentsLoading = false;
        // 更新评论列表中的评论
        const index = state.fileComments.findIndex(comment => comment.id === action.payload.id);
        if (index !== -1) {
          state.fileComments[index] = action.payload;
        }
        // 更新当前评论
        if (state.currentFileComment && state.currentFileComment.id === action.payload.id) {
          state.currentFileComment = action.payload;
        }
      })
      .addCase(updateFileComment.rejected, (state, action) => {
        state.fileCommentsLoading = false;
        state.fileCommentsError = action.error.message || '更新文件评论失败';
      });
    
    // 删除文件评论
    builder
      .addCase(deleteFileComment.pending, (state) => {
        state.fileCommentsLoading = true;
        state.fileCommentsError = null;
      })
      .addCase(deleteFileComment.fulfilled, (state, action) => {
        state.fileCommentsLoading = false;
        // 从评论列表中移除评论
        state.fileComments = state.fileComments.filter(comment => comment.id !== action.payload);
        // 如果删除的是当前评论，清除当前评论
        if (state.currentFileComment && state.currentFileComment.id === action.payload) {
          state.currentFileComment = null;
        }
      })
      .addCase(deleteFileComment.rejected, (state, action) => {
        state.fileCommentsLoading = false;
        state.fileCommentsError = action.error.message || '删除文件评论失败';
      });
    
    // 获取文件统计
    builder
      .addCase(fetchFileStatistics.pending, (state) => {
        state.fileStatisticsLoading = true;
        state.fileStatisticsError = null;
      })
      .addCase(fetchFileStatistics.fulfilled, (state, action) => {
        state.fileStatisticsLoading = false;
        state.fileStatistics = action.payload;
      })
      .addCase(fetchFileStatistics.rejected, (state, action) => {
        state.fileStatisticsLoading = false;
        state.fileStatisticsError = action.error.message || '获取文件统计失败';
      });
    
    // 获取分享给我的文件
    builder
      .addCase(fetchSharedWithMeFiles.pending, (state) => {
        state.sharedWithMeLoading = true;
        state.sharedWithMeError = null;
      })
      .addCase(fetchSharedWithMeFiles.fulfilled, (state, action) => {
        state.sharedWithMeLoading = false;
        state.sharedWithMeFiles = action.payload.items;
        state.sharedWithMePagination.total = action.payload.total;
        state.sharedWithMePagination.page = action.payload.page;
        state.sharedWithMePagination.pageSize = action.payload.pageSize;
      })
      .addCase(fetchSharedWithMeFiles.rejected, (state, action) => {
        state.sharedWithMeLoading = false;
        state.sharedWithMeError = action.error.message || '获取分享给我的文件失败';
      });
    
    // 获取我分享的文件
    builder
      .addCase(fetchMySharedFiles.pending, (state) => {
        state.mySharedLoading = true;
        state.mySharedError = null;
      })
      .addCase(fetchMySharedFiles.fulfilled, (state, action) => {
        state.mySharedLoading = false;
        state.mySharedFiles = action.payload.items;
        state.mySharedPagination.total = action.payload.total;
        state.mySharedPagination.page = action.payload.page;
        state.mySharedPagination.pageSize = action.payload.pageSize;
      })
      .addCase(fetchMySharedFiles.rejected, (state, action) => {
        state.mySharedLoading = false;
        state.mySharedError = action.error.message || '获取我分享的文件失败';
      });
  }
});

// 导出actions
export const {
  setFilesFilters,
  setFilesPagination,
  setUploadProgress,
  clearUploadResult,
  clearCurrentFile,
  clearFileVersions,
  clearFileShares,
  clearFileComments,
  clearFileStatistics,
  clearSharedWithMeFiles,
  clearMySharedFiles,
  clearErrors
} = filesSlice.actions;

// 导出reducer
export default filesSlice.reducer;