// 统一请求工具函数
const config = require('../config.js');

// 获取token
const getToken = () => {
  return wx.getStorageSync('token') || '';
};

// 获取refresh token
const getRefreshToken = () => {
  return wx.getStorageSync('refresh_token') || '';
};

// 保存token
const saveToken = (token, refreshToken) => {
  wx.setStorageSync('token', token);
  if (refreshToken) {
    wx.setStorageSync('refresh_token', refreshToken);
  }
};

// 清除token
const clearToken = () => {
  wx.removeStorageSync('token');
  wx.removeStorageSync('refresh_token');
};

// 检查token是否过期
const isTokenExpired = () => {
  const token = getToken();
  if (!token) return true;
  
  try {
    // 简单检查token格式，实际应该解析JWT
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    
    // 这里可以添加更复杂的过期检查
    return false;
  } catch (error) {
    return true;
  }
};

// 刷新token（简化版本，我们的后端可能没有实现token刷新）
const refreshToken = () => {
  return new Promise((resolve, reject) => {
    // 直接返回当前token，或者重新登录
    const token = getToken();
    if (token) {
      resolve(token);
    } else {
      reject(new Error('请重新登录'));
    }
  });
};

// 统一请求函数
const request = (options) => {
  return new Promise((resolve, reject) => {
    const {
      url,
      method = 'GET',
      data = {},
      header = {},
      needAuth = true,
      showLoading = true,
      loadingText = '加载中...'
    } = options;
    
    let loadingShown = false;
    
    // 显示加载提示
    if (showLoading) {
      wx.showLoading({
        title: loadingText,
        mask: true
      });
      loadingShown = true;
    }
    
    // 构建请求头
    const headers = {
      'Content-Type': 'application/json',
      ...header
    };
    
    // 添加认证token
    if (needAuth) {
      const token = getToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }
    
    // 构建完整URL
    const fullUrl = url.startsWith('http') ? url : `${config.apiBaseUrl}${url}`;
    
    // 发送请求
    wx.request({
      url: fullUrl,
      method: method,
      data: method === 'GET' ? data : JSON.stringify(data),
      header: headers,
      timeout: config.timeout,
      success: async (res) => {
        // 隐藏加载提示
        if (loadingShown) {
          wx.hideLoading();
          loadingShown = false;
        }
        
        // 处理响应
        if (res.statusCode === 200 || res.statusCode === 201) {
          resolve(res.data);
        } else if (res.statusCode === 401 && needAuth) {
          // token过期，尝试刷新
          try {
            const newToken = await refreshToken();
            // 使用新token重试请求
            headers['Authorization'] = `Bearer ${newToken}`;
            
            wx.request({
              url: fullUrl,
              method: method,
              data: method === 'GET' ? data : JSON.stringify(data),
              header: headers,
              timeout: config.timeout,
              success: (retryRes) => {
                if (loadingShown) {
                  wx.hideLoading();
                  loadingShown = false;
                }
                
                if (retryRes.statusCode === 200) {
                  resolve(retryRes.data);
                } else {
                  // 刷新后仍然失败，跳转到登录页
                  clearToken();
                  wx.showToast({
                    title: '登录已过期，请重新登录',
                    icon: 'none'
                  });
                  setTimeout(() => {
                    wx.navigateTo({
                      url: '/pages/login/login'
                    });
                  }, 1500);
                  reject(new Error('认证失败'));
                }
              },
              fail: (retryError) => {
                if (loadingShown) {
                  wx.hideLoading();
                  loadingShown = false;
                }
                
                clearToken();
                wx.showToast({
                  title: '登录已过期，请重新登录',
                  icon: 'none'
                });
                setTimeout(() => {
                  wx.navigateTo({
                    url: '/pages/login/login'
                  });
                }, 1500);
                reject(retryError);
              }
            });
          } catch (refreshError) {
            if (loadingShown) {
              wx.hideLoading();
              loadingShown = false;
            }
            
            // 刷新失败，跳转到登录页
            clearToken();
            wx.showToast({
              title: '登录已过期，请重新登录',
              icon: 'none'
            });
            setTimeout(() => {
              wx.navigateTo({
                url: '/pages/login/login'
              });
            }, 1500);
            reject(refreshError);
          }
        } else {
          // 其他错误
          const errorMsg = res.data?.error || res.data?.message || `请求失败: ${res.statusCode}`;
          // wx.showToast({
          //   title: errorMsg,
          //   icon: 'none'
          // });
          reject(new Error(errorMsg));
        }
      },
      fail: (error) => {
        // 隐藏加载提示
        if (loadingShown) {
          wx.hideLoading();
          loadingShown = false;
        }
        
        // 网络错误
        wx.showToast({
          title: '网络连接失败',
          icon: 'none'
        });
        reject(error);
      }
    });
  });
};

