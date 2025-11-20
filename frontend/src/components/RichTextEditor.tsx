import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Card,
  Button,
  Space,
  Dropdown,
  Menu,
  Row,
  Col,
  Typography,
  Divider,
  Modal,
  Input,
  Upload,
  message,
  Tooltip,
  Select,
  ColorPicker
} from 'antd';
import {
  BoldOutlined,
  ItalicOutlined,
  UnderlineOutlined,
  StrikethroughOutlined,
  FontSizeOutlined,
  FontColorsOutlined,
  BgColorsOutlined,
  AlignLeftOutlined,
  AlignCenterOutlined,
  AlignRightOutlined,
  OrderedListOutlined,
  UnorderedListOutlined,
  OutdentOutlined,
  IndentOutlined,
  LinkOutlined,
  PictureOutlined,
  CodeOutlined,
  BlockOutlined,
  UndoOutlined,
  RedoOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  PaperClipOutlined,
  TableOutlined,
  LineChartOutlined,
  SmileOutlined,
  ClearOutlined
} from '@ant-design/icons';
import type { Color } from 'antd/es/color-picker';

const { TextArea } = Input;
const { Text } = Typography;
const { Option } = Select;

interface RichTextEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  height?: number;
  showToolbar?: boolean;
  showWordCount?: boolean;
  maxLength?: number;
  toolbar?: string[];
  customButtons?: React.ReactNode;
  previewMode?: 'edit' | 'preview' | 'both';
  onPreview?: (content: string) => void;
  onSave?: (content: string) => void;
  onImageUpload?: (file: File) => Promise<string>;
  className?: string;
  style?: React.CSSProperties;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value = '',
  onChange,
  placeholder = '请输入内容...',
  height = 300,
  showToolbar = true,
  showWordCount = true,
  maxLength,
  toolbar = [
    'bold', 'italic', 'underline', 'strikethrough', '|',
    'fontSize', 'fontColor', 'bgColor', '|',
    'alignLeft', 'alignCenter', 'alignRight', '|',
    'orderedList', 'unorderedList', 'outdent', 'indent', '|',
    'link', 'image', 'table', 'chart', '|',
    'code', 'blockquote', '|',
    'undo', 'redo', '|',
    'clear', 'fullscreen'
  ],
  customButtons,
  previewMode = 'edit',
  onPreview,
  onSave,
  onImageUpload,
  className,
  style
}) => {
  const [content, setContent] = useState(value);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(previewMode === 'preview');
  const [linkModalVisible, setLinkModalVisible] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [tableModalVisible, setTableModalVisible] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);
  const [selectedText, setSelectedText] = useState('');
  const editorRef = useRef<HTMLDivElement>(null);
  const [wordCount, setWordCount] = useState(0);

  useEffect(() => {
    setContent(value);
  }, [value]);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = content;
      updateWordCount();
    }
  }, [content]);

  const updateWordCount = () => {
    if (editorRef.current) {
      const text = editorRef.current.innerText || '';
      setWordCount(text.length);
    }
  };

  const handleContentChange = () => {
    if (editorRef.current) {
      const newContent = editorRef.current.innerHTML;
      setContent(newContent);
      updateWordCount();
      if (onChange) {
        onChange(newContent);
      }
    }
  };

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    handleContentChange();
    editorRef.current?.focus();
  };

  const handleBold = () => execCommand('bold');
  const handleItalic = () => execCommand('italic');
  const handleUnderline = () => execCommand('underline');
  const handleStrikethrough = () => execCommand('strikeThrough');
  const handleFontSize = (size: string) => execCommand('fontSize', size);
  const handleFontColor = (color: Color) => execCommand('foreColor', color.toHexString());
  const handleBgColor = (color: Color) => execCommand('hiliteColor', color.toHexString());
  const handleAlignLeft = () => execCommand('justifyLeft');
  const handleAlignCenter = () => execCommand('justifyCenter');
  const handleAlignRight = () => execCommand('justifyRight');
  const handleOrderedList = () => execCommand('insertOrderedList');
  const handleUnorderedList = () => execCommand('insertUnorderedList');
  const handleOutdent = () => execCommand('outdent');
  const handleIndent = () => execCommand('indent');
  const handleUndo = () => execCommand('undo');
  const handleRedo = () => execCommand('redo');
  const handleCode = () => {
    const selection = window.getSelection();
    if (selection && selection.toString()) {
      execCommand('formatBlock', 'pre');
    } else {
      execCommand('insertHTML', '<code>代码</code>');
    }
  };
  const handleBlockquote = () => execCommand('formatBlock', 'blockquote');
  const handleClear = () => {
    if (editorRef.current) {
      editorRef.current.innerHTML = '';
      handleContentChange();
    }
  };

  const handleLink = () => {
    const selection = window.getSelection();
    if (selection) {
      setSelectedText(selection.toString());
      setLinkText(selection.toString());
    }
    setLinkModalVisible(true);
  };

  const handleLinkConfirm = () => {
    if (linkUrl) {
      const linkHtml = `<a href="${linkUrl}" target="_blank">${linkText || linkUrl}</a>`;
      execCommand('insertHTML', linkHtml);
      setLinkModalVisible(false);
      setLinkUrl('');
      setLinkText('');
    }
  };

  const handleImage = () => {
    setImageModalVisible(true);
  };

  const handleImageUpload = async (file: File) => {
    try {
      let imageUrl = '';
      
      if (onImageUpload) {
        imageUrl = await onImageUpload(file);
      } else {
        // 默认处理：创建本地URL
        imageUrl = URL.createObjectURL(file);
      }
      
      const imageHtml = `<img src="${imageUrl}" alt="${file.name}" style="max-width: 100%;" />`;
      execCommand('insertHTML', imageHtml);
      setImageModalVisible(false);
      return true;
    } catch (error) {
      message.error('图片上传失败');
      return false;
    }
  };

  const handleTable = () => {
    setTableModalVisible(true);
  };

  const handleTableConfirm = () => {
    let tableHtml = '<table border="1" style="width: 100%; border-collapse: collapse;">';
    
    for (let i = 0; i < tableRows; i++) {
      tableHtml += '<tr>';
      for (let j = 0; j < tableCols; j++) {
        tableHtml += '<td style="padding: 8px; border: 1px solid #ddd;">单元格</td>';
      }
      tableHtml += '</tr>';
    }
    
    tableHtml += '</table>';
    execCommand('insertHTML', tableHtml);
    setTableModalVisible(false);
  };

  const handleChart = () => {
    execCommand('insertHTML', '<div style="padding: 20px; border: 1px dashed #ccc; text-align: center;">图表区域</div>');
  };

  const handleEmoji = () => {
    const emojiHtml = '<span style="font-size: 20px;">😊</span>';
    execCommand('insertHTML', emojiHtml);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const togglePreviewMode = () => {
    setIsPreviewMode(!isPreviewMode);
  };

  const handleSave = () => {
    if (onSave) {
      onSave(content);
    }
  };

  const renderToolbar = () => {
    const toolbarItems = toolbar.map((item, index) => {
      if (item === '|') {
        return <Divider key={index} type="vertical" />;
      }

      switch (item) {
        case 'bold':
          return (
            <Tooltip key={item} title="加粗">
              <Button
                type="text"
                icon={<BoldOutlined />}
                onClick={handleBold}
              />
            </Tooltip>
          );
        case 'italic':
          return (
            <Tooltip key={item} title="斜体">
              <Button
                type="text"
                icon={<ItalicOutlined />}
                onClick={handleItalic}
              />
            </Tooltip>
          );
        case 'underline':
          return (
            <Tooltip key={item} title="下划线">
              <Button
                type="text"
                icon={<UnderlineOutlined />}
                onClick={handleUnderline}
              />
            </Tooltip>
          );
        case 'strikethrough':
          return (
            <Tooltip key={item} title="删除线">
              <Button
                type="text"
                icon={<StrikethroughOutlined />}
                onClick={handleStrikethrough}
              />
            </Tooltip>
          );
        case 'fontSize':
          return (
            <Select
              key={item}
              defaultValue="3"
              style={{ width: 80 }}
              onChange={handleFontSize}
            >
              <Option value="1">小</Option>
              <Option value="2">较小</Option>
              <Option value="3">正常</Option>
              <Option value="4">较大</Option>
              <Option value="5">大</Option>
              <Option value="6">特大</Option>
            </Select>
          );
        case 'fontColor':
          return (
            <ColorPicker key={item} onChange={handleFontColor}>
              <Button type="text" icon={<FontColorsOutlined />} />
            </ColorPicker>
          );
        case 'bgColor':
          return (
            <ColorPicker key={item} onChange={handleBgColor}>
              <Button type="text" icon={<BgColorsOutlined />} />
            </ColorPicker>
          );
        case 'alignLeft':
          return (
            <Tooltip key={item} title="左对齐">
              <Button
                type="text"
                icon={<AlignLeftOutlined />}
                onClick={handleAlignLeft}
              />
            </Tooltip>
          );
        case 'alignCenter':
          return (
            <Tooltip key={item} title="居中">
              <Button
                type="text"
                icon={<AlignCenterOutlined />}
                onClick={handleAlignCenter}
              />
            </Tooltip>
          );
        case 'alignRight':
          return (
            <Tooltip key={item} title="右对齐">
              <Button
                type="text"
                icon={<AlignRightOutlined />}
                onClick={handleAlignRight}
              />
            </Tooltip>
          );
        case 'orderedList':
          return (
            <Tooltip key={item} title="有序列表">
              <Button
                type="text"
                icon={<OrderedListOutlined />}
                onClick={handleOrderedList}
              />
            </Tooltip>
          );
        case 'unorderedList':
          return (
            <Tooltip key={item} title="无序列表">
              <Button
                type="text"
                icon={<UnorderedListOutlined />}
                onClick={handleUnorderedList}
              />
            </Tooltip>
          );
        case 'outdent':
          return (
            <Tooltip key={item} title="减少缩进">
              <Button
                type="text"
                icon={<OutdentOutlined />}
                onClick={handleOutdent}
              />
            </Tooltip>
          );
        case 'indent':
          return (
            <Tooltip key={item} title="增加缩进">
              <Button
                type="text"
                icon={<IndentOutlined />}
                onClick={handleIndent}
              />
            </Tooltip>
          );
        case 'link':
          return (
            <Tooltip key={item} title="插入链接">
              <Button
                type="text"
                icon={<LinkOutlined />}
                onClick={handleLink}
              />
            </Tooltip>
          );
        case 'image':
          return (
            <Tooltip key={item} title="插入图片">
              <Button
                type="text"
                icon={<PictureOutlined />}
                onClick={handleImage}
              />
            </Tooltip>
          );
        case 'table':
          return (
            <Tooltip key={item} title="插入表格">
              <Button
                type="text"
                icon={<TableOutlined />}
                onClick={handleTable}
              />
            </Tooltip>
          );
        case 'chart':
          return (
            <Tooltip key={item} title="插入图表">
              <Button
                type="text"
                icon={<LineChartOutlined />}
                onClick={handleChart}
              />
            </Tooltip>
          );
        case 'code':
          return (
            <Tooltip key={item} title="代码">
              <Button
                type="text"
                icon={<CodeOutlined />}
                onClick={handleCode}
              />
            </Tooltip>
          );
        case 'blockquote':
          return (
            <Tooltip key={item} title="引用">
              <Button
                type="text"
                icon={<BlockOutlined />}
                onClick={handleBlockquote}
              />
            </Tooltip>
          );
        case 'undo':
          return (
            <Tooltip key={item} title="撤销">
              <Button
                type="text"
                icon={<UndoOutlined />}
                onClick={handleUndo}
              />
            </Tooltip>
          );
        case 'redo':
          return (
            <Tooltip key={item} title="重做">
              <Button
                type="text"
                icon={<RedoOutlined />}
                onClick={handleRedo}
              />
            </Tooltip>
          );
        case 'clear':
          return (
            <Tooltip key={item} title="清空">
              <Button
                type="text"
                icon={<ClearOutlined />}
                onClick={handleClear}
              />
            </Tooltip>
          );
        case 'fullscreen':
          return (
            <Tooltip key={item} title={isFullscreen ? "退出全屏" : "全屏"}>
              <Button
                type="text"
                icon={isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
                onClick={toggleFullscreen}
              />
            </Tooltip>
          );
        case 'emoji':
          return (
            <Tooltip key={item} title="表情">
              <Button
                type="text"
                icon={<SmileOutlined />}
                onClick={handleEmoji}
              />
            </Tooltip>
          );
        default:
          return null;
      }
    });

    return (
      <div style={{ padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
        <Space wrap>
          {toolbarItems}
          {customButtons}
        </Space>
      </div>
    );
  };

  return (
    <Card
      className={className}
      style={{
        ...style,
        ...(isFullscreen ? {
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 1000,
          borderRadius: 0
        } : {})
      }}
      bodyStyle={{ padding: 0 }}
    >
      {showToolbar && renderToolbar()}
      
      <div style={{ display: 'flex', height: isFullscreen ? 'calc(100vh - 60px)' : height }}>
        {/* 编辑区域 */}
        {(previewMode === 'edit' || previewMode === 'both') && (
          <div
            style={{
              flex: previewMode === 'both' ? 1 : 1,
              display: isPreviewMode && previewMode === 'both' ? 'none' : 'block',
              borderRight: previewMode === 'both' ? '1px solid #f0f0f0' : 'none'
            }}
          >
            <div
              ref={editorRef}
              contentEditable
              style={{
                minHeight: '100%',
                padding: 16,
                overflow: 'auto',
                outline: 'none'
              }}
              onInput={handleContentChange}
              suppressContentEditableWarning
            />
          </div>
        )}
        
        {/* 预览区域 */}
        {(previewMode === 'preview' || previewMode === 'both') && (
          <div
            style={{
              flex: previewMode === 'both' ? 1 : 1,
              display: !isPreviewMode && previewMode === 'both' ? 'none' : 'block',
              padding: 16,
              overflow: 'auto',
              backgroundColor: '#fafafa'
            }}
          >
            <div dangerouslySetInnerHTML={{ __html: content }} />
          </div>
        )}
      </div>
      
      {/* 底部工具栏 */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '8px 16px',
        borderTop: '1px solid #f0f0f0'
      }}>
        <Space>
          {showWordCount && (
            <Text type="secondary">
              字数: {wordCount}
              {maxLength && ` / ${maxLength}`}
            </Text>
          )}
        </Space>
        
        <Space>
          {previewMode === 'both' && (
            <Button
              type="text"
              icon={isPreviewMode ? <EditOutlined /> : <EyeOutlined />}
              onClick={togglePreviewMode}
            >
              {isPreviewMode ? '编辑' : '预览'}
            </Button>
          )}
          {onSave && (
            <Button type="primary" onClick={handleSave}>
              保存
            </Button>
          )}
        </Space>
      </div>
      
      {/* 链接弹窗 */}
      <Modal
        title="插入链接"
        open={linkModalVisible}
        onCancel={() => setLinkModalVisible(false)}
        onOk={handleLinkConfirm}
      >
        <Input
          placeholder="链接地址"
          value={linkUrl}
          onChange={(e) => setLinkUrl(e.target.value)}
          style={{ marginBottom: 16 }}
        />
        <Input
          placeholder="链接文字"
          value={linkText}
          onChange={(e) => setLinkText(e.target.value)}
        />
      </Modal>
      
      {/* 图片上传弹窗 */}
      <Modal
        title="插入图片"
        open={imageModalVisible}
        onCancel={() => setImageModalVisible(false)}
        footer={null}
      >
        <Upload
          accept="image/*"
          beforeUpload={() => false}
          customRequest={({ file }) => handleImageUpload(file as File)}
        >
          <Button icon={<PictureOutlined />}>选择图片</Button>
        </Upload>
      </Modal>
      
      {/* 表格设置弹窗 */}
      <Modal
        title="插入表格"
        open={tableModalVisible}
        onCancel={() => setTableModalVisible(false)}
        onOk={handleTableConfirm}
      >
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={12}>
            <Input
              type="number"
              placeholder="行数"
              value={tableRows}
              onChange={(e) => setTableRows(Number(e.target.value))}
              min={1}
              max={20}
            />
          </Col>
          <Col span={12}>
            <Input
              type="number"
              placeholder="列数"
              value={tableCols}
              onChange={(e) => setTableCols(Number(e.target.value))}
              min={1}
              max={20}
            />
          </Col>
        </Row>
      </Modal>
    </Card>
  );
};

export default RichTextEditor;