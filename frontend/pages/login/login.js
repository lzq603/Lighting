const { wechatLogin, saveToken } = require('../../utils/request');
const app = getApp();

Page({
  data: {
    canIUseGetUserProfile: false,
    isLogining: false,
  },

  onLoad() {
    if (wx.getUserProfile) {
      this.setData({ canIUseGetUserProfile: true });
    }
  },

  handleLogin() {
    if (this.data.isLogining) return;
    console.log(this.data.canIUseGetUserProfile);
    if (this.data.canIUseGetUserProfile) {
      this.getUserProfile();
    } else {
      this.fallbackLogin();
    }
  },

  getUserProfile() {
    this.setData({ isLogining: true });

    // 先获取微信code
    wx.login({
      success: async (loginRes) => {
        if (loginRes.code) {
          try {
            // 调用后端微信登录接口，只传递code
            const loginData = await wechatLogin(loginRes.code);
            
            // 检查是否需要完善信息
            if (loginData.need_perfect_info) {
              // 新用户，跳转到完善信息页
              // 保存token，即使需要完善信息也要保存，因为完善信息页面需要token
              if (loginData.token) {
                wx.setStorageSync('token', loginData.token);
              }
              
              wx.navigateTo({
                url: `/pages/perfect-info/perfect-info?code=${loginRes.code}&user_id=${loginData.user_id}`,
              });
              this.setData({ isLogining: false });
              return;
            }
            
            // 保存用户信息到本地存储
            wx.setStorageSync('userInfo', {
              id: loginData.user_id,
              nickname: loginData.nickname || '微信用户',
              avatar: loginData.avatar || '',
              points: loginData.points || 0
            });
            
            // 设置登录状态
            wx.setStorageSync('isLoggedIn', true);
            
            // 保存后端返回的真实token
            if (loginData.token) {
              wx.setStorageSync('token', loginData.token);
            } else {
              // 如果没有token，保存一个虚拟token作为后备
              wx.setStorageSync('token', 'wechat-login-token-' + loginData.user_id);
            }
            app.checkLoginStatus();
            // 显示登录成功提示
            wx.showToast({
              title: '登录成功',
              icon: 'success',
              duration: 1500
            });
            
            // 延迟后返回上一页或跳转到首页
            setTimeout(() => {
              // 检查是否有返回页面
              const pages = getCurrentPages();
              if (pages.length > 1) {
                wx.navigateBack();
              } else {
                wx.switchTab({
                  url: '/pages/index/index'
                });
              }
            }, 1500);
            
          } catch (error) {
            console.error('登录失败:', error);
            wx.showToast({
              title: '登录失败，请重试',
              icon: 'none'
            });
          }
          
          this.setData({ isLogining: false });
        } else {
          wx.showToast({
            title: '登录失败，请重试',
            icon: 'none'
          });
          this.setData({ isLogining: false });
        }
      },
      fail: (err) => {
        console.error('微信登录失败', err);
        wx.showToast({
          title: '登录失败，请重试',
          icon: 'none'
        });
        this.setData({ isLogining: false });
      }
    });
  },

  fallbackLogin() {
    // 老接口兼容（不推荐）
    this.setData({ isLogining: true });
    
    wx.login({
      success: async (loginRes) => {
        if (loginRes.code) {
          wx.getUserInfo({
            success: async (res) => {
              try {
                // 调用后端微信登录接口
                const loginData = await wechatLogin(loginRes.code);
                
                // 检查是否需要完善信息
                if (loginData.need_perfect_info) {
                  // 新用户，跳转到完善信息页
                  // 保存token，即使需要完善信息也要保存，因为完善信息页面需要token
                  if (loginData.token) {
                    wx.setStorageSync('token', loginData.token);
                    // 保存用户信息到本地存储
                    wx.setStorageSync('userInfo', {
                      id: loginData.user_id,
                      nickname: '微信用户',
                      avatar: this.data.selectedAvatar,
                      points: 0  // 新用户初始积分为0
                    });

                    // 设置登录状态
                    wx.setStorageSync('isLoggedIn', true);
                  }
                  
                  wx.navigateTo({
                    url: `/pages/perfect-info/perfect-info?avatarUrl=${encodeURIComponent(res.userInfo.avatarUrl)}&nickName=${encodeURIComponent(res.userInfo.nickName)}&code=${loginRes.code}&user_id=${loginData.user_id}`,
                  });
                  this.setData({ isLogining: false });
                  return;
                }
                
                // 保存用户信息到本地存储
                wx.setStorageSync('userInfo', {
                  ...res.userInfo,
                  id: loginData.user_id,
                  nickname: res.userInfo.nickName,
                  avatar: res.userInfo.avatarUrl,
                  points: loginData.points || 0
                });
                
                // 设置登录状态
                wx.setStorageSync('isLoggedIn', true);
                
                // 保存后端返回的真实token
                if (loginData.token) {
                  wx.setStorageSync('token', loginData.token);
                } else {
                  // 如果没有token，保存一个虚拟token作为后备
                  wx.setStorageSync('token', 'wechat-login-token-' + loginData.user_id);
                }
                
                // 显示登录成功提示
                wx.showToast({
                  title: '登录成功',
                  icon: 'success',
                  duration: 1500
                });
                
                // 延迟后返回上一页或跳转到首页
                setTimeout(() => {
                  const pages = getCurrentPages();
                  if (pages.length > 1) {
                    wx.navigateBack();
                  } else {
                    wx.switchTab({
                      url: '/pages/index/index'
                    });
                  }
                }, 1500);
                
              } catch (error) {
                console.error('登录失败:', error);
                wx.showToast({
                  title: '登录失败，请重试',
                  icon: 'none'
                });
              }
              
              this.setData({ isLogining: false });
            },
            fail: () => {
              wx.showToast({ 
                title: '登录失败，请重试', 
                icon: 'none' 
              });
              this.setData({ isLogining: false });
            },
          });
        } else {
          wx.showToast({
            title: '登录失败，请重试',
            icon: 'none'
          });
          this.setData({ isLogining: false });
        }
      },
      fail: (err) => {
        console.error('微信登录失败', err);
        wx.showToast({
          title: '登录失败，请重试',
          icon: 'none'
        });
        this.setData({ isLogining: false });
      }
    });
  },

  viewUserAgreement() {
    wx.showToast({ title: '用户协议（开发中）', icon: 'none' });
  },

  viewPrivacyPolicy() {
    wx.showToast({ title: '隐私政策（开发中）', icon: 'none' });
  },
});
