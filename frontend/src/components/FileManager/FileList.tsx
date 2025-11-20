import React from 'react';
import { Table, Button, Tag, Space, Popconfirm, Pagination, Image, Tooltip } from 'antd';
import { 
  FileOutlined, 
  DeleteOutlined, 
  EditOutlined, 
  EyeOutlined,
  DownloadOutlined,
  ShareAltOutlined
} from '@ant-design/icons';
import { formatFileSize, formatDate } from '../../utils/format';
import { File } from '../../services/filesApi';

interface FileListProps {
  files: File[];
  loading: boolean;
  onViewDetails: (fileId: string) => void;
  onDelete: (fileId: string) => void;
  onUpdate: (fileId: string, updates: any) => void;
  pagination: {
    current: number;
    pageSize: number;
    total: number;
  };
  onPaginationChange: (page: number, pageSize?: number) => void;
}

const FileList: React.FC<FileListProps> = ({
  files,
  loading,
  onViewDetails,
  onDelete,
  onUpdate,
  pagination,
  onPaginationChange
}) => {
  // 获取文件类型对应的颜色
  const getFileTypeColor = (type: string) => {
    const colorMap: Record<string, string> = {
      document: 'blue',
      image: 'green',
      video: 'red',
      audio: 'purple',
      archive: 'orange',
      code: 'cyan',
      other: 'default'
    };
    return colorMap[type] || 'default';
  };

  // 获取文件类型对应的图标
  const getFileIcon = (type: string) => {
    return <FileOutlined style={{ color: getFileTypeColor(type) }} />;
  };

  // 渲染文件预览
  const renderFilePreview = (file: File) => {
    if (file.file_type === 'image' && file.thumbnail_path) {
      return (
        <Image
          width={50}
          height={50}
          src={file.thumbnail_path}
          fallback="/placeholder-image.png"
          style={{ objectFit: 'cover', borderRadius: 4 }}
        />
      );
    }
    
    return (
      <div 
        style={{ 
          width: 50, 
          height: 50, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          backgroundColor: '#f5f5f5',
          borderRadius: 4
        }}
      >
        {getFileIcon(file.file_type)}
      </div>
    );
  };

  // 下载文件
  const handleDownload = (file: File) => {
    const link = document.createElement('a');
    link.href = file.file_path;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns = [
    {
      title: '预览',
      dataIndex: 'file',
      key: 'preview',
      width: 80,
      render: (_: any, record: File) => renderFilePreview(record)
    },
    {
      title: '文件名',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: File) => (
        <div>
          <div style={{ fontWeight: 500 }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.original_filename}
          </div>
        </div>
      )
    },
    {
      title: '类型',
      dataIndex: 'file_type',
      key: 'file_type',
      render: (type: string) => (
        <Tag color={getFileTypeColor(type)}>
          {type}
        </Tag>
      )
    },
    {
      title: '大小',
      dataIndex: 'file_size',
      key: 'file_size',
      render: (size: number) => formatFileSize(size)
    },
    {
      title: '上传者',
      dataIndex: ['uploader', 'name'],
      key: 'uploader'
    },
    {
      title: '上传时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date: string) => formatDate(date)
    },
    {
      title: '操作',
      key: 'actions',
      width: 200,
      render: (_: any, record: File) => (
        <Space size="small">
          <Tooltip title="查看详情">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => onViewDetails(record.id)}
            />
          </Tooltip>
          
          <Tooltip title="下载">
            <Button
              type="text"
              icon={<DownloadOutlined />}
              onClick={() => handleDownload(record)}
            />
          </Tooltip>
          
          <Tooltip title="分享">
            <Button
              type="text"
              icon={<ShareAltOutlined />}
              onClick={() => {/* 实现分享功能 */}}
            />
          </Tooltip>
          
          <Tooltip title="编辑">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => {/* 实现编辑功能 */}}
            />
          </Tooltip>
          
          <Popconfirm
            title="确定要删除这个文件吗？"
            onConfirm={() => onDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Tooltip title="删除">
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div className="file-list">
      <Table
        columns={columns}
        dataSource={files}
        loading={loading}
        pagination={false}
        rowKey="id"
        scroll={{ x: true }}
      />
      
      <div style={{ marginTop: 16, textAlign: 'right' }}>
        <Pagination
          current={pagination.current}
          pageSize={pagination.pageSize}
          total={pagination.total}
          onChange={onPaginationChange}
          showSizeChanger
          showQuickJumper
          showTotal={(total) => `共 ${total} 个文件`}
        />
      </div>
    </div>
  );
};

export default FileList;