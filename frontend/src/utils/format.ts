/**
 * 格式化文件大小
 * @param bytes 字节数
 * @returns 格式化后的文件大小字符串
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * 格式化日期
 * @param dateString 日期字符串
 * @returns 格式化后的日期字符串
 */
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  
  // 检查日期是否有效
  if (isNaN(date.getTime())) {
    return '无效日期';
  }
  
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  // 如果是今天
  if (diffDays === 0) {
    return `今天 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  }
  
  // 如果是昨天
  if (diffDays === 1) {
    return `昨天 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  }
  
  // 如果是本周
  if (diffDays <= 7) {
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return `${weekdays[date.getDay()]} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  }
  
  // 如果是今年
  if (date.getFullYear() === now.getFullYear()) {
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  }
  
  // 其他情况显示完整日期
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
};

/**
 * 格式化持续时间
 * @param minutes 分钟数
 * @returns 格式化后的持续时间字符串
 */
export const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes}分钟`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (remainingMinutes === 0) {
    return `${hours}小时`;
  }
  
  return `${hours}小时${remainingMinutes}分钟`;
};

/**
 * 格式化百分比
 * @param value 数值
 * @param total 总数
 * @param precision 精度，默认为2位小数
 * @returns 格式化后的百分比字符串
 */
export const formatPercentage = (value: number, total: number, precision: number = 2): string => {
  if (total === 0) return '0%';
  
  const percentage = (value / total) * 100;
  return `${percentage.toFixed(precision)}%`;
};

/**
 * 截断文本
 * @param text 原始文本
 * @param maxLength 最大长度
 * @returns 截断后的文本
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  
  return text.substring(0, maxLength) + '...';
};

/**
 * 格式化数字，添加千位分隔符
 * @param num 数字
 * @returns 格式化后的数字字符串
 */
export const formatNumber = (num: number): string => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

/**
 * 获取任务优先级的显示文本和颜色
 * @param priority 优先级
 * @returns 包含文本和颜色的对象
 */
export const getPriorityDisplay = (priority: string): { text: string; color: string } => {
  const priorityMap: Record<string, { text: string; color: string }> = {
    low: { text: '低', color: 'blue' },
    medium: { text: '中', color: 'orange' },
    high: { text: '高', color: 'red' },
    urgent: { text: '紧急', color: 'purple' }
  };
  
  return priorityMap[priority] || { text: priority, color: 'default' };
};

/**
 * 获取任务状态的显示文本和颜色
 * @param status 状态
 * @returns 包含文本和颜色的对象
 */
export const getStatusDisplay = (status: string): { text: string; color: string } => {
  const statusMap: Record<string, { text: string; color: string }> = {
    pending: { text: '待处理', color: 'default' },
    in_progress: { text: '进行中', color: 'blue' },
    completed: { text: '已完成', color: 'green' },
    cancelled: { text: '已取消', color: 'red' }
  };
  
  return statusMap[status] || { text: status, color: 'default' };
};

/**
 * 获取项目类型的显示文本和颜色
 * @param type 项目类型
 * @returns 包含文本和颜色的对象
 */
export const getProjectTypeDisplay = (type: string): { text: string; color: string } => {
  const typeMap: Record<string, { text: string; color: string }> = {
    research: { text: '研究项目', color: 'blue' },
    development: { text: '开发项目', color: 'green' },
    design: { text: '设计项目', color: 'purple' },
    other: { text: '其他项目', color: 'default' }
  };
  
  return typeMap[type] || { text: type, color: 'default' };
};