import React, { useState, useEffect } from 'react';
import { Card, Descriptions, Tag, Button, Divider, Timeline, Tabs, List, Avatar, Form, Input, Modal, message } from 'antd';
import { 
  FileOutlined, 
  DownloadOutlined, 
  ShareAltOutlined,
  EditOutlined,
  DeleteOutlined,
  HistoryOutlined,
  MessageOutlined,
  UserOutlined
} from '@ant-design/icons';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { 
  fetchFileById, 
  fetchFileVersions, 
  createFileVersion,
  fetchFileComments,
  createFileComment,
  deleteFileComment
} from '../../store/slices/filesSlice';
import { formatFileSize, formatDate } from '../../utils/format';
import { FileVersionForm } from './FileVersionForm';
import { CommentForm } from './CommentForm';

const { TabPane } = Tabs;

interface FileDetailsProps {
  fileId: string;
  onClose: () => void;
}

const FileDetails: React.FC<FileDetailsProps> = ({ fileId, onClose }) => {
  const dispatch = useDispatch();
  const { currentFile, fileVersions, fileComments, loading } = useSelector((state: RootState) => state.files);
  const [versionModalVisible, setVersionModalVisible] = useState(false);
  const [editingComment, setEditingComment] = useState<string | null>(null);

  useEffect(() => {
    if (fileId) {
      dispatch(fetchFileById(fileId));
      dispatch(fetchFileVersions(fileId));
      dispatch(fetchFileComments(fileId));
    }
  }, [dispatch, fileId]);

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

  // 下载文件
  const handleDownload = () => {
    if (currentFile) {
      const link = document.createElement('a');
      link.href = currentFile.file_path;
      link.download = currentFile.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // 创建新版本
  const handleCreateVersion = async (values: any) => {
    try {
      await dispatch(createFileVersion({
        file_id: fileId,
        ...values
      })).unwrap();
      
      message.success('版本创建成功');
      setVersionModalVisible(false);
      dispatch(fetchFileVersions(fileId));
    } catch (error) {
      message.error('版本创建失败');
    }
  };

  // 创建评论
  const handleCreateComment = async (content: string) => {
    try {
      await dispatch(createFileComment({
        file_id: fileId,
        content
      })).unwrap();
      
      message.success('评论添加成功');
      dispatch(fetchFileComments(fileId));
    } catch (error) {
      message.error('评论添加失败');
    }
  };

  // 删除评论
  const handleDeleteComment = async (commentId: string) => {
    try {
      await dispatch(deleteFileComment(commentId)).unwrap();
      
      message.success('评论删除成功');
      dispatch(fetchFileComments(fileId));
    } catch (error) {
      message.error('评论删除失败');
    }
  };

  if (!currentFile) {
    return <div>加载中...</div>;
  }

  return (
    <div className="file-details">
      <Card title={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <FileOutlined style={{ marginRight: 8, color: getFileTypeColor(currentFile.file_type) }} />
            {currentFile.name}
          </div>
          <div>
            <Button icon={<DownloadOutlined />} onClick={handleDownload}>
              下载
            </Button>
            <Button icon={<ShareAltOutlined />} style={{ marginLeft: 8 }}>
              分享
            </Button>
            <Button icon={<EditOutlined />} style={{ marginLeft: 8 }}>
              编辑
            </Button>
          </div>
        </div>
      }>
        <Descriptions column={2}>
          <Descriptions.Item label="文件名">{currentFile.name}</Descriptions.Item>
          <Descriptions.Item label="原始文件名">{currentFile.original_filename}</Descriptions.Item>
          <Descriptions.Item label="文件类型">
            <Tag color={getFileTypeColor(currentFile.file_type)}>
              {currentFile.file_type}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="文件大小">{formatFileSize(currentFile.file_size)}</Descriptions.Item>
          <Descriptions.Item label="上传者">{currentFile.uploader?.name}</Descriptions.Item>
          <Descriptions.Item label="上传时间">{formatDate(currentFile.created_at)}</Descriptions.Item>
          <Descriptions.Item label="最后修改">{formatDate(currentFile.updated_at)}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={currentFile.status === 'active' ? 'green' : 'red'}>
              {currentFile.status === 'active' ? '正常' : '已删除'}
            </Tag>
          </Descriptions.Item>
        </Descriptions>

        {currentFile.description && (
          <>
            <Divider>描述</Divider>
            <p>{currentFile.description}</p>
          </>
        )}

        {currentFile.tags && currentFile.tags.length > 0 && (
          <>
            <Divider>标签</Divider>
            <div>
              {currentFile.tags.map((tag: string) => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </div>
          </>
        )}
      </Card>

      <Tabs defaultActiveKey="versions" style={{ marginTop: 16 }}>
        <TabPane tab={<span><HistoryOutlined />版本历史</span>} key="versions">
          <Card 
            title="版本历史" 
            extra={
              <Button 
                type="primary" 
                onClick={() => setVersionModalVisible(true)}
              >
                创建新版本
              </Button>
            }
          >
            <Timeline>
              {fileVersions.map((version) => (
                <Timeline.Item key={version.id}>
                  <div>
                    <div style={{ fontWeight: 500 }}>
                      版本 {version.version_number} - {version.version_name || '未命名版本'}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      创建者: {version.created_by?.name} | 
                      创建时间: {formatDate(version.created_at)} |
                      文件大小: {formatFileSize(version.file_size)}
                    </div>
                    {version.change_description && (
                      <div style={{ marginTop: 4 }}>
                        {version.change_description}
                      </div>
                    )}
                  </div>
                </Timeline.Item>
              ))}
            </Timeline>
          </Card>
        </TabPane>

        <TabPane tab={<span><MessageOutlined />评论</span>} key="comments">
          <Card title="评论">
            <CommentForm onSubmit={handleCreateComment} />
            
            <List
              style={{ marginTop: 16 }}
              dataSource={fileComments}
              renderItem={(comment) => (
                <List.Item
                  actions={[
                    <Button 
                      type="text" 
                      danger 
                      icon={<DeleteOutlined />}
                      onClick={() => handleDeleteComment(comment.id)}
                    >
                      删除
                    </Button>
                  ]}
                >
                  <List.Item.Meta
                    avatar={<Avatar icon={<UserOutlined />} src={comment.user?.avatar} />}
                    title={comment.user?.name}
                    description={
                      <div>
                        <div>{comment.content}</div>
                        <div style={{ fontSize: '12px', color: '#666', marginTop: 4 }}>
                          {formatDate(comment.created_at)}
                        </div>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </TabPane>
      </Tabs>

      {/* 创建版本模态框 */}
      <Modal
        title="创建新版本"
        open={versionModalVisible}
        onCancel={() => setVersionModalVisible(false)}
        footer={null}
      >
        <FileVersionForm onSubmit={handleCreateVersion} />
      </Modal>
    </div>
  );
};

export default FileDetails;