import React, { useState, useEffect, useRef } from 'react';
import {
  Table,
  Card,
  Input,
  Button,
  Space,
  Select,
  Tag,
  Tooltip,
  Dropdown,
  Menu,
  Modal,
  Form,
  Row,
  Col,
  Typography,
  Divider,
  Popconfirm,
  message,
  Upload,
  DatePicker,
  Switch
} from 'antd';
import {
  SearchOutlined,
  FilterOutlined,
  ExportOutlined,
  ReloadOutlined,
  SettingOutlined,
  DownOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  PlusOutlined,
  UploadOutlined,
  DownloadOutlined,
  ColumnWidthOutlined,
  FullscreenOutlined
} from '@ant-design/icons';
import type { ColumnsType, TableProps } from 'antd/es/table';
import type { MenuProps } from 'antd';
import type { FilterValue, SorterResult } from 'antd/es/table/interface';

const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;
const { Text } = Typography;

interface DataTableColumn {
  title: string;
  dataIndex: string;
  key: string;
  width?: number | string;
  fixed?: 'left' | 'right';
  sorter?: boolean;
  filters?: { text: string; value: any }[];
  render?: (value: any, record: any, index: number) => React.ReactNode;
  [key: string]: any;
}

interface DataTableProps {
  title?: string;
  columns: DataTableColumn[];
  dataSource: any[];
  loading?: boolean;
  rowKey?: string | ((record: any) => string);
  pagination?: TableProps<any>['pagination'];
  scroll?: { x?: number | string; y?: number | string };
  size?: 'small' | 'middle' | 'large';
  bordered?: boolean;
  showHeader?: boolean;
  showSelection?: boolean;
  showFilter?: boolean;
  showSearch?: boolean;
  showExport?: boolean;
  showRefresh?: boolean;
  showSettings?: boolean;
  searchableFields?: string[];
  filterableFields?: string[];
  onRow?: (record: any, index?: number) => React.HTMLAttributes<HTMLElement>;
  onRowSelect?: (selectedRowKeys: React.Key[], selectedRows: any[]) => void;
  onRowClick?: (record: any, index: number) => void;
  onEdit?: (record: any) => void;
  onDelete?: (record: any) => void;
  onView?: (record: any) => void;
  onAdd?: () => void;
  onExport?: (format: 'csv' | 'excel' | 'json') => void;
  onRefresh?: () => void;
  onSearch?: (value: string) => void;
  onFilter?: (filters: Record<string, any>) => void;
  extra?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const DataTable: React.FC<DataTableProps> = ({
  title,
  columns,
  dataSource,
  loading = false,
  rowKey = 'id',
  pagination = { pageSize: 10, showSizeChanger: true, showQuickJumper: true },
  scroll = { x: 'max-content' },
  size = 'middle',
  bordered = true,
  showHeader = true,
  showSelection = true,
  showFilter = true,
  showSearch = true,
  showExport = true,
  showRefresh = true,
  showSettings = true,
  searchableFields = [],
  filterableFields = [],
  onRowSelect,
  onRowClick,
  onEdit,
  onDelete,
  onView,
  onAdd,
  onExport,
  onRefresh,
  onSearch,
  onFilter,
  extra,
  className,
  style
}) => {
  const [searchValue, setSearchValue] = useState('');
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);
  const [columnSettings, setColumnSettings] = useState<Record<string, boolean>>(
    columns.reduce((acc, col) => ({ ...acc, [col.key]: true }), {})
  );
  const [form] = Form.useForm();
  const tableRef = useRef<any>(null);

  // 初始化列设置
  useEffect(() => {
    setColumnSettings(
      columns.reduce((acc, col) => ({ ...acc, [col.key]: true }), {})
    );
  }, [columns]);

  // 处理搜索
  const handleSearch = (value: string) => {
    setSearchValue(value);
    if (onSearch) {
      onSearch(value);
    }
  };

  // 处理筛选
  const handleFilter = () => {
    form.validateFields().then(values => {
      setFilters(values);
      setFilterModalVisible(false);
      if (onFilter) {
        onFilter(values);
      }
    });
  };

  // 重置筛选
  const handleResetFilter = () => {
    form.resetFields();
    setFilters({});
    if (onFilter) {
      onFilter({});
    }
  };