// 快捷方法
const get = (url, data = {}, options = {}) => {
  return request({
    url,
    method: 'GET',
    data,
    ...options
  });
};

const post = (url, data = {}, options = {}) => {
  return request({
    url,
    method: 'POST',
    data,
    ...options
  });
};

const put = (url, data = {}, options = {}) => {
  return request({
    url,
    method: 'PUT',
    data,
    ...options
  });
};

const del = (url, data = {}, options = {}) => {
  return request({
    url,
    method: 'DELETE',
    data,
    ...options
  });
};

// 微信登录
const wechatLogin = (code) => {
  return post('/auth/login/', { code }, { needAuth: false });
};

// 获取用户信息
const getUserInfo = (user_id = '') => {
  return new Promise(async (resolve, reject) => {
    try {
      let response;
      if (user_id) {
        response = await get(`/auth/profile/${user_id}/`);
      } else {
        response = await get('/auth/profile/');
      }
      
      // 处理后端返回格式：{success: true, user: {...}}
      if (response.success && response.user) {
        resolve(response.user);
      } else {
        // 如果没有user字段，直接返回response（兼容旧格式）
        resolve(response);
      }
    } catch (error) {
      reject(error);
    }
  });
};

// 上传头像（真正的文件上传功能）
const uploadAvatar = (filePath) => {
  return new Promise((resolve, reject) => {
    // 显示上传进度
    wx.showLoading({
      title: '上传中...',
      mask: true
    });
    
    // 获取token
    const token = getToken();
    if (!token) {
      wx.hideLoading();
      reject(new Error('请先登录'));
      return;
    }
    
    // 将图片转换为base64（因为我们的后端API支持base64上传）
    wx.getFileSystemManager().readFile({
      filePath: filePath,
      encoding: 'base64',
      success: (res) => {
        const base64Data = res.data;
        
        // 构建完整的data URL
        let mimeType = 'image/jpeg';
        if (filePath.toLowerCase().endsWith('.png')) {
          mimeType = 'image/png';
        } else if (filePath.toLowerCase().endsWith('.gif')) {
          mimeType = 'image/gif';
        }
        
        const dataUrl = `data:${mimeType};base64,${base64Data}`;
        
        // 调用后端API上传头像（使用base64方式）
        post('/auth/upload-avatar/', {
          avatar_base64: dataUrl
        }, {
          showLoading: false // 已经显示了loading
        }).then(response => {
          wx.hideLoading();
          if (response.success) {
            resolve(response.avatar_url);
          } else {
            reject(new Error(response.error || '上传失败'));
          }
        }).catch(error => {
          wx.hideLoading();
          reject(error);
        });
      },
      fail: (error) => {
        wx.hideLoading();
        console.error('读取文件失败:', error);
        
        // 如果无法读取为base64，尝试使用wx.uploadFile上传
        wx.showModal({
          title: '提示',
          content: '读取图片失败，是否尝试直接上传文件？',
          showCancel: true,
          cancelText: '取消',
          confirmText: '重试',
          success: (modalRes) => {
            if (modalRes.confirm) {
              // 使用wx.uploadFile上传
              wx.uploadFile({
                url: `${config.apiBaseUrl}/auth/upload-avatar/`,
                filePath: filePath,
                name: 'avatar',
                header: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'multipart/form-data'
                },
                success: (uploadRes) => {
                  if (uploadRes.statusCode === 200) {
                    try {
                      const data = JSON.parse(uploadRes.data);
                      if (data.success) {
                        resolve(data.avatar_url);
                      } else {
                        reject(new Error(data.error || '上传失败'));
                      }
                    } catch (parseError) {
                      reject(new Error('解析响应失败'));
                    }
                  } else {
                    reject(new Error(`上传失败: ${uploadRes.statusCode}`));
                  }
                },
                fail: (uploadError) => {
                  reject(new Error('文件上传失败，请重试'));
                }
              });
            } else {
              reject(new Error('上传已取消'));
            }
          }
        });
      }
    });
  });
};

