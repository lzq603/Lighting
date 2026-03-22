const app = getApp();
const { getConfig } = require('../../utils/request');

// 启动封面页面
Page({
  data: {
    // 封面图片路径
    bgImage: '/images/bg.jpg',
    // 是否显示封面
    showSplash: true,
    // 倒计时时间（秒）
    countdown: 3,
    // 倒计时文本
    countdownText: '3',
    // 配置信息
    config: null,
    // 是否正在加载配置
    loadingConfig: false
  },

  onShow() {
    // 小程序显示时检查登录状态
    app.checkLoginStatus();
  },

  onLoad() {
    console.log('启动封面页面加载');
    
    // 根据新需求，只有配置为跳转index且首次进入才会进入此页面
    // 所以这里直接开始倒计时，倒计时结束后跳转到index
    
    // 检查是否已经显示过启动封面
    const hasShownSplash = wx.getStorageSync('hasShownSplash');
    
    if (hasShownSplash) {
      // 已经显示过，直接跳转到index
      // 这种情况理论上不应该发生，因为empty页面会直接跳转
      this.navigateToIndex();
    } else {
      // 第一次显示，开始倒计时
      this.startCountdown();
    }
  },

  // 开始倒计时
  startCountdown() {
    let countdown = this.data.countdown;
    
    const timer = setInterval(() => {
      countdown--;
      
      if (countdown <= 0) {
        clearInterval(timer);
        // 倒计时结束，标记为已显示并跳转到index
        wx.setStorageSync('hasShownSplash', true);
        this.navigateToIndex();
      } else {
        // 更新倒计时显示
        this.setData({
          countdownText: countdown.toString()
        });
      }
    }, 1000);
  },

  // 跳转到index页面
  navigateToIndex() {
    console.log('跳转到index页面');
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  // 点击跳过
  onSkip() {
    // 标记为已显示
    wx.setStorageSync('hasShownSplash', true);
    // 立即跳转到index
    this.navigateToIndex();
  },

  // 点击封面图片
  onImageTap() {
    // 点击图片也可以跳过
    this.onSkip();
  }
});
