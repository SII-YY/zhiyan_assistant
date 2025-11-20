import React, { useState } from 'react';
import { Form, Input, Button } from 'antd';

const { TextArea } = Input;

interface CommentFormProps {
  onSubmit: (content: string) => void;
}

const CommentForm: React.FC<CommentFormProps> = ({ onSubmit }) => {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (values: { content: string }) => {
    try {
      setSubmitting(true);
      await onSubmit(values.content);
      form.resetFields();
    } catch (error) {
      console.error('评论提交失败:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form
      form={form}
      onFinish={handleSubmit}
      layout="vertical"
    >
      <Form.Item
        name="content"
        label="添加评论"
        rules={[{ required: true, message: '请输入评论内容' }]}
      >
        <TextArea
          rows={3}
          placeholder="输入你的评论..."
          maxLength={500}
          showCount
        />
      </Form.Item>
      <Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          loading={submitting}
        >
          发表评论
        </Button>
      </Form.Item>
    </Form>
  );
};

export default CommentForm;