import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Form,
  Input,
  Button,
  Switch,
  Select,
  Slider,
  Divider,
  Tabs,
  List,
  Space,
  message,
  Modal,
  Upload,
  ColorPicker,
  Radio,
  DatePicker,
  TimePicker,
  Tooltip,
  Popconfirm,
  Alert
} from 'antd';
import {
  UserOutlined,
  SettingOutlined,
  SafetyOutlined,
  BellOutlined,
  GlobalOutlined,
  BgColorsOutlined,
  LockOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  SaveOutlined,
  ReloadOutlined,
  UploadOutlined,
  DownloadOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined,
  MailOutlined,
  PhoneOutlined,
  WechatOutlined,
  QqOutlined,
  GithubOutlined,
  TwitterOutlined,
  WeiboOutlined
} from '@ant-design/icons';
import type { Color } from 'antd/es/color-picker';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;
const { TextArea } = Input;

// 系统设置接口
interface SystemSettings {
  siteName: string;
  siteDescription: string;
  siteLogo: string;
  siteFavicon: string;
  themeColor: string;
  primaryColor: string;
  language: string;
  timezone: string;
  dateFormat: string;
  timeFormat: string;
  enableRegistration: boolean;
  enableEmailVerification: boolean;
  enableSmsVerification: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  maxUploadSize: number;
  allowedFileTypes: string[];
  sessionTimeout: number;
  enableTwoFactorAuth: boolean;
  passwordMinLength: number;
  passwordRequireUppercase: boolean;
  passwordRequireLowercase: boolean;
  passwordRequireNumbers: boolean;
  passwordRequireSymbols: boolean;
  emailProvider: string;
  smtpHost: string;
  smtpPort: number;
  smtpUsername: string;
  smtpPassword: string;
  smtpEncryption: string;
  smsProvider: string;
  smsApiKey: string;
  smsApiSecret: string;
  storageProvider: string;
  storageEndpoint: string;
  storageBucket: string;
  storageRegion: string;
  storageAccessKey: string;
  storageSecretKey: string;
  backupEnabled: boolean;
  backupFrequency: string;
  backupRetention: number;
  logLevel: string;
  enableAuditLog: boolean;
  analyticsEnabled: boolean;
  analyticsProvider: string;
  analyticsTrackingId: string;
}

