import React, { useState } from 'react';
import { ChevronDownIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { Task } from '@/types';
import clsx from 'clsx';

interface TaskTreeProps {
  tasks: Task[];
  onTaskSelect?: (task: Task) => void;
  onTaskExpand?: (taskId: string) => void;
  selectedTaskId?: string;
  expandedTasks?: Set<string>;
}

export const TaskTree: React.FC<TaskTreeProps> = ({
  tasks,
  onTaskSelect,
  onTaskExpand,
  selectedTaskId,
  expandedTasks = new Set()
}) => {
  const [localExpandedTasks, setLocalExpandedTasks] = useState<Set<string>>(expandedTasks);

  const toggleTaskExpansion = (taskId: string) => {
    const newExpandedTasks = new Set(localExpandedTasks);
    if (newExpandedTasks.has(taskId)) {
      newExpandedTasks.delete(taskId);
    } else {
      newExpandedTasks.add(taskId);
    }
    setLocalExpandedTasks(newExpandedTasks);
    onTaskExpand?.(taskId);
  };

  const renderTaskNode = (task: Task, level: number = 0) => {
    const hasChildren = task.children && task.children.length > 0;
    const isExpanded = localExpandedTasks.has(task.id);
    const isSelected = selectedTaskId === task.id;
    
    const priorityColors = {
      high: 'text-red-600 bg-red-50',
      medium: 'text-yellow-600 bg-yellow-50', 
      low: 'text-green-600 bg-green-50'
    };

    const statusColors = {
      pending: 'bg-gray-100 text-gray-800',
      in_progress: 'bg-blue-100 text-blue-800',
      awaiting_approval: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };

    return (
      <div key={task.id} className="select-none">
        <div
          className={clsx(
            'flex items-center py-2 px-3 rounded-lg cursor-pointer transition-all duration-200 hover:bg-gray-50',
            isSelected && 'bg-blue-50 border-l-4 border-blue-500',
            level > 0 && 'ml-6 border-l-2 border-gray-100'
          )}
          style={{ marginLeft: `${level * 24}px` }}
          onClick={() => onTaskSelect?.(task)}
        >
          {/* 展开/收起图标 */}
          <div className="w-5 h-5 flex items-center justify-center mr-2">
            {hasChildren ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleTaskExpansion(task.id);
                }}
                className="p-0.5 hover:bg-gray-200 rounded"
              >
                {isExpanded ? (
                  <ChevronDownIcon className="w-4 h-4 text-gray-600" />
                ) : (
                  <ChevronRightIcon className="w-4 h-4 text-gray-600" />
                )}
              </button>
            ) : (
              <div className="w-4 h-4" />
            )}
          </div>

          {/* 任务信息 */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className={clsx(
                'text-sm font-medium truncate',
                isSelected ? 'text-blue-700' : 'text-gray-900'
              )}>
                {task.name}
              </h4>
              
              {/* 优先级标签 */}
              <span className={clsx(
                'px-2 py-0.5 text-xs font-medium rounded-full',
                priorityColors[task.priority]
              )}>
                {task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低'}
              </span>
              
              {/* 状态标签 */}
              <span className={clsx(
                'px-2 py-0.5 text-xs font-medium rounded-full',
                statusColors[task.status]
              )}>
                {task.status === 'pending' && '待执行'}
                {task.status === 'in_progress' && '进行中'}
                {task.status === 'awaiting_approval' && '待验收'}
                {task.status === 'completed' && '已完成'}
                {task.status === 'cancelled' && '已取消'}
              </span>
            </div>
            
            {/* 任务描述 */}
            {task.description && (
              <p className="text-xs text-gray-600 mt-1 truncate">
                {task.description}
              </p>
            )}
            
            {/* 进度信息 */}
            <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
              <span>预估: {task.estimated_duration}h</span>
              <span>实际: {task.actual_duration}h</span>
              {task.deliverables && (
                <span className="truncate max-w-xs" title={task.deliverables}>
                  交付物: {task.deliverables}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 子任务 */}
        {hasChildren && isExpanded && (
          <div className="mt-1">
            {task.children!.map(childTask => 
              renderTaskNode(childTask, level + 1)
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="p-4 border-b">
        <h3 className="text-lg font-semibold text-gray-900">项目任务结构</h3>
        <p className="text-sm text-gray-600 mt-1">
          点击任务查看详情和推荐工具
        </p>
      </div>
      
      <div className="p-4 max-h-96 overflow-y-auto">
        {tasks.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>暂无任务</p>
            <p className="text-sm mt-1">使用AI分解创建任务结构</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.map(task => renderTaskNode(task))}
          </div>
        )}
      </div>
    </div>
  );
};