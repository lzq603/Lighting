// miniprogram/pages/empty/empty.js
const { getConfig } = require('../../utils/request');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    loading: true,
    error: false,
    errorMsg: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this.loadConfigAndRedirect();
  },

  /**
   * 加载配置并重定向
   */
  async loadConfigAndRedirect() {
    this.setData({ loading: true, error: false, errorMsg: '' });
    
    try {
      // 从后端获取配置
      const config = await getConfig('entry_redirect');
      
      if (config.success && config.config) {
        const target = config.config.target || 'index';
        const enabled = config.config.enabled !== false; // 默认启用
        
        console.log('获取到配置:', { target, enabled });
        
        if (!enabled) {
          // 如果重定向功能被禁用，直接跳转到index
          this.redirectToPage('index');
          return;
        }
        
        // 根据新需求：
        // 1. 配置为跳转math时，不要显示封面（直接跳转math）
        // 2. 配置为跳转index且为首次打开小程序时才显示封面
        
        if (target === 'math') {
          // 跳转到math页面，不显示封面
          this.redirectToPage('math');
        } else {
          // 跳转到index页面
          // 检查是否是首次进入小程序
          const hasShownSplash = wx.getStorageSync('hasShownSplash');
          
          if (!hasShownSplash) {
            // 首次进入，跳转到splash页面（显示封面）
            wx.redirectTo({
              url: '/pages/splash/splash'
            });
          } else {
            // 非首次进入，直接跳转到index
            this.redirectToPage('index');
          }
        }
      } else {
        // 配置获取失败，使用默认配置
        console.error('配置获取失败:', config.error);
        this.redirectToPage('index');
      }
    } catch (error) {
      console.error('加载配置失败:', error);
      this.setData({ 
        loading: false, 
        error: true, 
        errorMsg: '加载配置失败，请检查网络连接'
      });
      
      // 3秒后重试
      setTimeout(() => {
        this.loadConfigAndRedirect();
      }, 3000);
    }
  },

  /**
   * 重定向到指定页面
   */
  redirectToPage(target) {
    console.log('重定向到:', target);
    
    if (target === 'math') {
      // 跳转到math页面
      wx.redirectTo({
        url: '/pages/math/math'
      });
    } else {
      // 默认跳转到index页面（灵感广场）
      wx.switchTab({
        url: '/pages/index/index'
      });
    }
  },

  /**
   * 手动重试
   */
  onRetry() {
    this.loadConfigAndRedirect();
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})
