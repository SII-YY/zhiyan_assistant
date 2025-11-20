export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  user_id: string;
  status: 'active' | 'completed' | 'archived';
  created_at: string;
  updated_at: string;
  tasks?: Task[];
}

export interface Task {
  id: string;
  project_id: string;
  name: string;
  description?: string;
  level: number;
  parent_id?: string;
  estimated_duration: number;
  actual_duration: number;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'awaiting_approval' | 'completed' | 'cancelled';
  deliverables?: string;
  created_at: string;
  updated_at: string;
  children?: Task[];
  schedules?: Schedule[];
}

export interface Schedule {
  id: string;
  task_id: string;
  project_id: string;
  start_time: string;
  end_time: string;
  time_status: 'future' | 'in_progress' | 'expired';
  execution_status: 'pending' | 'completed' | 'skipped';
  color: string;
  actual_duration?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Tool {
  id: string;
  name: string;
  description: string;
  url: string;
  tags: string[];
  category: string;
  icon?: string;
  created_at: string;
}

export interface ToolRecommendation {
  task_id: string;
  tools: Tool[];
  confidence: number;
}

export interface VersionSnapshot {
  id: string;
  schedule_id: string;
  task_id: string;
  files: FileInfo[];
  ai_summary?: string;
  user_notes?: string;
  created_at: string;
}

export interface FileInfo {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
}

export interface TimeRules {
  available_days: number[];
  available_hours: Record<string, string>;
  max_hours_per_day: number;
}

export interface AIPromptRequest {
  type: 'task_decomposition' | 'tool_recommendation' | 'work_summary' | 'smart_schedule';
  content: string;
  context?: Record<string, any>;
}

export interface AIPromptResponse {
  success: boolean;
  data: any;
  error?: string;
  tokens_used?: number;
}

export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}