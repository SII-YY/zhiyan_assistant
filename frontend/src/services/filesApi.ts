import { ApiService, ApiResponse, PaginatedResponse, PaginationParams } from './api';

// 文件类型枚举
export enum FileType {
  DOCUMENT = 'document',
  IMAGE = 'image',
  VIDEO = 'video',
  AUDIO = 'audio',
  ARCHIVE = 'archive',
  CODE = 'code',
  OTHER = 'other'
}

// 文件状态枚举
export enum FileStatus {
  UPLOADING = 'uploading',
  COMPLETED = 'completed',
  FAILED = 'failed',
  PROCESSING = 'processing'
}

// 文件分享类型枚举
export enum ShareType {
  USER = 'user',
  LINK = 'link',
  PUBLIC = 'public'
}

// 文件权限枚举
export enum FilePermission {
  VIEW = 'view',
  DOWNLOAD = 'download',
  EDIT = 'edit',
  ADMIN = 'admin'
}

// 文件接口
export interface File {
  id: string;
  filename: string;
  file_path: string;
  file_type: FileType;
  mime_type: string;
  file_size: number;
  file_hash: string;
  status: FileStatus;
  description?: string;
  tags?: string;
  is_public: boolean;
  project_id?: string;
  task_id?: string;
  uploader_id: string;
  download_count: number;
  thumbnail_path?: string;
  created_at: string;
  updated_at: string;
}

// 文件创建接口
export interface FileCreate {
  filename: string;
  file_type: FileType;
  mime_type: string;
  file_size: number;
  file_hash: string;
  description?: string;
  tags?: string;
  is_public?: boolean;
  project_id?: string;
  task_id?: string;
}

// 文件更新接口
export interface FileUpdate {
  filename?: string;
  description?: string;
  tags?: string;
  is_public?: boolean;
  project_id?: string;
  task_id?: string;
}

// 文件列表响应接口
export interface FileListResponse extends PaginatedResponse<File> {}

// 文件上传请求接口
export interface FileUploadRequest {
  file: File;
  project_id?: string;
  task_id?: string;
  description?: string;
  tags?: string;
  is_public?: boolean;
}

// 文件上传响应接口
export interface FileUploadResponse {
  file_id: string;
  filename: string;
  file_size: number;
  file_type: FileType;
  upload_url: string;
  thumbnail_url?: string;
}

// 文件版本接口
export interface FileVersion {
  id: string;
  file_id: string;
  version_number: number;
  filename: string;
  file_path: string;
  file_size: number;
  file_hash: string;
  change_description?: string;
  is_current: boolean;
  created_by: string;
  created_at: string;
}

// 文件版本创建接口
export interface FileVersionCreate {
  filename: string;
  file_path: string;
  file_size: number;
  file_hash: string;
  change_description?: string;
  is_current?: boolean;
}

// 文件版本更新接口
export interface FileVersionUpdate {
  change_description?: string;
  is_current?: boolean;
}

// 文件版本列表响应接口
export interface FileVersionListResponse extends PaginatedResponse<FileVersion> {}

// 文件分享接口
export interface FileShare {
  id: string;
  file_id: string;
  shared_by: string;
  shared_with_user_id?: string;
  share_type: ShareType;
  permission: FilePermission;
  expires_at?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// 文件分享创建接口
export interface FileShareCreate {
  shared_with_user_id?: string;
  share_type: ShareType;
  permission: FilePermission;
  expires_at?: string;
  is_active?: boolean;
}

// 文件分享更新接口
export interface FileShareUpdate {
  permission?: FilePermission;
  expires_at?: string;
  is_active?: boolean;
}

// 文件分享列表响应接口
export interface FileShareListResponse extends PaginatedResponse<FileShare> {}

// 文件评论接口
export interface FileComment {
  id: string;
  file_id: string;
  user_id: string;
  content: string;
  parent_id?: string;
  created_at: string;
  updated_at: string;
}

// 文件评论创建接口
export interface FileCommentCreate {
  content: string;
  parent_id?: string;
}

// 文件评论更新接口
export interface FileCommentUpdate {
  content: string;
}

// 文件评论列表响应接口
export interface FileCommentListResponse extends PaginatedResponse<FileComment> {}

// 文件统计响应接口
export interface FileStatisticsResponse {
  total_files: number;
  total_size: number;
  by_type: Record<string, number>;
  by_status: Record<string, number>;
  by_month: Record<string, number>;
  recent_uploads: File[];
}

// 文件过滤器接口
export interface FileFilters {
  file_type?: FileType;
  status?: FileStatus;
  project_id?: string;
  task_id?: string;
  start_date?: string;
  end_date?: string;
  search?: string;
}

// 文件搜索请求接口
export interface FileSearchRequest {
  query: string;
  filters?: FileFilters;
  pagination?: PaginationParams;
}

// 文件搜索响应接口
export interface FileSearchResponse {
  results: File[];
  total: number;
  page: number;
  pageSize: number;
}

// 文件API服务
export class FilesApiService {
  /**
   * 上传文件
   */
  static async uploadFile(
    file: File,
    options?: {
      project_id?: string;
      task_id?: string;
      description?: string;
      tags?: string;
      is_public?: boolean;
    }
  ): Promise<FileUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    
    if (options?.project_id) {
      formData.append('project_id', options.project_id);
    }
    
