const { getMessageDetail, deleteMessage } = require('../../../utils/request');

// 格式化日期函数
const formatTime = (timestamp) => {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const now = Date.now();
  const diff = now - date.getTime();
  if (diff < 60 * 1000) return '刚刚';
  if (diff < 60 * 60 * 1000) return `${Math.floor(diff / (60 * 1000))}分钟前`;
  if (diff < 24 * 60 * 60 * 1000) return `${Math.floor(diff / (60 * 60 * 1000))}小时前`;
  if (diff < 30 * 24 * 60 * 60 * 1000) return `${Math.floor(diff / (24 * 60 * 60 * 1000))}天前`;
  return date.toLocaleDateString();
};

Page({
  data: {
    message: null,
    loading: true,
    error: null,
  },

  onLoad(options) {
    const { id } = options;
    if (id) {
      this.loadMessageDetail(id);
    } else {
      this.setData({
        loading: false,
        error: '消息ID不存在'
      });
      wx.showToast({
        title: '消息ID不存在',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }
  },

  async loadMessageDetail(id) {
    this.setData({ loading: true, error: null });
    
    try {
      const message = await getMessageDetail(id);
      
      // 格式化消息数据
      const formattedMessage = {
        id: message.id || message._id,
        title: message.title || '',
        content: message.content || '',
        type: message.type || 'system',
        read: message.read || false,
        created_at: message.created_at,
        dateStr: formatTime(message.created_at),
        from_user: message.from_user || null,
        inspiration: message.inspiration || null
      };
      
      this.setData({
        message: formattedMessage,
        loading: false
      });
      
    } catch (error) {
      console.error('加载消息详情失败:', error);
      this.setData({
        loading: false,
        error: error.message || '加载消息详情失败'
      });
      
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
    }
  },

  // 返回上一页
  onBack() {
    wx.navigateBack();
  },

  // 删除消息
  async onDelete() {
    const { message } = this.data;
    if (!message) return;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条消息吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await deleteMessage(message.id);
            wx.showToast({
              title: '删除成功',
              icon: 'success'
            });
            
            // 返回上一页
            setTimeout(() => {
              wx.navigateBack();
            }, 1000);
            
          } catch (error) {
            console.error('删除消息失败:', error);
            wx.showToast({
              title: '删除失败，请重试',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 跳转到灵感详情
  onGoToInspiration() {
    const { message } = this.data;
    if (message && message.inspiration && message.inspiration.id) {
      wx.navigateTo({
        url: `/pages/detail/detail?id=${message.inspiration.id}`
      });
    }
  },

  // 跳转到用户详情
  onGoToUser() {
    const { message } = this.data;
    if (message && message.from_user && message.from_user.id) {
      wx.navigateTo({
        url: `/pages/profile/profile?id=${message.from_user.id}`
      });
    }
  },

  // 分享
  onShareAppMessage() {
    const { message } = this.data;
    return {
      title: message ? message.title : '消息详情',
      path: `/pages/message/detail?id=${message ? message.id : ''}`
    };
  }
});