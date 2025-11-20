import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchFiles, 
  uploadFile, 
  deleteFile, 
  updateFile,
  setFilter,
  clearFilters
} from '../../store/slices/filesSlice';
import { RootState } from '../../store';
import { FileUpload } from './FileUpload';
import { FileList } from './FileList';
import { FileDetails } from './FileDetails';
import { FileFilters } from './FileFilters';
import { Button, Modal, message } from 'antd';

const FileManager: React.FC = () => {
  const dispatch = useDispatch();
  const { 
    files, 
    currentFile, 
    loading, 
    error, 
    filters,
    pagination 
  } = useSelector((state: RootState) => state.files);
  
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);

  // 初始化加载文件列表
  useEffect(() => {
    dispatch(fetchFiles({ 
      page: pagination.current, 
      page_size: pagination.pageSize,
      ...filters 
    }));
  }, [dispatch, pagination.current, pagination.pageSize, filters]);

  // 处理文件上传
  const handleFileUpload = async (file: File, metadata: any) => {
    try {
      await dispatch(uploadFile({ file, metadata })).unwrap();
      message.success('文件上传成功');
      setUploadModalVisible(false);
      
      // 刷新文件列表
      dispatch(fetchFiles({ 
        page: pagination.current, 
        page_size: pagination.pageSize,
        ...filters 
      }));
    } catch (error) {
      message.error('文件上传失败');
    }
  };

  // 处理文件删除
  const handleFileDelete = async (fileId: string) => {
    try {
      await dispatch(deleteFile(fileId)).unwrap();
      message.success('文件删除成功');
      
      // 刷新文件列表
      dispatch(fetchFiles({ 
        page: pagination.current, 
        page_size: pagination.pageSize,
        ...filters 
      }));
    } catch (error) {
      message.error('文件删除失败');
    }
  };

  // 处理文件更新
  const handleFileUpdate = async (fileId: string, updates: any) => {
    try {
      await dispatch(updateFile({ id: fileId, updates })).unwrap();
      message.success('文件更新成功');
      
      // 刷新文件列表
      dispatch(fetchFiles({ 
        page: pagination.current, 
        page_size: pagination.pageSize,
        ...filters 
      }));
    } catch (error) {
      message.error('文件更新失败');
    }
  };

  // 查看文件详情
  const handleViewDetails = (fileId: string) => {
    setSelectedFileId(fileId);
    setDetailsModalVisible(true);
  };

  // 处理过滤器变化
  const handleFilterChange = (newFilters: any) => {
    dispatch(setFilter(newFilters));
  };

  // 清除过滤器
  const handleClearFilters = () => {
    dispatch(clearFilters());
  };

  // 处理分页变化
  const handlePaginationChange = (page: number, pageSize?: number) => {
    dispatch(fetchFiles({ 
      page, 
      page_size: pageSize || pagination.pageSize,
      ...filters 
    }));
  };

  return (
    <div className="file-manager">
      <div className="file-manager-header">
        <h2>文件管理</h2>
        <div className="file-manager-actions">
          <Button 
            type="primary" 
            onClick={() => setUploadModalVisible(true)}
          >
            上传文件
          </Button>
        </div>
      </div>

      <FileFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
      />

      <FileList
        files={files}
        loading={loading}
        onViewDetails={handleViewDetails}
        onDelete={handleFileDelete}
        onUpdate={handleFileUpdate}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
      />

      {/* 文件上传模态框 */}
      <Modal
        title="上传文件"
        open={uploadModalVisible}
        onCancel={() => setUploadModalVisible(false)}
        footer={null}
        width={600}
      >
        <FileUpload onUpload={handleFileUpload} />
      </Modal>

      {/* 文件详情模态框 */}
      <Modal
        title="文件详情"
        open={detailsModalVisible}
        onCancel={() => setDetailsModalVisible(false)}
        footer={null}
        width={800}
      >
        {selectedFileId && (
          <FileDetails 
            fileId={selectedFileId}
            onClose={() => setDetailsModalVisible(false)}
          />
        )}
      </Modal>
    </div>
  );
};

export default FileManager;