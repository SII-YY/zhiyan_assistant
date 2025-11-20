import { useEffect, useRef, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { webSocketService, WebSocketEventType } from '../services/websocket';

// WebSocket Hook参数接口
export interface UseWebSocketOptions {
  autoConnect?: boolean;
  reconnectOnMount?: boolean;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Event) => void;
}

// WebSocket Hook返回值接口
export interface UseWebSocketReturn {
  isConnected: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  send: (type: WebSocketEventType, data: any) => void;
  addEventListener: (type: WebSocketEventType, listener: (data: any) => void) => void;
  removeEventListener: (type: WebSocketEventType, listener: (data: any) => void) => void;
}

// 自定义WebSocket Hook
export const useWebSocket = (options: UseWebSocketOptions = {}): UseWebSocketReturn => {
  const {
    autoConnect = true,
    reconnectOnMount = false,
    onConnect,
    onDisconnect,
    onError,
  } = options;

  // 获取认证token
  const token = useSelector((state: RootState) => state.auth.token);
  
  // 引用，用于存储事件监听器
  const listenersRef = useRef<Map<WebSocketEventType, Array<(data: any) => void>>>(new Map());
  
  // 连接状态
  const isConnected = webSocketService.isConnected();

  // 连接WebSocket
  const connect = useCallback(async () => {
    try {
      await webSocketService.connect(token);
      onConnect?.();
    } catch (error) {
      console.error('WebSocket连接失败:', error);
      onError?.(error as Event);
    }
  }, [token, onConnect, onError]);

  // 断开WebSocket连接
  const disconnect = useCallback(() => {
    webSocketService.disconnect();
    onDisconnect?.();
  }, [onDisconnect]);

  // 发送消息
  const send = useCallback((type: WebSocketEventType, data: any) => {
    webSocketService.send({
      type,
      data,
      timestamp: new Date().toISOString(),
    });
  }, []);

  // 添加事件监听器
  const addEventListener = useCallback((type: WebSocketEventType, listener: (data: any) => void) => {
    webSocketService.addEventListener(type, listener);
    
    // 保存监听器引用，用于组件卸载时清理
    if (!listenersRef.current.has(type)) {
      listenersRef.current.set(type, []);
    }
    listenersRef.current.get(type)!.push(listener);
  }, []);

  // 移除事件监听器
  const removeEventListener = useCallback((type: WebSocketEventType, listener: (data: any) => void) => {
    webSocketService.removeEventListener(type, listener);
    
    // 从引用中移除监听器
    const listeners = listenersRef.current.get(type);
    if (listeners) {
      const index = listeners.indexOf(listener);
      if (index !== -1) {
        listeners.splice(index, 1);
      }
    }
  }, []);

  // 组件挂载时自动连接
  useEffect(() => {
    if (autoConnect && token) {
      connect();
    } else if (reconnectOnMount && webSocketService.getReadyState() === WebSocket.CLOSED) {
      connect();
    }

    // 组件卸载时清理事件监听器
    return () => {
      listenersRef.current.forEach((listeners, type) => {
        listeners.forEach(listener => {
          webSocketService.removeEventListener(type, listener);
        });
      });
      listenersRef.current.clear();
    };
  }, [autoConnect, reconnectOnMount, token, connect]);

  // token变化时重新连接
  useEffect(() => {
    if (webSocketService.isConnected() && token) {
      // 如果已连接但token变化，重新连接
      disconnect();
      connect();
    }
  }, [token, connect, disconnect]);

  return {
    isConnected,
    connect,
    disconnect,
    send,
    addEventListener,
    removeEventListener,
  };
};

// 用于特定事件类型的Hook
export const useWebSocketEvent = (
  eventType: WebSocketEventType,
  listener: (data: any) => void,
  deps: React.DependencyList = []
) => {
  const { addEventListener, removeEventListener } = useWebSocket();
  
  useEffect(() => {
    addEventListener(eventType, listener);
    
    return () => {
      removeEventListener(eventType, listener);
    };
  }, [eventType, listener, addEventListener, removeEventListener, ...deps]);
};

export default useWebSocket;