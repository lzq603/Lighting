const { 
  getInspirationDetail, 
  getComments, 
  getSimilarInspirations,
  toggleLike,
  toggleCollect,
  toggleNeed,
  addComment,
  getToken,
  getInteractionStatus,
  evaluateInspiration,
  getInspirationEvaluation,
  getUserPointsInfo
} = require('../../utils/request');

// 格式化日期函数（与首页一致）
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
const app = getApp();

Page({
  data: {
    id: null,
    detail: null,
    comments: [],
    similarList: [],
    loading: true,
    // 底部操作栏状态
    liked: false,
    collected: false,
    // 评论相关
    commentPage: 1,
    commentLimit: 10,
    commentTotal: 0,
    commentHasMore: true,
    commentLoading: false,
    commentSort: 'newest', // newest, oldest, popular
    // 当前用户信息
    currentUser: null,
  },

  onShow() {
    // 小程序显示时检查登录状态
    app.checkLoginStatus();
  },

  onLoad(options) {
    const { id } = options;
    this.setData({ id: id || '' }, () => {
      this.loadDetail();
      this.loadComments();
      //this.loadSimilar();
    });
  },

  // 加载详情
  async loadDetail() {
    try {
      const { id } = this.data;
      if (!id) {
        wx.showToast({
          title: '参数错误',
          icon: 'none'
        });
        return;
      }

      const response = await getInspirationDetail(id);
      
      // 调试：打印响应数据
      console.log('详情页API响应:', response);
      
      // 处理响应格式：可能是 {data: {...}} 或直接是详情对象
      const detail = response.data || response;
      
      if (!detail) {
        throw new Error('未获取到详情数据');
      }
      
      // 格式化数据
      const tags = [];
      if (detail.tech_tags && detail.tech_tags.length > 0) {
        tags.push(...detail.tech_tags);
      }
      if (detail.scene_tags && detail.scene_tags.length > 0) {
        tags.push(...detail.scene_tags);
      }

      // 获取统计信息
      const stats = detail.stats || {};
      
      // 后端返回author字段，前端期望author和user字段
      const author = detail.author || {};
      
      const formattedDetail = {
        id: detail.id || detail._id,
        title: detail.title || '',
        summary: detail.brief || '',                 // 后端返回brief，前端使用summary
        background: detail.pain_points || '',        // 后端返回pain_points，前端使用background
        targetUsers: detail.pain_points || '',       // 后端返回pain_points，前端使用targetUsers
        coreFeatures: detail.core_features || '',    // 改为驼峰式命名
        techStack: detail.tech_feasibility || '',    // 后端返回tech_feasibility，前端使用techStack
        businessValue: detail.business_value || '',  // 改为驼峰式命名
        competitors: detail.competitors || '',
        tags: tags,
        status: detail.status || '寻找中',
        audit_status: detail.audit_status || 'pending',
        likes_count: stats.likes || 0,
        comments_count: stats.comments || 0,
        collects_count: stats.collections || 0,
        needs_count: 0, // 暂时没有这个字段
        view_count: stats.views || 0,
        // 适配WXML中的字段名
        author: {
          id: author.id || null,
          nickName: author.nickname || '匿名用户',
          avatarUrl: author.avatar || ''
        },
        user: {
          nickname: author.nickname || '匿名用户',
          avatar: author.avatar || '',
          tech_profile: {}
        },
        created_at: detail.created_at,
        updated_at: detail.updated_at,
        dateStr: formatTime(detail.created_at)
      };

      console.log('格式化后的详情数据:', formattedDetail);

      this.setData({
        detail: formattedDetail,
        loading: false,
      });
      
      // 加载用户的互动状态
      this.loadUserInteractionStatus();
    } catch (error) {
      console.error('加载详情失败:', error);
      this.setData({ loading: false });
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
    }
  },
  
  // 加载用户的互动状态
  async loadUserInteractionStatus() {
    try {
      const { id } = this.data;
      const token = getToken();
      
      if (!token) {
        // 未登录，设置默认状态
        this.setData({
          liked: false,
          collected: false
        });
        return;
      }
      
      // 获取当前用户信息
      const userInfo = wx.getStorageSync('userInfo');
      const userId = userInfo ? userInfo.id : null;
      
      if (!userId) {
        this.setData({
          liked: false,
          collected: false
        });
        return;
      }
      
      // 调用API获取用户的互动状态
      const response = await getInteractionStatus(id);
      
      console.log('用户互动状态响应:', response);
      
      if (response.success) {
        // API返回格式: {success: true, status: {liked: false, collected: false}, stats: {...}}
        const status = response.status || {};
        this.setData({
          liked: status.liked || false,
          collected: status.collected || false
        });
      } else {
        this.setData({
          liked: false,
          collected: false
        });
      }
    } catch (error) {
      console.error('加载用户互动状态失败:', error);
      // 出错时设置默认状态
      this.setData({
        liked: false,
        collected: false
      });
    }
  },

  // 加载评论（支持分页和排序）
  async loadComments(reset = false) {
    try {
      const { id, commentPage, commentLimit, commentSort, commentLoading } = this.data;
      if (!id || commentLoading) return;
      
      this.setData({ commentLoading: true });
      
      const page = reset ? 1 : commentPage;
      const params = {
        page: page,
        limit: commentLimit,
        sort: commentSort
      };
      
      const response = await getComments(id, params);
      
      // 处理响应格式
      const commentsData = response.data || response;
      const pagination = response.pagination || {};
      
      // 格式化评论数据（适配评论组件期望的格式）
      const formattedComments = commentsData.map(comment => {
        const user = comment.user || {};
        return {
          id: comment.id || comment._id,
          author: {
            id: user.id || null,
            nickName: user.nickname || '匿名用户',
            avatarUrl: user.avatar || ''
          },
          content: comment.content || '',
          likes: comment.likes || 0,
          createTime: comment.created_at ? new Date(comment.created_at).getTime() : Date.now(),
          dateStr: formatTime(comment.created_at),
          replies: [] // 后端暂时不支持回复
        };
      });
      
      // 获取当前用户信息
      const userInfo = wx.getStorageSync('userInfo');
      const currentUser = userInfo ? {
        id: userInfo.id,
        nickname: userInfo.nickname,
        avatar: userInfo.avatar,
        points: userInfo.points
      } : null;
      
      if (reset) {
        // 重置评论列表
        this.setData({
          comments: formattedComments,
          commentPage: 1,
          commentTotal: pagination.total || 0,
          commentHasMore: pagination.has_more || false,
          commentLoading: false,
          currentUser: currentUser
        });
      } else {
        // 追加评论
        const existingComments = this.data.comments || [];
        const newComments = [...existingComments, ...formattedComments];
        
        this.setData({
          comments: newComments,
          commentPage: page + 1,
          commentTotal: pagination.total || 0,
          commentHasMore: pagination.has_more || false,
          commentLoading: false,
          currentUser: currentUser
        });
      }
    } catch (error) {
      console.error('加载评论失败:', error);
      this.setData({ commentLoading: false });
    }
  },
  
  // 加载更多评论
  onLoadMoreComments() {
    const { commentHasMore, commentLoading } = this.data;
    if (commentHasMore && !commentLoading) {
      this.loadComments(false);
    }
  },
  
  // 切换评论排序
  onCommentSortChange(e) {
    const sort = e.currentTarget.dataset.sort;
    if (sort !== this.data.commentSort) {
      this.setData({ commentSort: sort }, () => {
        // 重新加载评论
        this.loadComments(true);
      });
    }
  },

  // 加载相似灵感
  async loadSimilar() {
    try {
      const { id } = this.data;
      if (!id) return;

      const similar = await getSimilarInspirations(id);
      
      // 格式化相似灵感数据
      const formattedSimilar = similar.map(item => {
        const tags = [];
        if (item.tech_tags && item.tech_tags.length > 0) {
          tags.push(...item.tech_tags);
        }
        if (item.scene_tags && item.scene_tags.length > 0) {
          tags.push(...item.scene_tags);
        }
        
        // 后端返回author字段，前端期望user字段
        const author = item.author || {};
        
        return {
          id: item.id || item._id,
          title: item.title || '',
          summary: item.brief || '',  // 后端返回brief，前端使用summary
          tags: tags,
          likes: item.likes_count || (item.likes ? item.likes.length : 0),
          comments: item.comments_count || (item.comments ? item.comments.length : 0),
          status: item.status || '寻找中',
          user: {
            nickname: author.nickname || '匿名用户',
            avatar: author.avatar || ''
          },
          createTime: item.created_at ? new Date(item.created_at).getTime() : Date.now(),
          dateStr: formatTime(item.created_at)
        };
      });

      this.setData({ similarList: formattedSimilar });
    } catch (error) {
      console.error('加载相似灵感失败:', error);
    }
  },

  // 底部操作栏点击
  async onLike() {
    try {
      const { id, liked, detail } = this.data;
      if (!id) return;
      
      // 检查是否登录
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
      
      const result = await toggleLike(id);
      const newLiked = result.liked;
      const likesCount = result.stats.likes || 0;
      
      this.setData({ 
        liked: newLiked,
        'detail.likes_count': likesCount
      });
      
      wx.showToast({ 
        title: newLiked ? '点赞成功' : '取消点赞', 
        icon: 'none' 
      });
    } catch (error) {
      console.error('点赞操作失败:', error);
      wx.showToast({
        title: '操作失败，请重试',
        icon: 'none'
      });
    }
  },
  
  onComment() {
    // 检查是否登录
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
    
    // 显示评论输入框
    wx.showModal({
      title: '添加评论',
      editable: true,
      placeholderText: '请输入评论内容（最多500字）',
      success: async (res) => {
        if (res.confirm && res.content) {
          try {
            const { id } = this.data;
            const comment = await addComment(id, res.content);
            
            // 重新加载评论（重置为第一页）
            this.loadComments(true);
            
            // 更新评论数量
            this.setData({
              'detail.comments_count': (this.data.detail.comments_count || 0) + 1
            });
            
            wx.showToast({
              title: '评论成功',
              icon: 'success'
            });
          } catch (error) {
            console.error('评论失败:', error);
            wx.showToast({
              title: '评论失败，请重试',
              icon: 'none'
            });
          }
        }
      }
    });
  },
  
  async onCollect() {
    try {
      const { id, collected, detail } = this.data;
      if (!id) return;
      
      // 检查是否登录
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
      
      const result = await toggleCollect(id);
      const newCollected = result.collected;
      const collectsCount = result.collects_count || 0;
      
      this.setData({ 
        collected: newCollected,
        'detail.collects_count': collectsCount
      });
      
      wx.showToast({ 
        title: newCollected ? '收藏成功' : '取消收藏', 
        icon: 'none' 
      });
    } catch (error) {
      console.error('收藏操作失败:', error);
      wx.showToast({
        title: '操作失败，请重试',
        icon: 'none'
      });
    }
  },
  
  async onNeed() {
    try {
      const { id, detail } = this.data;
      if (!id) return;
      
      // 检查是否登录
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
      
      const result = await toggleNeed(id);
      const needed = result.needed;
      const needsCount = result.needs_count || 0;
      
      this.setData({
        'detail.needs_count': needsCount
      });
      
      wx.showToast({ 
        title: needed ? '已标记为"我也需要"' : '已取消"我也需要"', 
        icon: 'none' 
      });
    } catch (error) {
      console.error('"我也需要"操作失败:', error);
      wx.showToast({
        title: '操作失败，请重试',
        icon: 'none'
      });
    }
  },
  
  onShare() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline'],
    });
  },
  
  async onContact() {
    try {
      // 检查是否登录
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
      
      // 获取当前用户信息
      const userInfo = wx.getStorageSync('userInfo');
      if (!userInfo) {
        wx.showToast({
          title: '请先完善个人信息',
          icon: 'none'
        });
        return;
      }
      
      // 检查是否联系自己
      const { detail } = this.data;
      if (detail && detail.author && detail.author.id === userInfo.id) {
        wx.showToast({
          title: '不能联系自己',
          icon: 'none'
        });
        return;
      }
      
      // 显示联系对话框
      wx.showModal({
        title: '联系发布者',
        editable: true,
        placeholderText: '请输入您的联系信息和想说的话（将消耗5积分）',
        success: async (res) => {
          if (res.confirm && res.content) {
            if (!res.content.trim()) {
              wx.showToast({
                title: '请输入消息内容',
                icon: 'none'
              });
              return;
            }
            
            // 显示加载中
            wx.showLoading({
              title: '发送中...',
              mask: true
            });
            
            try {
              const { id } = this.data;
              const { contactPublisher } = require('../../utils/request');
              
              // 调用联系发布者API
              const result = await contactPublisher(id, res.content.trim());
              
              wx.hideLoading();
              
              if (result.success || result.message_id) {
                wx.showToast({
                  title: '消息发送成功',
                  icon: 'success'
                });
                
                // 更新用户积分信息
                this.updateUserPointsInfo();
                
                // 可以跳转到消息页面
                setTimeout(() => {
                  wx.showModal({
                    title: '发送成功',
                    content: `消息已发送给发布者，消耗${result.cost_points || 5}积分。是否查看消息？`,
                    confirmText: '查看消息',
                    cancelText: '稍后',
                    success: (modalRes) => {
                      if (modalRes.confirm) {
                        wx.switchTab({
                          url: '/pages/message/message'
                        });
                      }
                    }
                  });
                }, 1000);
              } else {
                wx.showToast({
                  title: result.message || '发送失败',
                  icon: 'none'
                });
              }
            } catch (error) {
              console.error('联系发布者失败:', error);
              wx.showToast({
                title: '发送失败，请重试',
                icon: 'none'
              });
            }
          }
        }
      });
    } catch (error) {
      console.error('联系发布者失败:', error);
      wx.showToast({
        title: '操作失败，请重试',
        icon: 'none'
      });
    }
  },
  
  // AI评估灵感
  async onEvaluate() {
    try {
      const { id, detail } = this.data;
      if (!id) return;
      
      // 检查是否登录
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
      
      // 先检查是否有评估结果
      try {
        const evaluation = await getInspirationEvaluation(id);
        
        if (evaluation && evaluation.success && evaluation.data) {
          // 已有评估结果，直接跳转到评估页面
          wx.navigateTo({
            url: `/packageA/pages/evaluation/evaluation?id=${id}`
          });
          return;
        }
      } catch (error) {
        // 没有评估结果，继续执行评估流程
        console.log('该灵感暂无评估结果，可以进行AI评估');
      }
      
      // 获取用户积分信息
      const currentPoints = this.data.currentUser.points;
      const requiredPoints = 5; // 评估需要5积分（后端设置为5）
      
      if (currentPoints < requiredPoints) {
        wx.showModal({
          title: '积分不足',
          content: `AI评估需要${requiredPoints}积分，您当前有${currentPoints}积分。是否前往赚取积分？`,
          confirmText: '赚取积分',
          cancelText: '取消',
          success: (res) => {
            if (res.confirm) {
              wx.navigateTo({
                url: '/pages/user/user'
              });
            }
          }
        });
        return;
      }
      
      // 确认是否进行评估
      wx.showModal({
        title: 'AI评估',
        content: `AI评估将消耗${requiredPoints}积分，从多个维度分析该灵感创意。是否继续？`,
        confirmText: '确认评估',
        cancelText: '取消',
        success: async (res) => {
          if (res.confirm) {
            // 显示加载中
            wx.showLoading({
              title: 'AI评估中...',
              mask: true
            });
            
            try {
              // 调用评估API
              const result = await evaluateInspiration(id);
              
              wx.hideLoading();
              console.log('评估完成:', result);
              
              if (result.success) {
                wx.showToast({
                  title: '评估成功',
                  icon: 'success'
                });
                
                // 更新用户积分信息
                this.updateUserPointsInfo();
                
                // 跳转到评估结果页面（分包路径）
                setTimeout(() => {
                  wx.navigateTo({
                    url: `/packageA/pages/evaluation/evaluation?id=${id}`
                  });
                }, 1500);
              } else {
                wx.showToast({
                  title: result.message || '评估失败',
                  icon: 'none'
                });
              }
            } catch (error) {
              console.error('AI评估失败:', error);
              wx.hideLoading();
              wx.showToast({
                title: '评估失败，请重试',
                icon: 'none'
              });
            }
          }
        }
      });
    } catch (error) {
      console.error('AI评估失败:', error);
      wx.showToast({
        title: '操作失败，请重试',
        icon: 'none'
      });
    }
  },
  
  // 查看评估结果
  async onViewEvaluation() {
    try {
      const { id } = this.data;
      if (!id) return;
      
      // 检查是否登录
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
      
      // 获取评估结果
      const evaluation = await getInspirationEvaluation(id);
      
      if (evaluation && evaluation.id) {
                // 跳转到评估结果页面（分包路径）
                wx.navigateTo({
                  url: `/packageA/pages/evaluation/evaluation?id=${id}`
                });
      } else {
        wx.showToast({
          title: '暂无评估结果',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('查看评估结果失败:', error);
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
    }
  },
  
  // 更新用户积分信息
  async updateUserPointsInfo() {
    try {
      const token = getToken();
      if (!token) return;
      
      const pointsInfo = await getUserPointsInfo();
      
      // 可以在这里更新页面上的积分显示
      console.log('用户积分信息:', pointsInfo);
    } catch (error) {
      console.error('更新用户积分信息失败:', error);
    }
  }
});