    if (options?.task_id) {
      formData.append('task_id', options.task_id);
    }
    
    if (options?.description) {
      formData.append('description', options.description);
    }
    
    if (options?.tags) {
      formData.append('tags', options.tags);
    }
    
    if (options?.is_public !== undefined) {
      formData.append('is_public', options.is_public.toString());
    }
    
    return ApiService.upload<FileUploadResponse>('/files/upload', formData);
  }

  /**
   * 获取文件列表
   */
  static async getFiles(
    params?: {
      skip?: number;
      limit?: number;
      file_type?: string;
      status?: string;
      project_id?: string;
      task_id?: string;
      start_date?: string;
      end_date?: string;
      search?: string;
    }
  ): Promise<FileListResponse> {
    const queryParams = new URLSearchParams();
    
    if (params?.skip !== undefined) {
      queryParams.append('skip', params.skip.toString());
    }
    
    if (params?.limit !== undefined) {
      queryParams.append('limit', params.limit.toString());
    }
    
    if (params?.file_type) {
      queryParams.append('file_type', params.file_type);
    }
    
    if (params?.status) {
      queryParams.append('status', params.status);
    }
    
    if (params?.project_id) {
      queryParams.append('project_id', params.project_id);
    }
    
    if (params?.task_id) {
      queryParams.append('task_id', params.task_id);
    }
    
    if (params?.start_date) {
      queryParams.append('start_date', params.start_date);
    }
    
    if (params?.end_date) {
      queryParams.append('end_date', params.end_date);
    }
    
    if (params?.search) {
      queryParams.append('search', params.search);
    }
    
    const url = `/files?${queryParams.toString()}`;
    return ApiService.get<FileListResponse>(url);
  }

  /**
   * 获取单个文件详情
   */
  static async getFile(fileId: string): Promise<File> {
    return ApiService.get<File>(`/files/${fileId}`);
  }

  /**
   * 更新文件信息
   */
  static async updateFile(fileId: string, data: FileUpdate): Promise<File> {
    return ApiService.put<File>(`/files/${fileId}`, data);
  }

  /**
   * 删除文件
   */
  static async deleteFile(fileId: string): Promise<void> {
    return ApiService.delete<void>(`/files/${fileId}`);
  }

  /**
   * 下载文件
   */
  static async downloadFile(fileId: string, filename?: string): Promise<void> {
    const token = localStorage.getItem('auth_token');
    const downloadUrl = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'}/files/download/${fileId}`;
    
    const headers: Record<string, string> = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    
    ApiService.download(downloadUrl, filename, { headers });
  }

  /**
   * 获取文件缩略图
   */
  static async getThumbnail(fileId: string): Promise<string> {
    const token = localStorage.getItem('auth_token');
    const thumbnailUrl = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'}/files/thumbnail/${fileId}`;
    
    if (token) {
      return `${thumbnailUrl}?token=${token}`;
    }
    
    return thumbnailUrl;
  }

  /**
   * 创建文件版本
   */
  static async createFileVersion(
    fileId: string,
    data: FileVersionCreate
  ): Promise<FileVersion> {
    return ApiService.post<FileVersion>(`/files/${fileId}/versions`, data);
  }

  /**
   * 获取文件版本列表
   */
  static async getFileVersions(
    fileId: string,
    params?: {
      skip?: number;
      limit?: number;
    }
  ): Promise<FileVersionListResponse> {
    const queryParams = new URLSearchParams();
    
    if (params?.skip !== undefined) {
      queryParams.append('skip', params.skip.toString());
    }
    
    if (params?.limit !== undefined) {
      queryParams.append('limit', params.limit.toString());
    }
    
    const url = `/files/${fileId}/versions?${queryParams.toString()}`;
    return ApiService.get<FileVersionListResponse>(url);
  }