// 更新用户信息
const updateUserInfo = (data) => {
  const user_id = data.user_id;
  if (user_id) {
    return put(`/auth/profile/${user_id}/`, data);
  }
  return put('/auth/profile/', data);
};

// 获取技术档案
const getTechProfile = () => {
  return get('/auth/tech-profile/');
};

// 更新技术档案
const updateTechProfile = (data) => {
  return put('/auth/tech-profile/', data);
};

// 获取用户统计
const getUserStats = () => {
  return get('/auth/stats/');
};

// 获取灵感列表
const getInspirationList = (params = {}) => {
  return get('/inspirations/', params, { needAuth: false });
};

// 获取灵感详情
const getInspirationDetail = (id) => {
  return get(`/inspirations/${id}/`, {}, { needAuth: false });
};

// 创建灵感
const createInspiration = (data) => {
  return post('/inspirations/', data);
};

// 更新灵感
const updateInspiration = (id, data) => {
  return put(`/inspirations/${id}/`, data);
};

// 删除灵感
const deleteInspiration = (id) => {
  return del(`/inspirations/${id}/`);
};

// 点赞/取消点赞
const toggleLike = (id) => {
  // 获取当前用户ID
  const userInfo = wx.getStorageSync('userInfo');
  const userId = userInfo ? userInfo.id : null;
  
  if (!userId) {
    return Promise.reject(new Error('用户未登录或用户信息不完整'));
  }
  
  return post(`/inspirations/${id}/like/`, { user_id: userId });
};

// 收藏/取消收藏
const toggleCollect = (id) => {
  // 获取当前用户ID
  const userInfo = wx.getStorageSync('userInfo');
  const userId = userInfo ? userInfo.id : null;
  
  if (!userId) {
    return Promise.reject(new Error('用户未登录或用户信息不完整'));
  }
  
  return post(`/inspirations/${id}/collect/`, { user_id: userId });
};

// "我也需要"/取消
const toggleNeed = (id) => {
  // 获取当前用户ID
  const userInfo = wx.getStorageSync('userInfo');
  const userId = userInfo ? userInfo.id : null;
  
  if (!userId) {
    return Promise.reject(new Error('用户未登录或用户信息不完整'));
  }
  
  return post(`/inspirations/${id}/need/`, { user_id: userId });
};

// 获取评论列表
const getComments = (id, params = {}) => {
  return get(`/inspirations/${id}/comment/`, params, { needAuth: false });
};

// 添加评论
const addComment = (id, content) => {
  // 获取当前用户ID
  const userInfo = wx.getStorageSync('userInfo');
  const userId = userInfo ? userInfo.id : null;
  
  if (!userId) {
    return Promise.reject(new Error('用户未登录或用户信息不完整'));
  }
  
  return post(`/inspirations/${id}/comment/`, { 
    user_id: userId,
    content: content 
  });
};

// 获取相似灵感
const getSimilarInspirations = (id) => {
  return get(`/inspirations/${id}/similar/`, {}, { needAuth: false });
};

// 获取用户发布的灵感
const getUserInspirations = (params = {}) => {
  const userInfo = wx.getStorageSync('userInfo');
  const userId = userInfo ? userInfo.id : null;
  
  if (!userId) {
    return Promise.reject(new Error('用户未登录或用户信息不完整'));
  }
  
  return get(`/inspirations/user/${userId}/`, params);
};