const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState<SystemSettings>({
    siteName: '智研助手',
    siteDescription: '智能研究助手平台',
    siteLogo: '',
    siteFavicon: '',
    themeColor: '#1890ff',
    primaryColor: '#1890ff',
    language: 'zh-CN',
    timezone: 'Asia/Shanghai',
    dateFormat: 'YYYY-MM-DD',
    timeFormat: 'HH:mm:ss',
    enableRegistration: true,
    enableEmailVerification: true,
    enableSmsVerification: false,
    maintenanceMode: false,
    maintenanceMessage: '系统正在维护中，请稍后再试',
    maxUploadSize: 10,
    allowedFileTypes: ['jpg', 'jpeg', 'png', 'gif', 'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'zip', 'rar'],
    sessionTimeout: 24,
    enableTwoFactorAuth: false,
    passwordMinLength: 8,
    passwordRequireUppercase: true,
    passwordRequireLowercase: true,
    passwordRequireNumbers: true,
    passwordRequireSymbols: false,
    emailProvider: 'smtp',
    smtpHost: 'smtp.example.com',
    smtpPort: 587,
    smtpUsername: '',
    smtpPassword: '',
    smtpEncryption: 'tls',
    smsProvider: 'aliyun',
    smsApiKey: '',
    smsApiSecret: '',
    storageProvider: 'local',
    storageEndpoint: '',
    storageBucket: '',
    storageRegion: '',
    storageAccessKey: '',
    storageSecretKey: '',
    backupEnabled: true,
    backupFrequency: 'daily',
    backupRetention: 30,
    logLevel: 'info',
    enableAuditLog: true,
    analyticsEnabled: true,
    analyticsProvider: 'google',
    analyticsTrackingId: ''
  });

  const [loading, setLoading] = useState(false);
  const [testEmailVisible, setTestEmailVisible] = useState(false);
  const [testEmailForm] = Form.useForm();
  const [testSmsVisible, setTestSmsVisible] = useState(false);
  const [testSmsForm] = Form.useForm();
  const [resetSettingsVisible, setResetSettingsVisible] = useState(false);

  // 处理设置更新
  const handleUpdateSettings = (section: string, values: any) => {
    setLoading(true);
    // 这里应该调用API更新设置
    setTimeout(() => {
      setSettings({
        ...settings,
        ...values
      });
      setLoading(false);
      message.success('设置已更新');
    }, 1000);
  };

  // 处理主题颜色更改
  const handleThemeColorChange = (color: Color) => {
    setSettings({
      ...settings,
      themeColor: color.toHexString()
    });
  };

  // 处理主色调更改
  const handlePrimaryColorChange = (color: Color) => {
    setSettings({
      ...settings,
      primaryColor: color.toHexString()
    });
  };

  // 测试邮件发送
  const handleTestEmail = () => {
    testEmailForm.validateFields().then(values => {
      setLoading(true);
      // 这里应该调用API测试邮件发送
      setTimeout(() => {
        setLoading(false);
        setTestEmailVisible(false);
        message.success('测试邮件已发送');
      }, 1000);
    });
  };

  // 测试短信发送
  const handleTestSms = () => {
    testSmsForm.validateFields().then(values => {
      setLoading(true);
      // 这里应该调用API测试短信发送
      setTimeout(() => {
        setLoading(false);
        setTestSmsVisible(false);
        message.success('测试短信已发送');
      }, 1000);
    });
  };

  // 重置设置
  const handleResetSettings = () => {
    setLoading(true);
    // 这里应该调用API重置设置
    setTimeout(() => {
      setLoading(false);
      setResetSettingsVisible(false);
      message.success('设置已重置为默认值');
    }, 1000);
  };

  // 导出设置
  const handleExportSettings = () => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `settings_${dayjs().format('YYYY-MM-DD')}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // 导入设置
  const handleImportSettings = (file: any) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedSettings = JSON.parse(e.target?.result as string);
        setSettings({
          ...settings,
          ...importedSettings
        });
        message.success('设置已导入');
      } catch (error) {
        message.error('导入失败，请检查文件格式');
      }
    };
    reader.readAsText(file);
    return false;
  };

  // 渲染常规设置
  const renderGeneralSettings = () => (
    <Form
      layout="vertical"
      initialValues={settings}
      onFinish={(values) => handleUpdateSettings('general', values)}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Form.Item label="站点名称" name="siteName" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="站点描述" name="siteDescription">
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="语言" name="language">
            <Select>
              <Option value="zh-CN">中文简体</Option>
              <Option value="zh-TW">中文繁体</Option>
              <Option value="en-US">English</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="时区" name="timezone">
            <Select>
              <Option value="Asia/Shanghai">Asia/Shanghai</Option>
              <Option value="Asia/Tokyo">Asia/Tokyo</Option>
              <Option value="America/New_York">America/New_York</Option>
              <Option value="Europe/London">Europe/London</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="日期格式" name="dateFormat">
            <Select>
              <Option value="YYYY-MM-DD">YYYY-MM-DD</Option>
              <Option value="DD/MM/YYYY">DD/MM/YYYY</Option>
              <Option value="MM/DD/YYYY">MM/DD/YYYY</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="时间格式" name="timeFormat">
            <Select>
              <Option value="HH:mm:ss">24小时制</Option>
              <Option value="hh:mm:ss A">12小时制</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="会话超时(小时)" name="sessionTimeout">
            <Slider min={1} max={168} marks={{ 1: '1小时', 24: '1天', 168: '7天' }} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="最大上传大小(MB)" name="maxUploadSize">
            <Slider min={1} max={100} marks={{ 1: '1MB', 10: '10MB', 50: '50MB', 100: '100MB' }} />
          </Form.Item>
        </Col>
        <Col xs={24}>
          <Form.Item label="允许的文件类型" name="allowedFileTypes">
            <Select mode="tags" placeholder="选择或输入文件类型">
              <Option value="jpg">JPG</Option>
              <Option value="jpeg">JPEG</Option>
              <Option value="png">PNG</Option>
              <Option value="gif">GIF</Option>
              <Option value="pdf">PDF</Option>
              <Option value="doc">DOC</Option>
              <Option value="docx">DOCX</Option>
              <Option value="xls">XLS</Option>
              <Option value="xlsx">XLSX</Option>
              <Option value="ppt">PPT</Option>
              <Option value="pptx">PPTX</Option>
              <Option value="txt">TXT</Option>
              <Option value="zip">ZIP</Option>
              <Option value="rar">RAR</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col xs={24} md={8}>
          <Form.Item label="启用注册" name="enableRegistration" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
        <Col xs={24} md={8}>
          <Form.Item label="启用邮箱验证" name="enableEmailVerification" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
        <Col xs={24} md={8}>
          <Form.Item label="启用短信验证" name="enableSmsVerification" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="维护模式" name="maintenanceMode" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="维护消息" name="maintenanceMessage">
            <TextArea rows={2} />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item>
        <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
          保存设置
        </Button>
      </Form.Item>
    </Form>
  );

  // 渲染外观设置
  const renderAppearanceSettings = () => (
    <Form
      layout="vertical"
      initialValues={settings}
      onFinish={(values) => handleUpdateSettings('appearance', values)}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Form.Item label="主题颜色">
            <ColorPicker value={settings.themeColor} onChange={handleThemeColorChange} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="主色调">
            <ColorPicker value={settings.primaryColor} onChange={handlePrimaryColorChange} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="站点Logo">
            <Upload
              name="logo"
              listType="picture-card"
              className="logo-uploader"
              showUploadList={false}
              action="/api/upload"
              beforeUpload={() => false}
            >
              {settings.siteLogo ? (
                <img src={settings.siteLogo} alt="logo" style={{ width: '100%' }} />
              ) : (
                <div>
                  <PlusOutlined />
                  <div style={{ marginTop: 8 }}>上传Logo</div>
                </div>
              )}
            </Upload>
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="站点图标">
            <Upload
              name="favicon"
              listType="picture-card"
              className="favicon-uploader"
              showUploadList={false}
              action="/api/upload"
              beforeUpload={() => false}
            >
              {settings.siteFavicon ? (
                <img src={settings.siteFavicon} alt="favicon" style={{ width: '100%' }} />
              ) : (
                <div>
                  <PlusOutlined />
                  <div style={{ marginTop: 8 }}>上传图标</div>
                </div>
              )}
            </Upload>
          </Form.Item>
        </Col>
      </Row>
      <Form.Item>
        <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
          保存设置
        </Button>
      </Form.Item>
    </Form>
  );

  // 渲染安全设置
  const renderSecuritySettings = () => (
    <Form
      layout="vertical"
      initialValues={settings}
      onFinish={(values) => handleUpdateSettings('security', values)}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Form.Item label="启用双因素认证" name="enableTwoFactorAuth" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="密码最小长度" name="passwordMinLength">
            <Slider min={6} max={20} />
          </Form.Item>
        </Col>
        <Col xs={24} md={6}>
          <Form.Item label="密码需要大写字母" name="passwordRequireUppercase" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
        <Col xs={24} md={6}>
          <Form.Item label="密码需要小写字母" name="passwordRequireLowercase" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
        <Col xs={24} md={6}>
          <Form.Item label="密码需要数字" name="passwordRequireNumbers" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
        <Col xs={24} md={6}>
          <Form.Item label="密码需要特殊字符" name="passwordRequireSymbols" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item>
        <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
          保存设置
        </Button>
      </Form.Item>
    </Form>
  );

  // 渲染邮件设置
  const renderEmailSettings = () => (
    <Form
      layout="vertical"
      initialValues={settings}
      onFinish={(values) => handleUpdateSettings('email', values)}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Form.Item label="邮件提供商" name="emailProvider">
            <Select>
              <Option value="smtp">SMTP</Option>
              <Option value="sendgrid">SendGrid</Option>
              <Option value="ses">Amazon SES</Option>
              <Option value="mailgun">Mailgun</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="SMTP主机" name="smtpHost">
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="SMTP端口" name="smtpPort">
            <Input type="number" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="SMTP用户名" name="smtpUsername">
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="SMTP密码" name="smtpPassword">
            <Input.Password />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="SMTP加密" name="smtpEncryption">
            <Radio.Group>
              <Radio value="none">无</Radio>
              <Radio value="ssl">SSL</Radio>
              <Radio value="tls">TLS</Radio>
            </Radio.Group>
          </Form.Item>
        </Col>
      </Row>
      <Form.Item>
        <Space>
          <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
            保存设置
          </Button>
          <Button onClick={() => setTestEmailVisible(true)} icon={<MailOutlined />}>
            测试邮件
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );

  // 渲染短信设置
  const renderSmsSettings = () => (
    <Form
      layout="vertical"
      initialValues={settings}
      onFinish={(values) => handleUpdateSettings('sms', values)}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Form.Item label="短信提供商" name="smsProvider">
            <Select>
              <Option value="aliyun">阿里云</Option>
              <Option value="tencent">腾讯云</Option>
              <Option value="twilio">Twilio</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="API Key" name="smsApiKey">
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="API Secret" name="smsApiSecret">
            <Input.Password />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item>
        <Space>
          <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
            保存设置
          </Button>
          <Button onClick={() => setTestSmsVisible(true)} icon={<PhoneOutlined />}>
            测试短信
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );

  // 渲染存储设置
  const renderStorageSettings = () => (
    <Form
      layout="vertical"
      initialValues={settings}
      onFinish={(values) => handleUpdateSettings('storage', values)}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Form.Item label="存储提供商" name="storageProvider">
            <Select>
              <Option value="local">本地存储</Option>
              <Option value="s3">Amazon S3</Option>
              <Option value="oss">阿里云OSS</Option>
              <Option value="cos">腾讯云COS</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="存储端点" name="storageEndpoint">
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="存储桶" name="storageBucket">
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="存储区域" name="storageRegion">
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="访问密钥" name="storageAccessKey">
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="密钥" name="storageSecretKey">
            <Input.Password />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item>
        <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
          保存设置
        </Button>
      </Form.Item>
    </Form>
  );

  // 渲染备份设置
  const renderBackupSettings = () => (
    <Form
      layout="vertical"
      initialValues={settings}
      onFinish={(values) => handleUpdateSettings('backup', values)}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Form.Item label="启用备份" name="backupEnabled" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="备份频率" name="backupFrequency">
            <Select>
              <Option value="hourly">每小时</Option>
              <Option value="daily">每天</Option>
              <Option value="weekly">每周</Option>
              <Option value="monthly">每月</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="备份保留天数" name="backupRetention">
            <Slider min={1} max={365} marks={{ 7: '7天', 30: '30天', 90: '90天', 365: '1年' }} />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item>
        <Space>
          <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
            保存设置
          </Button>
          <Button icon={<DownloadOutlined />}>
            下载备份
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );

  // 渲染日志设置
  const renderLogSettings = () => (
    <Form
      layout="vertical"
      initialValues={settings}
      onFinish={(values) => handleUpdateSettings('log', values)}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Form.Item label="日志级别" name="logLevel">
            <Select>
              <Option value="debug">Debug</Option>
              <Option value="info">Info</Option>
              <Option value="warning">Warning</Option>
              <Option value="error">Error</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="启用审计日志" name="enableAuditLog" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item>
        <Space>
          <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
            保存设置
          </Button>
          <Button icon={<DownloadOutlined />}>
            下载日志
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );

  // 渲染分析设置
  const renderAnalyticsSettings = () => (
    <Form
      layout="vertical"
      initialValues={settings}
      onFinish={(values) => handleUpdateSettings('analytics', values)}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Form.Item label="启用分析" name="analyticsEnabled" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="分析提供商" name="analyticsProvider">
            <Select>
              <Option value="google">Google Analytics</Option>
              <Option value="baidu">百度统计</Option>
              <Option value="custom">自定义</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="跟踪ID" name="analyticsTrackingId">
            <Input />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item>
        <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
          保存设置
        </Button>
      </Form.Item>
    </Form>
  );

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={2}>系统设置</Title>
        <Space>
          <Upload
            accept=".json"
            beforeUpload={handleImportSettings}
            showUploadList={false}
          >
            <Button icon={<UploadOutlined />}>导入设置</Button>
          </Upload>
          <Button icon={<DownloadOutlined />} onClick={handleExportSettings}>
            导出设置
          </Button>
          <Popconfirm
            title="确定要重置所有设置为默认值吗？"
            onConfirm={handleResetSettings}
            okText="确定"
            cancelText="取消"
          >
            <Button icon={<ReloadOutlined />} danger>
              重置设置
            </Button>
          </Popconfirm>
        </Space>
      </div>

      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <TabPane tab={<span><SettingOutlined />常规</span>} key="general">
          <Card>
            {renderGeneralSettings()}
          </Card>
        </TabPane>
        <TabPane tab={<span><BgColorsOutlined />外观</span>} key="appearance">
          <Card>
            {renderAppearanceSettings()}
          </Card>
        </TabPane>
        <TabPane tab={<span><SafetyOutlined />安全</span>} key="security">
          <Card>
            {renderSecuritySettings()}
          </Card>
        </TabPane>
        <TabPane tab={<span><MailOutlined />邮件</span>} key="email">
          <Card>
            {renderEmailSettings()}
          </Card>
        </TabPane>
        <TabPane tab={<span><PhoneOutlined />短信</span>} key="sms">
          <Card>
            {renderSmsSettings()}
          </Card>
        </TabPane>
        <TabPane tab={<span><GlobalOutlined />存储</span>} key="storage">
          <Card>
            {renderStorageSettings()}
          </Card>
        </TabPane>
        <TabPane tab={<span><DownloadOutlined />备份</span>} key="backup">
          <Card>
            {renderBackupSettings()}
          </Card>
        </TabPane>
        <TabPane tab={<span><InfoCircleOutlined />日志</span>} key="log">
          <Card>
            {renderLogSettings()}
          </Card>
        </TabPane>
        <TabPane tab={<span><BarChartOutlined />分析</span>} key="analytics">
          <Card>
            {renderAnalyticsSettings()}
          </Card>
        </TabPane>
      </Tabs>

      {/* 测试邮件弹窗 */}
      <Modal
        title="测试邮件发送"
        open={testEmailVisible}
        onCancel={() => setTestEmailVisible(false)}
        onOk={handleTestEmail}
        confirmLoading={loading}
      >
        <Form form={testEmailForm} layout="vertical">
          <Form.Item
            label="收件人邮箱"
            name="email"
            rules={[{ required: true, type: 'email', message: '请输入有效的邮箱地址' }]}
          >
            <Input prefix={<MailOutlined />} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 测试短信弹窗 */}
      <Modal
        title="测试短信发送"
        open={testSmsVisible}
        onCancel={() => setTestSmsVisible(false)}
        onOk={handleTestSms}
        confirmLoading={loading}
      >
        <Form form={testSmsForm} layout="vertical">
          <Form.Item
            label="收件人手机号"
            name="phone"
            rules={[{ required: true, message: '请输入手机号' }]}
          >
            <Input prefix={<PhoneOutlined />} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SettingsPage;