  // 处理行选择
  const handleRowSelect = (selectedRowKeys: React.Key[], selectedRows: any[]) => {
    setSelectedRowKeys(selectedRowKeys);
    if (onRowSelect) {
      onRowSelect(selectedRowKeys, selectedRows);
    }
  };

  // 处理导出
  const handleExport = (format: 'csv' | 'excel' | 'json') => {
    if (onExport) {
      onExport(format);
    } else {
      // 默认导出逻辑
      let dataStr = '';
      let filename = `data.${format}`;
      
      if (format === 'json') {
        dataStr = JSON.stringify(dataSource, null, 2);
      } else if (format === 'csv') {
        // 简单的CSV导出
        const headers = columns
          .filter(col => columnSettings[col.key])
          .map(col => col.title)
          .join(',');
        
        const rows = dataSource.map(record => {
          return columns
            .filter(col => columnSettings[col.key])
            .map(col => {
              const value = record[col.dataIndex];
              return typeof value === 'string' && value.includes(',') 
                ? `"${value}"` 
                : value;
            })
            .join(',');
        });
        
        dataStr = [headers, ...rows].join('\n');
      }
      
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      const exportFileDefaultName = filename;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
    }
  };

  // 导出菜单
  const exportMenu: MenuProps['items'] = [
    {
      key: 'csv',
      label: 'CSV',
      onClick: () => handleExport('csv')
    },
    {
      key: 'excel',
      label: 'Excel',
      onClick: () => handleExport('excel')
    },
    {
      key: 'json',
      label: 'JSON',
      onClick: () => handleExport('json')
    }
  ];

  // 设置菜单
  const settingsMenu: MenuProps['items'] = [
    {
      key: 'columns',
      label: '列设置',
      onClick: () => setSettingsModalVisible(true)
    },
    {
      key: 'fullscreen',
      label: '全屏',
      onClick: () => {
        if (tableRef.current) {
          tableRef.current.requestFullscreen?.();
        }
      }
    }
  ];

  // 生成表格列
  const generateTableColumns = (): ColumnsType<any> => {
    let tableColumns = columns
      .filter(col => columnSettings[col.key])
      .map(col => {
        const column: any = {
          ...col,
          title: col.title,
          dataIndex: col.dataIndex,
          key: col.key,
          width: col.width,
          fixed: col.fixed
        };

        // 添加排序
        if (col.sorter) {
          column.sorter = (a: any, b: any) => {
            const aValue = a[col.dataIndex];
            const bValue = b[col.dataIndex];
            
            if (typeof aValue === 'number' && typeof bValue === 'number') {
              return aValue - bValue;
            }
            
            return String(aValue).localeCompare(String(bValue));
          };
        }

        // 添加筛选
        if (col.filters) {
          column.filters = col.filters;
          column.onFilter = (value: any, record: any) => record[col.dataIndex] === value;
        }

        // 自定义渲染
        if (col.render) {
          column.render = col.render;
        }

        return column;
      });

    // 添加操作列
    if (onEdit || onDelete || onView) {
      tableColumns.push({
        title: '操作',
        key: 'actions',
        width: 150,
        fixed: 'right',
        render: (_, record) => (
          <Space size="small">
            {onView && (
              <Tooltip title="查看">
                <Button
                  type="text"
                  size="small"
                  icon={<EyeOutlined />}
                  onClick={() => onView(record)}
                />
              </Tooltip>
            )}
            {onEdit && (
              <Tooltip title="编辑">
                <Button
                  type="text"
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => onEdit(record)}
                />
              </Tooltip>
            )}
            {onDelete && (
              <Popconfirm
                title="确定要删除这条记录吗？"
                onConfirm={() => onDelete(record)}
                okText="确定"
                cancelText="取消"
              >
                <Tooltip title="删除">
                  <Button
                    type="text"
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                  />
                </Tooltip>
              </Popconfirm>
            )}
          </Space>
        )
      });
    }