// 获取用户收藏的灵感
const getUserCollections = (params = {}) => {
  const userInfo = wx.getStorageSync('userInfo');
  const userId = userInfo ? userInfo.id : null;
  
  if (!userId) {
    return Promise.reject(new Error('用户未登录或用户信息不完整'));
  }
  
  return get(`/collections/user/${userId}/`, params);
};

// 获取用户互动状态（点赞、收藏状态）
const getInteractionStatus = (id) => {
  // 获取当前用户ID
  const userInfo = wx.getStorageSync('userInfo');
  const userId = userInfo ? userInfo.id : null;
  
  if (!userId) {
    return Promise.reject(new Error('用户未登录或用户信息不完整'));
  }
  
  return get(`/inspirations/${id}/status/`, { user_id: userId });
};

// 获取消息列表
const getMessages = (params = {}) => {
  return get('/messages/', params);
};

// 获取消息详情
const getMessageDetail = (id) => {
  return get(`/messages/${id}/`);
};

// 标记消息为已读
const markMessageAsRead = (id) => {
  return put(`/messages/${id}/`);
};

// 删除消息
const deleteMessage = (id) => {
  return del(`/messages/${id}/`);
};

// 标记所有消息为已读
const markAllMessagesAsRead = () => {
  return post('/messages/mark-all-read/');
};

// 获取未读消息数量
const getUnreadMessageCount = () => {
  return get('/messages/unread-count/');
};

// 联系发布者
const contactPublisher = (inspirationId, message) => {
  return post('/messages/contact/', { inspiration_id: inspirationId, message });
};

// 获取积分记录
const getPointsLogs = (params = {}) => {
  return get('/points/logs/', params);
};

// 获取积分统计
const getPointsSummary = () => {
  return get('/points/summary/');
};

// 获取积分规则
const getPointsRules = () => {
  return get('/points/rules/', {}, { needAuth: false });
};

// 检查每日限制
const checkDailyLimit = (action) => {
  return get('/points/check-limit/', { action });
};

// 相似灵感检测
const detectSimilarInspirations = (data) => {
  return post('/ai/similar/', data);
};

// AI自动补全
const getAICompletion = (data) => {
  return post('/ai/completion/', data);
};

// DeepSeek AI辅助填充
const getDeepSeekAI = (data) => {
  return post('/ai/deepseek/', data);
};

// AI评估灵感创意
const evaluateInspiration = (inspirationId) => {
  return post('/ai/evaluate/', { inspiration_id: inspirationId });
};

// 获取灵感评估结果
const getInspirationEvaluation = (inspirationId) => {
  return get(`/ai/evaluation/${inspirationId}/`);
};

// 获取用户积分信息
const getUserPointsInfo = () => {
  return get('/points/summary/');
};

// 获取配置信息
const getConfig = (key = 'entry_redirect') => {
  return get('/config/', { key }, { needAuth: false });
};

module.exports = {
  request,
  get,
  post,
  put,
  del,
  getToken,
  saveToken,
  clearToken,
  wechatLogin,
  getUserInfo,
  uploadAvatar,
  updateUserInfo,
  getTechProfile,
  updateTechProfile,
  getUserStats,
  getInspirationList,
  getInspirationDetail,
  createInspiration,
  updateInspiration,
  deleteInspiration,
  toggleLike,
  toggleCollect,
  toggleNeed,
  getComments,
  addComment,
  getSimilarInspirations,
  getUserInspirations,
  getUserCollections,
  getInteractionStatus,
  getMessages,
  getMessageDetail,
  markMessageAsRead,
  deleteMessage,
  markAllMessagesAsRead,
  getUnreadMessageCount,
  contactPublisher,
  getPointsLogs,
  getPointsSummary,
  getPointsRules,
  checkDailyLimit,
  detectSimilarInspirations,
  getAICompletion,
  getDeepSeekAI,
  evaluateInspiration,
  getInspirationEvaluation,
  getUserPointsInfo,
  getConfig
};
