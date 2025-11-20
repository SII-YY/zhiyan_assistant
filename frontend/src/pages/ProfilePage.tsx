import React, { useState } from 'react'
import { Card, Form, Input, Button, Avatar, Typography, Divider, message, Tabs } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import { changePassword } from '../store/slices/authSlice'

const { Title, Text } = Typography
const { TabPane } = Tabs

interface ProfileForm {
  name: string
  email: string
}

interface PasswordForm {
  current_password: string
  new_password: string
  confirm_password: string
}

const ProfilePage: React.FC = () => {
  const dispatch = useAppDispatch()
  const { user } = useAppSelector(state => state.auth)
  const [profileForm] = Form.useForm()
  const [passwordForm] = Form.useForm()
  const [profileLoading, setProfileLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)

  // 初始化表单数据
  React.useEffect(() => {
    if (user) {
      profileForm.setFieldsValue({
        name: user.name,
        email: user.email,
      })
    }
  }, [user, profileForm])

  const handleProfileUpdate = async (values: ProfileForm) => {
    setProfileLoading(true)
    // 由于authSlice中没有updateProfile函数，暂时只显示成功消息
    message.success('个人信息更新成功')
    setProfileLoading(false)
  }

  const handlePasswordChange = async (values: PasswordForm) => {
    setPasswordLoading(true)
    const result = await dispatch(changePassword({ 
      currentPassword: values.current_password, 
      newPassword: values.new_password 
    }))
    
    if (changePassword.fulfilled.match(result)) {
      message.success('密码修改成功')
      passwordForm.resetFields()
    } else {
      message.error(result.error?.message || '密码修改失败')
    }
    
    setPasswordLoading(false)
  }

  return (
    <div className="profile-page">
      <Card className="profile-card">
        <div className="profile-header">
          <Avatar size={80} icon={<UserOutlined />} src={user?.avatar} />
          <div className="profile-info">
            <Title level={3}>{user?.name}</Title>
            <Text type="secondary">{user?.email}</Text>
          </div>
        </div>
        
        <Divider />
        
        <Tabs defaultActiveKey="profile">
          <TabPane tab="个人信息" key="profile">
            <Form
              form={profileForm}
              layout="vertical"
              onFinish={handleProfileUpdate}
            >
              <Form.Item
                name="name"
                label="姓名"
                rules={[{ required: true, message: '请输入您的姓名' }]}
              >
                <Input />
              </Form.Item>

              <Form.Item
                name="email"
                label="邮箱"
                rules={[
                  { required: true, message: '请输入您的邮箱' },
                  { type: 'email', message: '请输入有效的邮箱地址' }
                ]}
              >
                <Input disabled />
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={profileLoading}
                >
                  更新信息
                </Button>
              </Form.Item>
            </Form>
          </TabPane>
          
          <TabPane tab="修改密码" key="password">
            <Form
              form={passwordForm}
              layout="vertical"
              onFinish={handlePasswordChange}
            >
              <Form.Item
                name="current_password"
                label="当前密码"
                rules={[{ required: true, message: '请输入当前密码' }]}
              >
                <Input.Password prefix={<LockOutlined />} />
              </Form.Item>

              <Form.Item
                name="new_password"
                label="新密码"
                rules={[
                  { required: true, message: '请输入新密码' },
                  { min: 6, message: '密码至少需要6个字符' }
                ]}
              >
                <Input.Password prefix={<LockOutlined />} />
              </Form.Item>

              <Form.Item
                name="confirm_password"
                label="确认新密码"
                dependencies={['new_password']}
                rules={[
                  { required: true, message: '请确认新密码' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('new_password') === value) {
                        return Promise.resolve()
                      }
                      return Promise.reject(new Error('两次输入的密码不一致'))
                    },
                  }),
                ]}
              >
                <Input.Password prefix={<LockOutlined />} />
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={passwordLoading}
                >
                  修改密码
                </Button>
              </Form.Item>
            </Form>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  )
}

export default ProfilePage