    return tableColumns;
  };

  // 生成筛选表单
  const generateFilterForm = () => {
    return filterableFields.map(field => {
      const column = columns.find(col => col.dataIndex === field);
      if (!column) return null;

      // 根据列类型生成不同的表单项
      if (column.filters) {
        return (
          <Col span={12} key={field}>
            <Form.Item name={field} label={column.title}>
              <Select mode="multiple" placeholder={`选择${column.title}`} allowClear>
                {column.filters.map(filter => (
                  <Option key={filter.value} value={filter.value}>
                    {filter.text}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        );
      }

      // 默认输入框
      return (
        <Col span={12} key={field}>
          <Form.Item name={field} label={column.title}>
            <Input placeholder={`输入${column.title}`} />
          </Form.Item>
        </Col>
      );
    });
  };

  // 生成列设置表单
  const generateColumnSettingsForm = () => {
    return columns.map(col => (
      <Col span={12} key={col.key}>
        <Form.Item name={col.key} valuePropName="checked">
          <Switch checkedChildren={col.title} unCheckedChildren={col.title} />
        </Form.Item>
      </Col>
    ));
  };

  return (
    <Card
      title={
        title && (
          <Row justify="space-between" align="middle">
            <Col>
              <Text strong>{title}</Text>
            </Col>
            <Col>
              <Space>
                {showAdd && onAdd && (
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={onAdd}
                  >
                    新增
                  </Button>
                )}
                {extra}
              </Space>
            </Col>
          </Row>
        )
      }
      className={className}
      style={style}
    >
      {/* 工具栏 */}
      {(showSearch || showFilter || showExport || showRefresh || showSettings) && (
        <Row gutter={16} style={{ marginBottom: 16 }}>
          {showSearch && (
            <Col flex="auto">
              <Search
                placeholder="搜索..."
                allowClear
                enterButton={<SearchOutlined />}
                onSearch={handleSearch}
                style={{ width: '100%' }}
              />
            </Col>
          )}
          {showFilter && (
            <Col>
              <Button
                icon={<FilterOutlined />}
                onClick={() => setFilterModalVisible(true)}
              >
                筛选
              </Button>
            </Col>
          )}
          {showExport && (
            <Col>
              <Dropdown menu={{ items: exportMenu }} placement="bottomRight">
                <Button icon={<ExportOutlined />}>
                  导出 <DownOutlined />
                </Button>
              </Dropdown>
            </Col>
          )}
          {showRefresh && (
            <Col>
              <Button
                icon={<ReloadOutlined />}
                onClick={onRefresh || (() => window.location.reload())}
              >
                刷新
              </Button>
            </Col>
          )}
          {showSettings && (
            <Col>
              <Dropdown menu={{ items: settingsMenu }} placement="bottomRight">
                <Button icon={<SettingOutlined />}>
                  设置 <DownOutlined />
                </Button>
              </Dropdown>
            </Col>
          )}
        </Row>
      )}

      {/* 表格 */}
      <Table
        ref={tableRef}
        columns={generateTableColumns()}
        dataSource={dataSource}
        loading={loading}
        rowKey={rowKey}
        pagination={pagination}
        scroll={scroll}
        size={size}
        bordered={bordered}
        showHeader={showHeader}
        rowSelection={
          showSelection
            ? {
                selectedRowKeys,
                onChange: handleRowSelect,
              }
            : undefined
        }
        onRow={(record, index) => ({
          onClick: () => onRowClick && onRowClick(record, index || 0),
          ...onRow?.(record, index)
        })}
      />

      {/* 筛选弹窗 */}
      <Modal
        title="筛选"
        open={filterModalVisible}
        onCancel={() => setFilterModalVisible(false)}
        onOk={handleFilter}
        width={800}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            {generateFilterForm()}
          </Row>
          <Row>
            <Col span={24} style={{ textAlign: 'right' }}>
              <Space>
                <Button onClick={handleResetFilter}>重置</Button>
                <Button onClick={() => setFilterModalVisible(false)}>取消</Button>
                <Button type="primary" onClick={handleFilter}>确定</Button>
              </Space>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* 列设置弹窗 */}
      <Modal
        title="列设置"
        open={settingsModalVisible}
        onCancel={() => setSettingsModalVisible(false)}
        onOk={() => {
          form.validateFields().then(values => {
            setColumnSettings(values);
            setSettingsModalVisible(false);
          });
        }}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={columnSettings}
        >
          <Row gutter={16}>
            {generateColumnSettingsForm()}
          </Row>
        </Form>
      </Modal>
    </Card>
  );
};

export default DataTable;