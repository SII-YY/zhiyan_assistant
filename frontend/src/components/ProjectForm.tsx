import React, { useEffect } from 'react'
import { Form, Input, DatePicker, Button, Select, message } from 'antd'
import { Project, CreateProjectRequest, UpdateProjectRequest } from '../services/projectsApi'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import { createProject, updateProject } from '../store/slices/projectsSlice'
import dayjs from 'dayjs'

const { TextArea } = Input
const { Option } = Select

interface ProjectFormProps {
  project?: Project | null
  onSuccess: () => void
  onCancel: () => void
}

const ProjectForm: React.FC<ProjectFormProps> = ({ project, onSuccess, onCancel }) => {
  const [form] = Form.useForm()
  const dispatch = useAppDispatch()
  const { isLoading } = useAppSelector(state => state.projects)

  useEffect(() => {
    if (project) {
      form.setFieldsValue({
        name: project.name,
        description: project.description,
        status: project.status,
        start_date: project.start_date ? dayjs(project.start_date) : null,
        end_date: project.end_date ? dayjs(project.end_date) : null,
      })
    } else {
      form.resetFields()
    }
  }, [project, form])

  const handleSubmit = async (values: any) => {
    try {
      const formData = {
        ...values,
        start_date: values.start_date ? values.start_date.format('YYYY-MM-DD') : undefined,
        end_date: values.end_date ? values.end_date.format('YYYY-MM-DD') : undefined,
      }

      let result
      if (project) {
        // 更新项目
        result = await dispatch(updateProject({ id: project.id, projectData: formData as UpdateProjectRequest }))
      } else {
        // 创建项目
        const { status, ...createData } = formData
        result = await dispatch(createProject(createData as CreateProjectRequest))
      }

      if (updateProject.fulfilled.match(result) || createProject.fulfilled.match(result)) {
        message.success(project ? '项目更新成功' : '项目创建成功')
        onSuccess()
      } else {
        message.error(result.error?.message || '操作失败')
      }
    } catch (error) {
      message.error('操作失败，请重试')
    }
  }

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
    >
      <Form.Item
        name="name"
        label="项目名称"
        rules={[{ required: true, message: '请输入项目名称' }]}
      >
        <Input placeholder="请输入项目名称" />
      </Form.Item>

      <Form.Item
        name="description"
        label="项目描述"
      >
        <TextArea
          rows={4}
          placeholder="请输入项目描述"
        />
      </Form.Item>

      {project && (
        <Form.Item
          name="status"
          label="项目状态"
          rules={[{ required: true, message: '请选择项目状态' }]}
        >
          <Select placeholder="请选择项目状态">
            <Option value="active">进行中</Option>
            <Option value="completed">已完成</Option>
            <Option value="archived">已归档</Option>
          </Select>
        </Form.Item>
      )}

      <Form.Item
        name="start_date"
        label="开始日期"
      >
        <DatePicker
          style={{ width: '100%' }}
          placeholder="请选择开始日期"
          format="YYYY-MM-DD"
        />
      </Form.Item>

      <Form.Item
        name="end_date"
        label="结束日期"
      >
        <DatePicker
          style={{ width: '100%' }}
          placeholder="请选择结束日期"
          format="YYYY-MM-DD"
        />
      </Form.Item>

      <Form.Item style={{ marginTop: 24, textAlign: 'right' }}>
        <Button style={{ marginRight: 8 }} onClick={onCancel}>
          取消
        </Button>
        <Button type="primary" htmlType="submit" loading={isLoading}>
          {project ? '更新' : '创建'}
        </Button>
      </Form.Item>
    </Form>
  )
}

export default ProjectForm