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

Page({
  data: {
    keyword: '',                // 当前输入关键词
    searchResult: [],            // 搜索结果
    historyList: [],             // 搜索历史
    hotTags: ['AIGC', '办公助手', '图像识别', 'NLP', 'AI绘画', '智能客服', '数据分析'], // 热门标签
    showResult: false,           // 是否显示搜索结果（true时隐藏历史区域）
    loading: false,              // 搜索加载状态
    page: 1,
    pageSize: 10,
    hasMore: true,
    loadingMore: false,
  },

  onShow() {
    // 小程序显示时检查登录状态
    app.checkLoginStatus();
  },

  onLoad() {
    this.loadHistory();
  },

  // 加载搜索历史（从本地缓存）
  loadHistory() {
    const history = wx.getStorageSync('searchHistory') || [];
    this.setData({ historyList: history.slice(0, 10) }); // 最多显示10条
  },

  // 保存历史
  saveHistory(keyword) {
    if (!keyword.trim()) return;
    let history = wx.getStorageSync('searchHistory') || [];
    // 去重，新关键词放前面
    history = [keyword, ...history.filter(item => item !== keyword)];
    if (history.length > 20) history = history.slice(0, 20); // 最多保存20条
    wx.setStorageSync('searchHistory', history);
    this.setData({ historyList: history.slice(0, 10) });
  },

  // 清空历史
  clearHistory() {
    wx.showModal({
      title: '提示',
      content: '确定清空搜索历史吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('searchHistory');
          this.setData({ historyList: [] });
        }
      },
    });
  },

  // 输入事件
  onInput(e) {
    const keyword = e.detail.value;
    this.setData({ keyword });
    // 如果关键词为空，隐藏搜索结果，显示历史区域
    if (!keyword.trim()) {
      this.setData({ showResult: false, searchResult: [] });
    }
  },

  // 点击搜索按钮
  onSearch() {
    const keyword = this.data.keyword.trim();
    if (!keyword) {
      wx.showToast({ title: '请输入关键词', icon: 'none' });
      return;
    }
    this.startSearch(keyword, true);
  },

  // 点击历史标签或热门标签
  onTagClick(e) {
    const keyword = e.currentTarget.dataset.keyword;
    this.setData({ keyword }, () => {
      this.startSearch(keyword, true);
    });
  },

  // 执行搜索
  async startSearch(keyword, refresh = true) {
    this.setData({ loading: true, showResult: true });
    // 保存历史
    this.saveHistory(keyword);

    try {
      const { page, pageSize } = this.data;
      const newPage = refresh ? 1 : page;
      
      // 构建请求参数
      const params = {
        page: newPage,
        limit: pageSize,
        keyword: keyword
      };

      // 调用API搜索
      const response = await getInspirationList(params);
      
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
        
        // 获取统计信息
        const stats = item.stats || {};
        
        return {
          id: item.id || item._id,
          title: item.title || '',
          summary: item.brief || '',
          tags: tags,
          likes: stats.likes || 0,
          comments: stats.comments || 0,
          collects: stats.collections || 0,
          status: item.status || '寻找中',
          user: item.user || {
            nickname: '匿名用户',
            avatar: ''
          },
          createTime: item.created_at ? new Date(item.created_at).getTime() : Date.now(),
          dateStr: formatTime(item.created_at)
        };
      });

      const { searchResult } = this.data;
      const newList = refresh ? dataList : searchResult.concat(dataList);
      const hasMore = dataList.length === pageSize && (newPage * pageSize < total || total === 0);

      this.setData({
        searchResult: newList,
        page: refresh ? 2 : page + 1,
        hasMore,
        loading: false,
        loadingMore: false,
      });
    } catch (error) {
      console.error('搜索失败:', error);
      this.setData({ 
        loading: false, 
        loadingMore: false 
      });
      
      wx.showToast({
        title: '搜索失败，请重试',
        icon: 'none'
      });
    }
  },

  // 上拉加载更多
  onReachBottom() {
    if (this.data.hasMore && !this.data.loadingMore && this.data.keyword.trim()) {
      this.setData({ loadingMore: true });
      this.startSearch(this.data.keyword, false);
    }
  },

  // 清空输入框
  onClearInput() {
    this.setData({ keyword: '', showResult: false, searchResult: [] });
  },

  // 点击结果卡片
  onCardClick(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`,
    });
  },

  // 返回上一页
  onBack() {
    wx.navigateBack();
  },
});