  /**
   * 获取文件统计信息
   */
  static async getFileStatistics(
    params?: {
      start_date?: string;
      end_date?: string;
    }
  ): Promise<FileStatisticsResponse> {
    const queryParams = new URLSearchParams();
    
    if (params?.start_date) {
      queryParams.append('start_date', params.start_date);
    }
    
    if (params?.end_date) {
      queryParams.append('end_date', params.end_date);
    }
    
    const url = `/files/statistics?${queryParams.toString()}`;
    return ApiService.get<FileStatisticsResponse>(url);
  }

  /**
   * 创建文件分享
   */
  static async createFileShare(
    fileId: string,
    data: FileShareCreate
  ): Promise<FileShare> {
    return ApiService.post<FileShare>(`/file-shares/${fileId}/shares`, data);
  }

  /**
   * 获取文件分享列表
   */
  static async getFileShares(
    fileId: string,
    params?: {
      skip?: number;
      limit?: number;
    }
  ): Promise<FileShareListResponse> {
    const queryParams = new URLSearchParams();
    
    if (params?.skip !== undefined) {
      queryParams.append('skip', params.skip.toString());
    }
    
    if (params?.limit !== undefined) {
      queryParams.append('limit', params.limit.toString());
    }
    
    const url = `/file-shares/${fileId}/shares?${queryParams.toString()}`;
    return ApiService.get<FileShareListResponse>(url);
  }

  /**
   * 更新文件分享
   */
  static async updateFileShare(
    shareId: string,
    data: FileShareUpdate
  ): Promise<FileShare> {
    return ApiService.put<FileShare>(`/file-shares/shares/${shareId}`, data);
  }

  /**
   * 删除文件分享
   */
  static async deleteFileShare(shareId: string): Promise<void> {
    return ApiService.delete<void>(`/file-shares/shares/${shareId}`);
  }

  /**
   * 创建文件评论
   */
  static async createFileComment(
    fileId: string,
    data: FileCommentCreate
  ): Promise<FileComment> {
    return ApiService.post<FileComment>(`/file-shares/${fileId}/comments`, data);
  }

  /**
   * 获取文件评论列表
   */
  static async getFileComments(
    fileId: string,
    params?: {
      skip?: number;
      limit?: number;
    }
  ): Promise<FileCommentListResponse> {
    const queryParams = new URLSearchParams();
    
    if (params?.skip !== undefined) {
      queryParams.append('skip', params.skip.toString());
    }
    
    if (params?.limit !== undefined) {
      queryParams.append('limit', params.limit.toString());
    }
    
    const url = `/file-shares/${fileId}/comments?${queryParams.toString()}`;
    return ApiService.get<FileCommentListResponse>(url);
  }

  /**
   * 更新文件评论
   */
  static async updateFileComment(
    commentId: string,
    data: FileCommentUpdate
  ): Promise<FileComment> {
    return ApiService.put<FileComment>(`/file-shares/comments/${commentId}`, data);
  }

  /**
   * 删除文件评论
   */
  static async deleteFileComment(commentId: string): Promise<void> {
    return ApiService.delete<void>(`/file-shares/comments/${commentId}`);
  }

  /**
   * 获取分享给我的文件
   */
  static async getSharedWithMeFiles(
    params?: {
      skip?: number;
      limit?: number;
    }
  ): Promise<FileShareListResponse> {
    const queryParams = new URLSearchParams();
    
    if (params?.skip !== undefined) {
      queryParams.append('skip', params.skip.toString());
    }
    
    if (params?.limit !== undefined) {
      queryParams.append('limit', params.limit.toString());
    }
    
    const url = `/file-shares/shared-with-me?${queryParams.toString()}`;
    return ApiService.get<FileShareListResponse>(url);
  }

  /**
   * 获取我分享的文件
   */
  static async getMySharedFiles(
    params?: {
      skip?: number;
      limit?: number;
    }
  ): Promise<FileShareListResponse> {
    const queryParams = new URLSearchParams();
    
    if (params?.skip !== undefined) {
      queryParams.append('skip', params.skip.toString());
    }
    
    if (params?.limit !== undefined) {
      queryParams.append('limit', params.limit.toString());
    }
    
    const url = `/file-shares/shared-by-me?${queryParams.toString()}`;
    return ApiService.get<FileShareListResponse>(url);
  }
}

export default FilesApiService;