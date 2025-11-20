import { store } from '../store';
import { addNotification } from '../store/slices/notificationsSlice';

// WebSocket事件类型
export type WebSocketEventType = 
  | 'notification'
  | 'project_update'
  | 'task_update'
  | 'document_update'
  | 'calendar_event'
  | 'user_activity'
  | 'system_message';

// WebSocket消息接口
export interface WebSocketMessage {
  type: WebSocketEventType;
  data: any;
  timestamp: string;
  id?: string;
}

// WebSocket服务类
class WebSocketService {
  private socket: WebSocket | null = null;
  private url: string;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 1000; // 1秒
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private heartbeatTimeout: NodeJS.Timeout | null = null;
  private isConnecting = false;
  private messageQueue: WebSocketMessage[] = [];
  private eventListeners: Map<WebSocketEventType, Array<(data: any) => void>> = new Map();

  constructor(url?: string) {
    // 默认使用当前域名的WebSocket地址
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    this.url = url || `${protocol}//${host}/ws`;
  }

  // 连接WebSocket
  connect(token?: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.socket && this.socket.readyState === WebSocket.OPEN) {
        resolve();
        return;
      }

      if (this.isConnecting) {
        reject(new Error('WebSocket正在连接中'));
        return;
      }

      this.isConnecting = true;
      
      // 构建WebSocket URL，如果提供了token则作为查询参数
      const wsUrl = token ? `${this.url}?token=${token}` : this.url;
      
      try {
        this.socket = new WebSocket(wsUrl);
        
        this.socket.onopen = () => {
          console.log('WebSocket连接已建立');
          this.isConnecting = false;
          this.reconnectAttempts = 0;
          
          // 发送队列中的消息
          this.flushMessageQueue();
          
          // 启动心跳
          this.startHeartbeat();
          
          resolve();
        };
        
        this.socket.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data);
            this.handleMessage(message);
          } catch (error) {
            console.error('解析WebSocket消息失败:', error);
          }
        };
        
        this.socket.onclose = (event) => {
          console.log('WebSocket连接已关闭:', event.code, event.reason);
          this.isConnecting = false;
          this.stopHeartbeat();
          
          // 如果不是主动关闭，尝试重连
          if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
            this.scheduleReconnect();
          }
        };
        
        this.socket.onerror = (error) => {
          console.error('WebSocket错误:', error);
          this.isConnecting = false;
          reject(error);
        };
      } catch (error) {
        this.isConnecting = false;
        reject(error);
      }
    });
  }

  // 断开WebSocket连接
  disconnect(): void {
    if (this.socket) {
      this.socket.close(1000, '主动断开连接');
      this.socket = null;
    }
    this.stopHeartbeat();
    this.reconnectAttempts = this.maxReconnectAttempts; // 阻止自动重连
  }

  // 发送消息
  send(message: WebSocketMessage): void {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message));
    } else {
      // 如果连接未建立，将消息加入队列
      this.messageQueue.push(message);
    }
  }

  // 添加事件监听器
  addEventListener(type: WebSocketEventType, listener: (data: any) => void): void {
    if (!this.eventListeners.has(type)) {
      this.eventListeners.set(type, []);
    }
    this.eventListeners.get(type)!.push(listener);
  }

  // 移除事件监听器
  removeEventListener(type: WebSocketEventType, listener: (data: any) => void): void {
    const listeners = this.eventListeners.get(type);
    if (listeners) {
      const index = listeners.indexOf(listener);
      if (index !== -1) {
        listeners.splice(index, 1);
      }
    }
  }

  // 获取连接状态
  getReadyState(): number {
    return this.socket ? this.socket.readyState : WebSocket.CLOSED;
  }

  // 检查是否已连接
  isConnected(): boolean {
    return this.socket !== null && this.socket.readyState === WebSocket.OPEN;
  }

  // 处理接收到的消息
  private handleMessage(message: WebSocketMessage): void {
    // 触发特定类型的事件监听器
    const listeners = this.eventListeners.get(message.type);
    if (listeners) {
      listeners.forEach(listener => {
        try {
          listener(message.data);
        } catch (error) {
          console.error(`处理${message.type}类型消息时出错:`, error);
        }
      });
    }

    // 处理特定类型的消息
    switch (message.type) {
      case 'notification':
        // 将通知添加到Redux store
        store.dispatch(addNotification(message.data));
        break;
      case 'heartbeat':
        // 响应心跳
        this.sendHeartbeatResponse();
        break;
      default:
        // 其他类型的消息可以在这里处理
        break;
    }
  }

  // 发送队列中的消息
  private flushMessageQueue(): void {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      if (message) {
        this.send(message);
      }
    }
  }

  // 安排重连
  private scheduleReconnect(): void {
    this.reconnectAttempts++;
    const delay = this.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1); // 指数退避
    
    console.log(`WebSocket将在${delay}毫秒后尝试第${this.reconnectAttempts}次重连`);
    
    setTimeout(() => {
      this.connect().catch(error => {
        console.error('WebSocket重连失败:', error);
      });
    }, delay);
  }

  // 启动心跳
  private startHeartbeat(): void {
    this.stopHeartbeat();
    
    this.heartbeatInterval = setInterval(() => {
      if (this.socket && this.socket.readyState === WebSocket.OPEN) {
        this.socket.send(JSON.stringify({ type: 'heartbeat' }));
        
        // 设置心跳超时
        this.heartbeatTimeout = setTimeout(() => {
          console.warn('WebSocket心跳超时，关闭连接');
          this.socket?.close(1000, '心跳超时');
        }, 5000); // 5秒超时
      }
    }, 30000); // 每30秒发送一次心跳
  }

  // 停止心跳
  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
    
    if (this.heartbeatTimeout) {
      clearTimeout(this.heartbeatTimeout);
      this.heartbeatTimeout = null;
    }
  }

  // 响应心跳
  private sendHeartbeatResponse(): void {
    if (this.heartbeatTimeout) {
      clearTimeout(this.heartbeatTimeout);
      this.heartbeatTimeout = null;
    }
  }
}

// 创建全局WebSocket服务实例
export const webSocketService = new WebSocketService();

// 导出WebSocket服务类
export default WebSocketService;