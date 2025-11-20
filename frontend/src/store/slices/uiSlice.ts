import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// 主题模式
export type ThemeMode = 'light' | 'dark' | 'auto';

// 侧边栏状态
export interface SidebarState {
  collapsed: boolean;
  width: number;
}

// 页面布局状态
export interface LayoutState {
  contentPadding: number;
  headerHeight: number;
  footerHeight: number;
  breadcrumb: boolean;
  pageHeader: boolean;
}

// 模态框状态
export interface ModalState {
  visible: boolean;
  title?: string;
  content?: React.ReactNode;
  width?: number;
  closable?: boolean;
  maskClosable?: boolean;
}

// 抽屉状态
export interface DrawerState {
  visible: boolean;
  title?: string;
  content?: React.ReactNode;
  placement?: 'left' | 'right' | 'top' | 'bottom';
  width?: number;
  height?: number;
  closable?: boolean;
  maskClosable?: boolean;
}

// 消息提示状态
export interface MessageState {
  type: 'success' | 'error' | 'info' | 'warning' | 'loading';
  content: string;
  duration?: number;
  key?: string;
}

// 页面加载状态
export interface PageLoadingState {
  loading: boolean;
  tip?: string;
  delay?: number;
}

// 面包屑项
export interface BreadcrumbItem {
  title: string;
  path?: string;
  icon?: React.ReactNode;
}

// UI状态接口
export interface UIState {
  // 主题
  theme: {
    mode: ThemeMode;
    primaryColor: string;
    borderRadius: number;
    fontSize: number;
  };
  
  // 侧边栏
  sidebar: SidebarState;
  
  // 布局
  layout: LayoutState;
  
  // 模态框
  modal: ModalState;
  
  // 抽屉
  drawer: DrawerState;
  
  // 消息提示
  messages: MessageState[];
  
  // 页面加载
  pageLoading: PageLoadingState;
  
  // 面包屑
  breadcrumb: BreadcrumbItem[];
  
  // 全屏状态
  fullscreen: boolean;
  
  // 移动端状态
  mobile: boolean;
  
  // 响应式断点
  breakpoint: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
  
  // 语言
  language: 'zh-CN' | 'en-US';
  
  // 页面标题
  pageTitle: string;
  
  // 页面描述
  pageDescription: string;
  
  // 返回顶部按钮显示状态
  backTop: boolean;
}

// 初始状态
const initialState: UIState = {
  // 主题
  theme: {
    mode: 'light',
    primaryColor: '#1890ff',
    borderRadius: 6,
    fontSize: 14,
  },
  
  // 侧边栏
  sidebar: {
    collapsed: false,
    width: 240,
  },
  
  // 布局
  layout: {
    contentPadding: 24,
    headerHeight: 64,
    footerHeight: 48,
    breadcrumb: true,
    pageHeader: true,
  },
  
  // 模态框
  modal: {
    visible: false,
    closable: true,
    maskClosable: true,
  },
  
  // 抽屉
  drawer: {
    visible: false,
    placement: 'right',
    closable: true,
    maskClosable: true,
  },
  
  // 消息提示
  messages: [],
  
  // 页面加载
  pageLoading: {
    loading: false,
  },
  
  // 面包屑
  breadcrumb: [],
  
  // 全屏状态
  fullscreen: false,
  
  // 移动端状态
  mobile: false,
  
  // 响应式断点
  breakpoint: 'lg',
  
  // 语言
  language: 'zh-CN',
  
  // 页面标题
  pageTitle: '智研助手',
  
  // 页面描述
  pageDescription: '智能项目管理与协作平台',
  
  // 返回顶部按钮显示状态
  backTop: false,
};

