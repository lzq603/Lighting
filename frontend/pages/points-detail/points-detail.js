// pages/points-detail/points-detail.js
const { getPointsLogs, getPointsSummary } = require('../../utils/request');

Page({
  data: {
    loading: true,
    refreshing: false,
    hasMore: true,
    page: 1,
    pageSize: 10,
    
    // 积分统计
    summary: {
      total_points: 0,
      earned_points: 0,
      consumed_points: 0,
      log_count: 0
    },
    
    // 积分记录列表
    logs: [],
    
    // 积分类型映射
    typeMap: {
      'publish_inspiration': '发布灵感',
      'like_inspiration': '点赞灵感',
      'comment_inspiration': '评论灵感',
      'receive_like': '收到点赞',
      'contact_publisher': '联系发布者',
      'ai_evaluation': 'AI评估',
      'view_evaluation': '查看评估'
    },
    
    // 积分类型图标映射
    typeIconMap: {
      'publish_inspiration': '📝',
      'like_inspiration': '👍',
      'comment_inspiration': '💬',
      'receive_like': '❤️',
      'contact_publisher': '📞',
      'ai_evaluation': '🤖',
      'view_evaluation': '👁️'
    }
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    // 每次显示页面时重新加载数据
    this.setData({
      page: 1,
      logs: [],
      hasMore: true
    });
    this.loadData();
  },

  // 加载数据
  async loadData() {
    try {
      this.setData({ loading: true });
      
      // 加载积分统计
      await this.loadSummary();
      
      // 加载积分记录
      await this.loadLogs();
      
    } catch (error) {
      console.error('加载积分数据失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false, refreshing: false });
    }
  },

  // 加载积分统计
  async loadSummary() {
    try {
      const summaryData = await getPointsSummary();
      console.log(summaryData)
      if (summaryData) {
        this.setData({
          summary: summaryData
        });
      }
    } catch (error) {
      console.warn('加载积分统计失败:', error);
    }
  },

  // 加载积分记录
  async loadLogs() {
    try {
      const { page, pageSize } = this.data;
      const logsData = await getPointsLogs(page, pageSize);
      
      console.log(logsData);
      if (logsData) {
        const newLogs = logsData.logs || [];
        const pagination = logsData.pagination || {};
        
        // 格式化时间
        const formattedLogs = newLogs.map(log => {
          return {
            ...log,
            formattedTime: this.formatTime(log.created_at),
            typeText: this.data.typeMap[log.type] || log.type,
            isPositive: log.points > 0
          };
        });
        
        // 如果是第一页，替换数据；否则追加数据
        const logs = page === 1 ? formattedLogs : [...this.data.logs, ...formattedLogs];
        
        this.setData({
          logs: logs,
          hasMore: pagination.page < pagination.total_pages
        });
      }
    } catch (error) {
      console.error('加载积分记录失败:', error);
      throw error;
    }
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.setData({
      page: 1,
      logs: [],
      hasMore: true,
      refreshing: true
    });
    
    this.loadData().finally(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 上拉加载更多
  onReachBottom() {
    if (!this.data.hasMore || this.data.loading) {
      return;
    }
    
    this.setData({
      page: this.data.page + 1
    });
    
    this.loadLogs();
  },

  // 格式化时间
  formatTime(timeStr) {
    if (!timeStr) return '';
    
    const date = new Date(timeStr);
    const now = new Date();
    const diff = now - date;
    
    // 如果是今天
    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString('zh-CN', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    }
    
    // 如果是昨天
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) {
      return '昨天 ' + date.toLocaleTimeString('zh-CN', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    }
    
    // 其他情况显示日期
    return date.toLocaleDateString('zh-CN', { 
      month: '2-digit', 
      day: '2-digit' 
    });
  },

  // 获取积分类型图标
  getTypeIcon(type) {
    const iconMap = {
      'publish_inspiration': '📝',
      'like_inspiration': '👍',
      'comment_inspiration': '💬',
      'receive_like': '❤️',
      'contact_publisher': '📞',
      'ai_evaluation': '🤖',
      'view_evaluation': '👁️'
    };
    return iconMap[type] || '💰';
  },

  // 查看积分规则
  onViewRules() {
    wx.showModal({
      title: '积分规则',
      content: '1. 发布灵感：+5分\n2. 点赞灵感：+1分（每日上限10次）\n3. 评论灵感：+2分（每日上限20次）\n4. 收到点赞：+1分\n5. 联系发布者：-5分\n6. AI评估灵感：-5分\n7. 查看评估结果：-5分（评估者本人免费）',
      showCancel: false,
      confirmText: '知道了'
    });
  }
});