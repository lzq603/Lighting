const { getUserInfo, getUserStats, getToken, clearToken } = require('../../utils/request');
const app = getApp()
Page({
  data: {
    loading: true,
    userInfo: null,
    isTech: false, // 是否为技术人员
    techProfile: {
      skills: [],
      bio: '',
      projects: '',
      wechat: '',
      showWechat: false,
    },
    // 统计数据
    stats: {
      publishCount: 0,
      collectCount: 0,
      followCount: 0,
      points: 0,
    },
    // 功能列表（根据开发计划简化）
    menuList: [
      { id: 'publish', name: '我的发布', icon: '📝', url: '/pages/user/publish-list' },
      { id: 'collect', name: '我的收藏', icon: '⭐', url: '/pages/user/collect-list' },
      { id: 'points', name: '积分明细', icon: '💰', url: '/pages/points-detail/points-detail' },
      // { id: 'setting', name: '设置', icon: '⚙️', url: '/pages/user/setting' },
    ],
  },

  onLoad() {
    this.checkLoginStatus();
  },

  onShow() {
    // 每次显示页面时重新检查登录状态（如从登录页返回）
    this.checkLoginStatus();
  },

  // 检查登录状态并加载用户数据
  async checkLoginStatus() {
    const token = getToken();
    if (!token) {
      // 未登录
      this.setData({
        loading: false,
        userInfo: null,
      });
      return;
    }
    
    // 从本地存储获取用户ID
    const storedUserInfo = wx.getStorageSync('userInfo');
    if (!storedUserInfo || !storedUserInfo.id) {
      this.setData({
        loading: false,
        userInfo: null,
      });
      return;
    }
    
    try {
      // 获取用户信息，传递用户ID
      const userInfo = await getUserInfo(storedUserInfo.id);
      console.log('获取到的用户信息:', userInfo);
      
      // 获取用户统计（暂时使用默认值，因为API可能不存在）
      let stats = {
        publish_count: 0,
        collect_count: 0,
        follow_count: 0,
        points: storedUserInfo.points || 0
      };
      
      // 尝试获取用户统计，如果API不存在则使用默认值
      try {
        const statsData = await getUserStats();
        if (statsData) {
          console.log("statsData", statsData);
          stats = {
            publish_count: statsData.stats.publish_count || 0,
            collect_count: statsData.stats.collect_count || 0,
            follow_count: statsData.stats.follow_count || 0,
            points: statsData.stats.points || storedUserInfo.points || 0
          };
        }
      } catch (statsError) {
        console.warn('获取用户统计失败，使用默认值:', statsError);
        // 使用默认值继续执行
      }
      
      // 技术档案功能已移除，根据开发计划
      let isTech = false;
      let techProfile = {
        skills: [],
        bio: '',
        projects: '',
        wechat: '',
        showWechat: false,
      };
      
      this.setData({
        loading: false,
        userInfo: userInfo,
        isTech: isTech,
        techProfile: techProfile,
        stats: {
          publishCount: stats.publish_count || 0,
          collectCount: stats.collect_count || 0,
          followCount: stats.follow_count || 0,
          points: stats.points || 0,
        },
      });
    } catch (error) {
      console.error('加载用户数据失败:', error);
      this.setData({
        loading: false,
        userInfo: null,
      });
      
      // token可能过期，清除token
      if (error.message && error.message.includes('认证')) {
        clearToken();
        wx.showToast({
          title: '登录已过期，请重新登录',
          icon: 'none'
        });
      }
    }
  },

  // 跳转到登录页
  onLogin() {
    wx.navigateTo({
      url: '/pages/login/login',
    });
  },

  // 菜单点击
  onMenuClick(e) {
    if (!this.data.userInfo) {
      this.onLogin();
      return;
    }
    const { url } = e.currentTarget.dataset;
    if (url) {
      console.log(url);
      wx.navigateTo({ url });
    } else {
      wx.showToast({ title: '功能开发中', icon: 'none' });
    }
  },

  // 退出登录
  onLogout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          // 清除全局数据和缓存
          app.globalData.userInfo = null;
          app.globalData.token = '';
          wx.removeStorageSync('userInfo');
          wx.removeStorageSync('token');
          
          wx.showToast({
            title: '已退出',
            icon: 'success',
            duration: 1500,
            success: () => {
              // 刷新页面状态
              this.setData({
                userInfo: null,
              });
            }
          });
        }
      },
    });
  },
});