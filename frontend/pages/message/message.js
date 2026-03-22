const { getMessages, markMessageAsRead, markAllMessagesAsRead, getToken } = require('../../utils/request');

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
    list: [],
    page: 1,
    pageSize: 10,
    hasMore: true,
    loading: false,
  },

  onLoad() {
    this.loadData(true);
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadData(true, () => {
      wx.stopPullDownRefresh();
    });
  },

  // 上拉加载更多
  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadData(false);
    }
  },

  async loadData(refresh = false, callback) {
    const { page, pageSize, list } = this.data;
    const newPage = refresh ? 1 : page;
    
    // 检查登录状态
    const token = getToken();
    if (!token) {
      this.setData({ loading: false });
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateTo({
          url: '/pages/login/login'
        });
      }, 1500);
      return;
    }
    
    if (refresh) {
      this.setData({ loading: true, hasMore: true });
    } else {
      if (!this.data.hasMore) return;
      this.setData({ loading: true });
    }

    try {
      // 调用API获取消息列表
      const params = {
        page: newPage,
        page_size: pageSize
      };
      
      const response = await getMessages(params);
      let newList = response.messages || [];
      const totalCount = response.pagination?.total || 0;
      
      // 格式化消息数据
      newList = newList.map(item => {
        // 根据消息类型设置不同的图标和链接
        let icon = '📢';
        let link = '';
        
        switch (item.type) {
          case 'contact':
            icon = '📧';
            // 联系消息可以跳转到聊天页面
            break;
          case 'system':
            icon = '📢';
            break;
          case 'comment_reply':
            icon = '💬';
            if (item.inspiration?.id) {
              link = `/pages/detail/detail?id=${item.inspiration.id}`;
            }
            break;
          case 'like':
            icon = '👍';
            if (item.inspiration?.id) {
              link = `/pages/detail/detail?id=${item.inspiration.id}`;
            }
            break;
          case 'collection':
            icon = '⭐';
            if (item.inspiration?.id) {
              link = `/pages/detail/detail?id=${item.inspiration.id}`;
            }
            break;
          default:
            icon = '📢';
        }
        
        return {
          id: item.id || item._id,
          type: item.type || 'system',
          title: item.title || '',
          content: item.content || '',
          icon: icon,
          read: item.read || false,
          link: link,
          createTime: item.created_at ? new Date(item.created_at).getTime() : Date.now(),
          dateStr: formatTime(item.created_at)
        };
      });

      const finalList = refresh ? newList : list.concat(newList);
      const hasMore = newList.length === pageSize && (newPage * pageSize < totalCount || totalCount === 0);

      this.setData({
        list: finalList,
        page: refresh ? 2 : page + 1,
        hasMore,
        loading: false,
      });

      if (callback) callback();
    } catch (error) {
      console.error('加载消息失败:', error);
      this.setData({ loading: false });
      
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
      
      if (callback) callback();
    }
  },

  // 点击消息项
  async onMessageClick(e) {
    const { id, link } = e.detail;
    
    // 检查登录状态
    const token = getToken();
    if (!token) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateTo({
          url: '/pages/login/login'
        });
      }, 1500);
      return;
    }
    
    try {
      // 标记消息为已读
      await markMessageAsRead(id);
      
      // 更新本地列表状态
      const { list } = this.data;
      const index = list.findIndex(item => item.id === id);
      if (index !== -1 && !list[index].read) {
        list[index].read = true;
        this.setData({ list });
      }

      // 如果有链接，跳转到对应页面
      if (link) {
        wx.navigateTo({ url: link });
      } else {
        // 跳转到消息详情页面 - 问题2修复
        wx.navigateTo({
          url: `/pages/message/detail/detail?id=${id}`
        });
      }
    } catch (error) {
      console.error('标记消息已读失败:', error);
      
      // 检查是否是认证错误
      if (error.message && (error.message.includes('认证') || error.message.includes('401') || error.message.includes('403'))) {
        wx.showToast({
          title: '登录已过期，请重新登录',
          icon: 'none'
        });
        setTimeout(() => {
          wx.navigateTo({
            url: '/pages/login/login'
          });
        }, 1500);
        return;
      }
      
      // 即使标记失败，也允许跳转
      if (link) {
        wx.navigateTo({ url: link });
      } else {
        // 跳转到消息详情页面
        wx.navigateTo({
          url: `/pages/message/detail?id=${id}`
        });
      }
    }
  },

  // 全部已读
  async markAllRead() {
    try {
      await markAllMessagesAsRead();
      
      // 更新本地列表状态
      const { list } = this.data;
      list.forEach(item => item.read = true);
      this.setData({ list });
      
      wx.showToast({ 
        title: '已全部标记为已读', 
        icon: 'success' 
      });
    } catch (error) {
      console.error('标记全部已读失败:', error);
      wx.showToast({
        title: '操作失败，请重试',
        icon: 'none'
      });
    }
  },
});