// 创建UI切片
const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // 设置主题模式
    setThemeMode: (state, action: PayloadAction<ThemeMode>) => {
      state.theme.mode = action.payload;
    },
    
    // 设置主题色
    setPrimaryColor: (state, action: PayloadAction<string>) => {
      state.theme.primaryColor = action.payload;
    },
    
    // 设置圆角大小
    setBorderRadius: (state, action: PayloadAction<number>) => {
      state.theme.borderRadius = action.payload;
    },
    
    // 设置字体大小
    setFontSize: (state, action: PayloadAction<number>) => {
      state.theme.fontSize = action.payload;
    },
    
    // 切换侧边栏折叠状态
    toggleSidebar: (state) => {
      state.sidebar.collapsed = !state.sidebar.collapsed;
    },
    
    // 设置侧边栏折叠状态
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebar.collapsed = action.payload;
    },
    
    // 设置侧边栏宽度
    setSidebarWidth: (state, action: PayloadAction<number>) => {
      state.sidebar.width = action.payload;
    },
    
    // 设置内容内边距
    setContentPadding: (state, action: PayloadAction<number>) => {
      state.layout.contentPadding = action.payload;
    },
    
    // 设置头部高度
    setHeaderHeight: (state, action: PayloadAction<number>) => {
      state.layout.headerHeight = action.payload;
    },
    
    // 设置底部高度
    setFooterHeight: (state, action: PayloadAction<number>) => {
      state.layout.footerHeight = action.payload;
    },
    
    // 设置面包屑显示状态
    setBreadcrumbVisible: (state, action: PayloadAction<boolean>) => {
      state.layout.breadcrumb = action.payload;
    },
    
    // 设置页面头部显示状态
    setPageHeaderVisible: (state, action: PayloadAction<boolean>) => {
      state.layout.pageHeader = action.payload;
    },
    
    // 显示模态框
    showModal: (state, action: PayloadAction<Omit<ModalState, 'visible'>>) => {
      state.modal = {
        visible: true,
        ...action.payload,
      };
    },
    
    // 隐藏模态框
    hideModal: (state) => {
      state.modal.visible = false;
    },
    
    // 显示抽屉
    showDrawer: (state, action: PayloadAction<Omit<DrawerState, 'visible'>>) => {
      state.drawer = {
        visible: true,
        ...action.payload,
      };
    },
    
    // 隐藏抽屉
    hideDrawer: (state) => {
      state.drawer.visible = false;
    },
    
    // 添加消息
    addMessage: (state, action: PayloadAction<MessageState>) => {
      const key = `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      state.messages.push({
        ...action.payload,
        key,
      });
    },
    
    // 移除消息
    removeMessage: (state, action: PayloadAction<string>) => {
      state.messages = state.messages.filter(msg => msg.key !== action.payload);
    },
    
    // 清空所有消息
    clearMessages: (state) => {
      state.messages = [];
    },
    
    // 设置页面加载状态
    setPageLoading: (state, action: PayloadAction<Partial<PageLoadingState>>) => {
      state.pageLoading = {
        ...state.pageLoading,
        ...action.payload,
      };
    },
    
    // 显示页面加载
    showPageLoading: (state, action: PayloadAction<{ tip?: string; delay?: number }>) => {
      state.pageLoading = {
        loading: true,
        tip: action.payload.tip,
        delay: action.payload.delay,
      };
    },
    
    // 隐藏页面加载
    hidePageLoading: (state) => {
      state.pageLoading.loading = false;
    },
    
    // 设置面包屑
    setBreadcrumb: (state, action: PayloadAction<BreadcrumbItem[]>) => {
      state.breadcrumb = action.payload;
    },
    
    // 添加面包屑项
    addBreadcrumbItem: (state, action: PayloadAction<BreadcrumbItem>) => {
      state.breadcrumb.push(action.payload);
    },
    
    // 更新最后一个面包屑项
    updateLastBreadcrumbItem: (state, action: PayloadAction<Partial<BreadcrumbItem>>) => {
      if (state.breadcrumb.length > 0) {
        const lastIndex = state.breadcrumb.length - 1;
        state.breadcrumb[lastIndex] = {
          ...state.breadcrumb[lastIndex],
          ...action.payload,
        };
      }
    },
    
    // 移除面包屑项
    removeBreadcrumbItem: (state, action: PayloadAction<number>) => {
      if (action.payload >= 0 && action.payload < state.breadcrumb.length) {
        state.breadcrumb.splice(action.payload, 1);
      }
    },
    
    // 清空面包屑
    clearBreadcrumb: (state) => {
      state.breadcrumb = [];
    },
    
    // 切换全屏状态
    toggleFullscreen: (state) => {
      state.fullscreen = !state.fullscreen;
    },
    
    // 设置全屏状态
    setFullscreen: (state, action: PayloadAction<boolean>) => {
      state.fullscreen = action.payload;
    },
    
    // 设置移动端状态
    setMobile: (state, action: PayloadAction<boolean>) => {
      state.mobile = action.payload;
      // 移动端自动折叠侧边栏
      if (action.payload) {
        state.sidebar.collapsed = true;
      }
    },
    
    // 设置响应式断点
    setBreakpoint: (state, action: PayloadAction<'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'>) => {
      state.breakpoint = action.payload;
      // 小屏幕自动折叠侧边栏
      if (['xs', 'sm'].includes(action.payload)) {
        state.sidebar.collapsed = true;
      }
    },
    
    // 设置语言
    setLanguage: (state, action: PayloadAction<'zh-CN' | 'en-US'>) => {
      state.language = action.payload;
    },
    
    // 设置页面标题
    setPageTitle: (state, action: PayloadAction<string>) => {
      state.pageTitle = action.payload;
    },
    
    // 设置页面描述
    setPageDescription: (state, action: PayloadAction<string>) => {
      state.pageDescription = action.payload;
    },
    
    // 设置返回顶部按钮显示状态
    setBackTop: (state, action: PayloadAction<boolean>) => {
      state.backTop = action.payload;
    },
    
    // 重置UI状态
    resetUIState: (state) => {
      return {
        ...initialState,
        theme: state.theme, // 保留主题设置
        language: state.language, // 保留语言设置
      };
    },
  },
});

export const {
  setThemeMode,
  setPrimaryColor,
  setBorderRadius,
  setFontSize,
  toggleSidebar,
  setSidebarCollapsed,
  setSidebarWidth,
  setContentPadding,
  setHeaderHeight,
  setFooterHeight,
  setBreadcrumbVisible,
  setPageHeaderVisible,
  showModal,
  hideModal,
  showDrawer,
  hideDrawer,
  addMessage,
  removeMessage,
  clearMessages,
  setPageLoading,
  showPageLoading,
  hidePageLoading,
  setBreadcrumb,
  addBreadcrumbItem,
  updateLastBreadcrumbItem,
  removeBreadcrumbItem,
  clearBreadcrumb,
  toggleFullscreen,
  setFullscreen,
  setMobile,
  setBreakpoint,
  setLanguage,
  setPageTitle,
  setPageDescription,
  setBackTop,
  resetUIState,
} = uiSlice.actions;

export default uiSlice.reducer;