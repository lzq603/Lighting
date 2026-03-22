const { updateUserInfo, uploadAvatar } = require('../../utils/request');
const app = getApp();

Page({
  data: {
    avatarOptions: [
      { url: 'https://randomuser.me/api/portraits/men/1.jpg', name: '默认1' },
      { url: 'https://randomuser.me/api/portraits/women/2.jpg', name: '默认2' },
      { url: 'https://randomuser.me/api/portraits/men/3.jpg', name: '默认3' },
      { url: 'https://randomuser.me/api/portraits/women/4.jpg', name: '默认4' },
      { url: 'https://randomuser.me/api/portraits/men/5.jpg', name: '默认5' },
      { url: 'https://randomuser.me/api/portraits/women/6.jpg', name: '默认6' },
    ],
    wechatAvatar: '',
    wechatNickName: '',
    selectedAvatar: '',
    nickName: '',
    uploading: false,
    user_id: '',
    code: '',
  },

  onShow() {
  },

  onLoad(options) {
    const wechatAvatar = options.avatarUrl ? decodeURIComponent(options.avatarUrl) : '';
    const wechatNickName = options.nickName ? decodeURIComponent(options.nickName) : '';
    const user_id = options.user_id || '';
    const code = options.code || '';
    
    this.setData({
      wechatAvatar,
      wechatNickName,
      selectedAvatar: wechatAvatar || this.data.avatarOptions[0].url,
      nickName: wechatNickName || '用户',
      user_id,
      code,
    });
  },

  onSelectAvatar(e) {
    const { url } = e.currentTarget.dataset;
    this.setData({ selectedAvatar: url });
  },

  useWechatAvatar() {
    if (this.data.wechatAvatar) {
      this.setData({ selectedAvatar: this.data.wechatAvatar });
    } else {
      wx.showToast({ title: '无微信头像', icon: 'none' });
    }
  },

  async onUploadAvatar() {
    try {
      // 使用wx.chooseMedia替换已废弃的wx.chooseImage
      const res = await wx.chooseMedia({
        count: 1,
        mediaType: ['image'],
        sourceType: ['album', 'camera'],
        maxDuration: 30,
        camera: 'back'
      });
      
      if (res.tempFiles && res.tempFiles.length > 0) {
        const tempFilePath = res.tempFiles[0].tempFilePath;
        
        // 显示上传状态
        this.setData({ uploading: true });
        
        try {
          // 上传头像到后端服务器
          const avatarUrl = await uploadAvatar(tempFilePath);
          
          // 更新选中的头像
          this.setData({
            selectedAvatar: avatarUrl,
            uploading: false
          });
          
          wx.showToast({
            title: '头像上传成功',
            icon: 'success'
          });
        } catch (uploadError) {
          this.setData({ uploading: false });
          console.error('头像上传失败:', uploadError);
          
          // 上传失败，不更新头像，让用户选择其他方式
          wx.showToast({
            title: uploadError.message || '上传失败',
            icon: 'none',
            duration: 3000
          });
        }
      }
    } catch (error) {
      console.error('选择图片失败:', error);
      this.setData({ uploading: false });
      
      if (error.errMsg && error.errMsg.includes('cancel')) {
        // 用户取消选择
        return;
      }
      
      wx.showToast({
        title: '选择图片失败',
        icon: 'none'
      });
    }
  },

  onNickNameInput(e) {
    this.setData({ nickName: e.detail.value });
  },

  async onSubmit() {
    if (!this.data.nickName.trim()) {
      wx.showToast({ title: '请输入昵称', icon: 'none' });
      return;
    }

    if (!this.data.user_id) {
      wx.showToast({ title: '用户信息错误，请重新登录', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '保存中...' });

    try {
      // 调用后端API更新用户信息
      const result = await updateUserInfo({
        nickname: this.data.nickName.trim(),
        avatar: this.data.selectedAvatar,
        user_id: this.data.user_id
      });

      if (result.success) {
        // 保存用户信息到本地存储
        wx.setStorageSync('userInfo', {
          id: this.data.user_id,
          nickname: this.data.nickName.trim(),
          avatar: this.data.selectedAvatar,
          points: 0  // 新用户初始积分为0
        });

        // 设置登录状态
        wx.setStorageSync('isLoggedIn', true);
        app.checkLoginStatus();
        wx.hideLoading();
        wx.showToast({
          title: '信息完善成功',
          icon: 'success',
          duration: 1500,
          success: () => {
            // 跳转到首页
            wx.switchTab({ 
              url: '/pages/index/index' 
            });
          },
        });
      } else {
        wx.hideLoading();
        wx.showToast({
          title: result.message || '保存失败',
          icon: 'none'
        });
      }
    } catch (error) {
      wx.hideLoading();
      console.error('保存用户信息失败:', error);
      wx.showToast({
        title: '保存失败，请重试',
        icon: 'none'
      });
    }
  },
});