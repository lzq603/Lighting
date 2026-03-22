const { getUserInspirations, deleteInspiration } = require('../../utils/request');
const app = getApp();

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
    loading: true,
    list: [],
    page: 1,
    pageSize: 10,
    hasMore: true,
    loadingMore: false,
    // 当前用户ID
    userId: null,
  },

  onLoad() {
    // 检查登录状态
    const userInfo = app.getUserInfo();
    console.log('检查登陆状态', userInfo);
    if (!userInfo || !userInfo.id) {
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
    
    this.setData({
      userId: userInfo.id
    }, () => {
      this.loadData(true);
    });
  },

  onShow() {
    // 页面显示时重新加载数据
    if (this.data.userId) {
      this.loadData(true);
    }
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadData(true, () => {
      wx.stopPullDownRefresh();
    });
  },

  // 上拉加载更多
  onReachBottom() {
    if (this.data.hasMore && !this.data.loadingMore) {
      this.loadData(false);
    }
  },

  // 加载数据
  async loadData(refresh = false, callback) {
    const { page, pageSize, userId, list } = this.data;
    const newPage = refresh ? 1 : page;
    
    if (refresh) {
      this.setData({ loading: true, hasMore: true });
    } else {
      if (!this.data.hasMore) return;
      this.setData({ loadingMore: true });
    }

    try {
      // 构建请求参数
      const params = {
        page: newPage,
        limit: pageSize
      };

      // 调用API获取用户发布的灵感
      const response = await getUserInspirations(params);
      
      // 处理返回数据
      let dataList = response.data || [];
      const total = response.pagination?.total || dataList.length;
      
      // 格式化数据
      dataList = dataList.map(item => {
        const tags = [];
        if (item.tech_tags && item.tech_tags.length > 0) {
          tags.push(...item.tech_tags);
        }
        if (item.scene_tags && item.scene_tags.length > 0) {
          tags.push(...item.scene_tags);
        }
        
        return {
          id: item.id || item._id,
          title: item.title || '',
          summary: item.brief || '',
          tags: tags,
          likes: item.likes_count || (item.likes ? item.likes.length : 0),
          comments: item.comments_count || (item.comments ? item.comments.length : 0),
          collects: item.collects_count || (item.collects ? item.collects.length : 0),
          status: item.status || '寻找中',
          audit_status: item.audit_status || 'pending',
          createTime: item.created_at ? new Date(item.created_at).getTime() : Date.now(),
          dateStr: formatTime(item.created_at)
        };
      });

      const newList = refresh ? dataList : list.concat(dataList);
      const hasMore = dataList.length === pageSize && (newPage * pageSize < total || total === 0);

      this.setData({
        list: newList,
        page: refresh ? 2 : page + 1,
        hasMore,
        loading: false,
        loadingMore: false,
      });

      if (callback) callback();
    } catch (error) {
      console.error('加载数据失败:', error);
      this.setData({ 
        loading: false, 
        loadingMore: false 
      });
      
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
      
      if (callback) callback();
    }
  },

  // 点击卡片进入详情
  onCardClick(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`,
    });
  },

  // 编辑灵感
  onEdit(e) {
    const { id } = e.currentTarget.dataset;
    wx.showToast({
      title: '编辑功能开发中',
      icon: 'none'
    });
    // 这里可以跳转到编辑页面
    // wx.navigateTo({
    //   url: `/pages/publish/publish?edit=true&id=${id}`,
    // });
  },

  // 删除灵感
  onDelete(e) {
    const { id, index } = e.currentTarget.dataset;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个灵感吗？删除后无法恢复',
      success: async (res) => {
        if (res.confirm) {
          try {
            // 获取当前用户ID用于验证
            const userInfo = app.getUserInfo();
            if (!userInfo || !userInfo.id) {
              wx.showToast({
                title: '用户信息获取失败',
                icon: 'none'
              });
              return;
            }
            
            // 调用删除API
            await deleteInspiration(id, { author_id: userInfo.id });
            
            // 从列表中移除
            const { list } = this.data;
            list.splice(index, 1);
            
            this.setData({ list });
            
            wx.showToast({
              title: '删除成功',
              icon: 'success'
            });
          } catch (error) {
            console.error('删除失败:', error);
            wx.showToast({
              title: '删除失败，请重试',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 更新灵感状态
  onUpdateStatus(e) {
    const { id, index } = e.currentTarget.dataset;
    const statusOptions = ['寻找中', '已组队', '已落地'];
    
    wx.showActionSheet({
      itemList: statusOptions,
      success: async (res) => {
        const newStatus = statusOptions[res.tapIndex];
        
        try {
          // 获取当前用户ID用于验证
          const userInfo = app.getUserInfo();
          if (!userInfo || !userInfo.id) {
            wx.showToast({
              title: '用户信息获取失败',
              icon: 'none'
            });
            return;
          }
          
          // 调用更新API
          const { updateInspiration } = require('../../utils/request');
          await updateInspiration(id, {
            status: newStatus,
            author_id: userInfo.id
          });
          
          // 更新本地数据
          const { list } = this.data;
          list[index].status = newStatus;
          
          this.setData({ list });
          
          wx.showToast({
            title: '状态更新成功',
            icon: 'success'
          });
        } catch (error) {
          console.error('更新状态失败:', error);
          wx.showToast({
            title: '更新失败，请重试',
            icon: 'none'
          });
        }
      }
    });
  },

  // 跳转到发布页
  onPublish() {
    wx.navigateTo({
      url: '/pages/publish/publish',
    });
  },

  // 返回
  onBack() {
    wx.navigateBack();
  }
});