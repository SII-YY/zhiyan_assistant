import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Form, Input, Button, Card, Typography, message, Divider } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import { register } from '../store/slices/authSlice'
import './AuthPages.css'

const { Title, Text } = Typography

interface RegisterForm {
  name: string
  email: string
  password: string
  confirmPassword: string
}

const RegisterPage: React.FC = () => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { isLoading } = useAppSelector(state => state.auth)

  const onFinish = async (values: RegisterForm) => {
    setLoading(true)
    const result = await dispatch(register({ 
      username: values.name,
      email: values.email, 
      password: values.password 
    }))
    
    if (register.fulfilled.match(result)) {
      message.success('注册成功，请登录您的账户')
      navigate('/login')
    } else {
      message.error(result.error?.message || '注册失败')
    }
    
    setLoading(false)
  }

  return (
    <div className="auth-container">
      <Card className="auth-card">
        <div className="auth-header">
          <Title level={2}>注册</Title>
          <Text type="secondary">创建您的智言助手账户</Text>
        </div>
        
        <Form
          form={form}
          name="register"
          onFinish={onFinish}
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="name"
            label="姓名"
            rules={[{ required: true, message: '请输入您的姓名' }]}
          >
            <Input 
              prefix={<UserOutlined />} 
              placeholder="您的姓名" 
            />
          </Form.Item>

          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入您的邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' }
            ]}
          >
            <Input 
              prefix={<MailOutlined />} 
              placeholder="您的邮箱" 
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="密码"
            rules={[
              { required: true, message: '请输入您的密码' },
              { min: 6, message: '密码至少需要6个字符' }
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="您的密码"
            />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label="确认密码"
            dependencies={['password']}
            rules={[
              { required: true, message: '请确认您的密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve()
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'))
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="再次输入您的密码"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
            >
              注册
            </Button>
          </Form.Item>
        </Form>
        
        <Divider />
        
        <div className="auth-footer">
          <Text>
            已有账户？ <Link to="/login">立即登录</Link>
          </Text>
        </div>
      </Card>
    </div>
  )
}

export default RegisterPage