// app.js
const { getToken, clearToken } = require('./utils/request');

App({
  onLaunch() {
    // 初始化时检查登录状态
    this.checkLoginStatus();
    
    // 检查更新
    this.checkUpdate();
  },
  
  onShow() {
    // 小程序显示时检查登录状态
    // this.checkLoginStatus();
  },
  
  // 检查登录状态
  checkLoginStatus() {
    const token = getToken();
    console.log("Token如下：", token)
    if (token) {
      // token存在，更新全局数据
      const userInfo = wx.getStorageSync('userInfo');
      if (userInfo) {
        this.globalData.userInfo = userInfo;
        this.globalData.token = token;
      } else {
        // 用户信息不存在，清除token
        clearToken();
        this.globalData.userInfo = null;
        this.globalData.token = '';
      }
    } else {
      this.globalData.userInfo = null;
      this.globalData.token = '';
    }
  },
  
  // 检查更新
  checkUpdate() {
    if (wx.canIUse('getUpdateManager')) {
      const updateManager = wx.getUpdateManager();
      
      updateManager.onCheckForUpdate(function (res) {
        // 请求完新版本信息的回调
        console.log('是否有新版本:', res.hasUpdate);
      });
      
      updateManager.onUpdateReady(function () {
        wx.showModal({
          title: '更新提示',
          content: '新版本已经准备好，是否重启应用？',
          success: function (res) {
            if (res.confirm) {
              // 新的版本已经下载好，调用 applyUpdate 应用新版本并重启
              updateManager.applyUpdate();
            }
          }
        });
      });
      
      updateManager.onUpdateFailed(function () {
        // 新版本下载失败
        wx.showModal({
          title: '更新失败',
          content: '新版本下载失败，请检查网络后重试',
          showCancel: false
        });
      });
    }
  },
  
  // 全局数据
  globalData: {
    userInfo: null,
    token: '',
    config: {
      apiBaseUrl: 'http://127.0.0.1:8000/api',
      debug: true
    }
  },
  
  // 设置用户信息
  setUserInfo(userInfo) {
    this.globalData.userInfo = userInfo;
    wx.setStorageSync('userInfo', userInfo);
  },
  
  // 清除用户信息
  clearUserInfo() {
    this.globalData.userInfo = null;
    this.globalData.token = '';
    wx.removeStorageSync('userInfo');
    clearToken();
  },
  
  // 设置token
  setToken(token) {
    this.globalData.token = token;
  },
  
  // 获取用户信息
  getUserInfo() {
    return this.globalData.userInfo;
  },
  
  // 检查是否登录
  isLoggedIn() {
    return !!this.globalData.token && !!this.globalData.userInfo;
  }
})
