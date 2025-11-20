import React from 'react';
import { ExternalLinkIcon, StarIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import { Tool } from '@/types';
import clsx from 'clsx';

interface ToolCardProps {
  tool: Tool;
  onSelect?: (tool: Tool) => void;
  selected?: boolean;
  confidence?: number;
  isFavorite?: boolean;
  onToggleFavorite?: (toolId: string) => void;
}

const categoryIcons: Record<string, React.ReactNode> = {
  literature: '📚',
  coding: '💻', 
  data: '📊',
  writing: '✍️',
  presentation: '📽️',
  collaboration: '🤝',
  analysis: '🔬',
  design: '🎨',
  default: '🔧'
};

const categoryColors: Record<string, string> = {
  literature: 'bg-purple-100 text-purple-800 border-purple-200',
  coding: 'bg-blue-100 text-blue-800 border-blue-200',
  data: 'bg-green-100 text-green-800 border-green-200',
  writing: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  presentation: 'bg-pink-100 text-pink-800 border-pink-200',
  collaboration: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  analysis: 'bg-red-100 text-red-800 border-red-200',
  design: 'bg-orange-100 text-orange-800 border-orange-200',
  default: 'bg-gray-100 text-gray-800 border-gray-200'
};

export const ToolCard: React.FC<ToolCardProps> = ({
  tool,
  onSelect,
  selected = false,
  confidence,
  isFavorite = false,
  onToggleFavorite
}) => {
  const categoryIcon = categoryIcons[tool.category] || categoryIcons.default;
  const categoryColorClass = categoryColors[tool.category] || categoryColors.default;

  const handleVisit = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(tool.url, '_blank', 'noopener,noreferrer');
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite?.(tool.id);
  };

  return (
    <div 
      className={clsx(
        'bg-white rounded-lg shadow-sm border-2 p-4 transition-all duration-200 hover:shadow-md cursor-pointer',
        selected 
          ? 'border-blue-300 bg-blue-50' 
          : 'border-gray-200 hover:border-gray-300'
      )}
      onClick={() => onSelect?.(tool)}
    >
      {/* 工具头部信息 */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="text-2xl">
            {categoryIcon}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {tool.name}
            </h3>
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
              {tool.description}
            </p>
          </div>
        </div>
        
        {/* 收藏按钮 */}
        <button
          onClick={handleToggleFavorite}
          className="p-1 hover:bg-gray-100 rounded-full transition-colors"
        >
          {isFavorite ? (
            <StarIconSolid className="w-5 h-5 text-yellow-500" />
          ) : (
            <StarIcon className="w-5 h-5 text-gray-400 hover:text-yellow-500" />
          )}
        </button>
      </div>

      {/* 分类和置信度 */}
      <div className="flex items-center justify-between mb-3">
        <span className={clsx(
          'px-2 py-1 text-xs font-medium rounded-full border',
          categoryColorClass
        )}>
          {tool.category}
        </span>
        
        {confidence && (
          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-500">匹配度:</span>
            <div className="flex items-center space-x-1">
              <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-green-400 to-green-600 transition-all duration-300"
                  style={{ width: `${confidence * 100}%` }}
                />
              </div>
              <span className="text-xs font-medium text-green-600">
                {Math.round(confidence * 100)}%
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 标签 */}
      {tool.tags && tool.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-4">
          {tool.tags.map(tag => (
            <span 
              key={tag}
              className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full hover:bg-gray-200 transition-colors"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* 操作按钮 */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleVisit}
          className="flex items-center space-x-1 px-3 py-2 bg-blue-500 text-white text-sm font-medium rounded-md hover:bg-blue-600 transition-colors"
        >
          <span>访问工具</span>
          <ExternalLinkIcon className="w-4 h-4" />
        </button>
        
        <div className="text-xs text-gray-500">
          ID: {tool.id}
        </div>
      </div>

      {/* AI推荐理由（如果有的话） */}
      {selected && confidence && confidence > 0.7 && (
        <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded-md">
          <div className="flex items-center space-x-1 text-green-800">
            <span className="text-xs font-medium">🤖 AI推荐</span>
          </div>
          <p className="text-xs text-green-700 mt-1">
            这个工具与您的任务高度匹配，因为它能够帮助完成{tool.tags.slice(0, 2).join('、')}相关的工作。
          </p>
        </div>
      )}
    </div>
  );
};