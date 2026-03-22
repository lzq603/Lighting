const { getInspirationList } = require('../../utils/request');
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

// 标签映射
const tagMap = {
  'aigc': 'AIGC',
  'office': '办公助手',
  'life': '生活娱乐',
  'nlp': 'NLP',
  'cv': 'CV',
  'edu': '教育',
  'medical': '医疗',
};

// 反向标签映射
const reverseTagMap = {
  'AIGC': 'aigc',
  '办公助手': 'office',
  '生活娱乐': 'life',
  'NLP': 'nlp',
  'CV': 'cv',
  '教育': 'edu',
  '医疗': 'medical',
};

// 应用领域映射
const applicationFieldMap = {
  'education': '教育',
  'medical': '医疗',
  'finance': '金融',
  'office': '办公',
  'life': '生活',
  'entertainment': '娱乐',
  'ecommerce': '电商',
  'social': '社交',
};

Page({
  data: {
    // 分类标签
    tabs: [
      { id: 'all', name: '全部' },
      { id: 'aigc', name: 'AIGC' },
      { id: 'office', name: '办公助手' },
      { id: 'life', name: '生活娱乐' },
      { id: 'nlp', name: 'NLP' },
      { id: 'cv', name: 'CV' },
      { id: 'edu', name: '教育' },
      { id: 'medical', name: '医疗' },
    ],
    currentTab: 'all',
    // 热门分类
    currentCategory: 'all',
    // 排序
    sortType: 'latest', // 'latest' 或 'hottest'
    sortText: '最新',
    // 列表数据
    list: [],
    page: 1,
    pageSize: 10,
    hasMore: true,
    loading: false,
    // 搜索框关键词
    keyword: '',
  },

  onShow() {
    // 小程序显示时检查登录状态
    app.checkLoginStatus();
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

  // 加载数据
  async loadData(refresh = false, callback) {
    const { page, pageSize, sortType, currentTab, currentCategory, list, keyword } = this.data;
    const newPage = refresh ? 1 : page;
    
    if (refresh) {
      this.setData({ loading: true, hasMore: true });
    } else {
      if (!this.data.hasMore) return;
      this.setData({ loading: true });
    }

    try {
      // 构建请求参数
      const params = {
        page: newPage,
        limit: pageSize,
        sort: sortType === 'latest' ? 'latest' : 'hot'
      };

      // 添加关键词搜索
      if (keyword) {
        params.keyword = keyword;
      }

      // 添加应用领域筛选
      if (currentCategory !== 'all') {
        const fieldName = applicationFieldMap[currentCategory];
        if (fieldName) {
          // 后端API使用application_fields参数
          params.application_fields = fieldName;
        }
      }

      // 添加分类筛选（技术标签）
      if (currentTab !== 'all') {
        const tagName = tagMap[currentTab];
        if (tagName) {
          // 后端API使用tags参数
          params.tags = tagName;
        }
      }

      // 调用API获取数据
      const response = await getInspirationList(params);
      
      // 处理返回数据
      let dataList = response.data || [];
      const total = response.pagination?.total || dataList.length;
      
      // 格式化数据
      dataList = dataList.map(item => {
        // 转换后端数据格式为前端需要的格式
        const tags = [];
        if (item.tech_tags && item.tech_tags.length > 0) {
          tags.push(...item.tech_tags);
        }
        if (item.scene_tags && item.scene_tags.length > 0) {
          tags.push(...item.scene_tags);
        }
        
        // 获取统计信息
        const stats = item.stats || {};
        
        // 后端返回author字段，前端期望user字段
        const author = item.author || {};
        
        return {
          id: item.id || item._id,
          title: item.title || '',
          summary: item.brief || '',  // 后端返回brief，前端使用summary
          tags: tags,
          likes: stats.likes || 0,
          comments: stats.comments || 0,
          collects: stats.collections || 0,
          status: item.status || '寻找中',
          user: {
            nickname: author.nickname || '匿名用户',
            avatar: author.avatar || ''
          },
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
      });

      if (callback) callback();
    } catch (error) {
      console.error('加载数据失败:', error);
      this.setData({ loading: false });
      
      // 显示错误提示
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
      
      if (callback) callback();
    }
  },

  // 切换分类
  onTabChange(e) {
    const { id } = e.detail;
    this.setData({ currentTab: id }, () => {
      this.loadData(true);
    });
  },

  // 切换排序
  onSortChange() {
    const newSort = this.data.sortType === 'latest' ? 'hottest' : 'latest';
    const sortText = newSort === 'latest' ? '最新' : '最热';
    this.setData({ sortType: newSort, sortText }, () => {
      this.loadData(true);
    });
  },

  // 点击搜索框（可跳转到搜索页）
  onSearchTap() {
    wx.navigateTo({
      url: '/pages/search/search',
    });
  },

  // 点击卡片进入详情
  onCardClick(e) {
    const { id } = e.detail;
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`,
    });
  },

  // 跳转到发布页
  onPublishTap() {
    wx.navigateTo({
      url: '/pages/publish/publish',
    });
  },

  // 热门分类切换
  onCategoryChange(e) {
    const category = e.currentTarget.dataset.category;
    this.setData({ 
      currentCategory: category,
      currentTab: 'all' // 重置技术标签
    }, () => {
      // 这里可以根据category进行筛选
      // 暂时先重新加载数据
      this.loadData(true);
    });
  }
});
