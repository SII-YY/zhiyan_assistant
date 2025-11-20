import React, { useEffect, useState } from 'react'
import { 
  Form, 
  Input, 
  Select, 
  DatePicker, 
  Button, 
  Space, 
  message,
  Row,
  Col,
  Tag
} from 'antd'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import { createTask, updateTask } from '../store/slices/tasksSlice'
import { fetchProjects } from '../store/slices/projectsSlice'
import type { Task, CreateTaskRequest, UpdateTaskRequest } from '../services/tasksApi'

const { Option } = Select
const { TextArea } = Input

interface TaskFormProps {
  task?: Task
  projectId?: string
  onSuccess?: () => void
  onCancel?: () => void
}

const TaskForm: React.FC<TaskFormProps> = ({ task, projectId, onSuccess, onCancel }) => {
  const [form] = Form.useForm()
  const dispatch = useAppDispatch()
  const { isLoading } = useAppSelector(state => state.tasks)
  const { projects } = useAppSelector(state => state.projects)
  const [tags, setTags] = useState<string[]>([])
  const [inputTag, setInputTag] = useState('')

  useEffect(() => {
    dispatch(fetchProjects({}))
  }, [dispatch])

  useEffect(() => {
    if (task) {
      form.setFieldsValue({
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        due_date: task.due_date ? new Date(task.due_date) : null,
        project_id: task.project_id,
        parent_id: task.parent_id
      })
      setTags(task.tags || [])
    } else {
      form.resetFields()
      form.setFieldsValue({
        project_id: projectId
      })
      setTags([])
    }
  }, [task, form, projectId])

  const handleSubmit = async (values: any) => {
    try {
      const requestData: CreateTaskRequest | UpdateTaskRequest = {
        title: values.title,
        description: values.description,
        status: values.status,
        priority: values.priority,
        due_date: values.due_date,
        project_id: task?.project_id || projectId,
        parent_id: values.parent_id,
        tags
      }

      let result
      if (task) {
        result = await dispatch(updateTask({ taskId: task.id, taskData: requestData }))
        if (updateTask.fulfilled.match(result)) {
          message.success('任务更新成功')
          if (onSuccess) onSuccess()
        }
      } else {
        result = await dispatch(createTask(requestData))
        if (createTask.fulfilled.match(result)) {
          message.success('任务创建成功')
          if (onSuccess) onSuccess()
        }
      }
    } catch (error) {
      // 错误已在store中处理
    }
  }

  const handleAddTag = () => {
    if (inputTag && !tags.includes(inputTag)) {
      setTags([...tags, inputTag])
      setInputTag('')
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove))
  }

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
    >
      <Row gutter={16}>
        <Col span={24}>
          <Form.Item
            name="title"
            label="任务标题"
            rules={[{ required: true, message: '请输入任务标题' }]}
          >
            <Input placeholder="输入任务标题" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={24}>
          <Form.Item
            name="description"
            label="任务描述"
          >
            <TextArea 
              rows={4} 
              placeholder="输入任务描述" 
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="status"
            label="任务状态"
            initialValue="todo"
          >
            <Select>
              <Option value="todo">待办</Option>
              <Option value="in_progress">进行中</Option>
              <Option value="completed">已完成</Option>
              <Option value="cancelled">已取消</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="priority"
            label="优先级"
            initialValue="medium"
          >
            <Select>
              <Option value="low">低</Option>
              <Option value="medium">中</Option>
              <Option value="high">高</Option>
            </Select>
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="due_date"
            label="截止日期"
          >
            <DatePicker 
              style={{ width: '100%' }} 
              format="YYYY-MM-DD"
            />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="project_id"
            label="所属项目"
          >
            <Select 
              placeholder="选择项目" 
              allowClear
              disabled={!!projectId}
            >
              {projects.map((project: any) => (
                <Option key={project.id} value={project.id}>
                  {project.name}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={24}>
          <Form.Item label="标签">
            <div style={{ marginBottom: 8 }}>
              <Space.Compact style={{ width: '100%' }}>
                <Input
                  placeholder="输入标签"
                  value={inputTag}
                  onChange={(e) => setInputTag(e.target.value)}
                  onPressEnter={handleAddTag}
                />
                <Button type="primary" onClick={handleAddTag}>
                  添加
                </Button>
              </Space.Compact>
            </div>
            <div>
              {tags.map(tag => (
                <Tag 
                  key={tag} 
                  closable 
                  onClose={() => handleRemoveTag(tag)}
                  style={{ marginBottom: 8 }}
                >
                  {tag}
                </Tag>
              ))}
            </div>
          </Form.Item>
        </Col>
      </Row>

      <Form.Item>
        <Space>
          <Button type="primary" htmlType="submit" loading={isLoading}>
            {task ? '更新任务' : '创建任务'}
          </Button>
          <Button onClick={onCancel}>
            取消
          </Button>
        </Space>
      </Form.Item>
    </Form>
  )
}

export default TaskForm