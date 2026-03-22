const { createInspiration, detectSimilarInspirations, getAICompletion, getDeepSeekAI, getToken } = require('../../utils/request');
const app = getApp();
Page({
  data: {
    // 表单数据
    form: {
      title: '',
      summary: '',
      targetUsers: '',    // 驼峰式命名，与wxml一致
      coreFeatures: '',   // 驼峰式命名，与wxml一致
      techStack: '',      // 驼峰式命名，与wxml一致
      businessValue: '',  // 驼峰式命名，与wxml一致
      competitors: '',
      techTags: [],       // 技术标签（可自定义输入）
      sceneTags: [],      // 场景标签（可多选）
      status: '寻找中',   // 项目状态
    },
    // 技术标签输入
    techTagInput: '',
    // 场景标签选项（带选中状态）
    sceneTagOptions: [
      { name: '办公', value: '办公', checked: false },
      { name: '教育', value: '教育', checked: false },
      { name: '生活', value: '生活', checked: false },
      { name: '医疗', value: '医疗', checked: false },
      { name: '金融', value: '金融', checked: false },
      { name: '娱乐', value: '娱乐', checked: false },
    ],
    // 项目状态选项
    statusOptions: ['寻找中', '已组队', '已落地'],
    // 相似灵感检测状态
    similarChecking: false,
    similarList: [], // 相似灵感列表（检测到后显示）
    showSimilar: false,
    // 表单验证错误
    errors: {},
    // 提交中
    submitting: false,
    // 折叠展开状态
    expanded: false, // 是否展开详细字段
  },

  onShow() {
    // 小程序显示时检查登录状态
    app.checkLoginStatus();
  },

  onLoad() {
    // 检查登录状态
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
    }
  },

  // 输入事件
  onInput(e) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    this.setData({
      [`form.${field}`]: value,
    });
    // 清除该字段错误
    if (this.data.errors[field]) {
      const errors = { ...this.data.errors };
      delete errors[field];
      this.setData({ errors });
    }
  },

  // 技术标签输入
  onTechTagInput(e) {
    this.setData({
      techTagInput: e.detail.value,
    });
  },

  // 添加技术标签
  onAddTechTag() {
    const tag = this.data.techTagInput.trim();
    if (!tag) {
      wx.showToast({ title: '请输入标签', icon: 'none' });
      return;
    }
    
    if (tag.length > 10) {
      wx.showToast({ title: '标签不能超过10个字', icon: 'none' });
      return;
    }
    
    const techTags = [...this.data.form.techTags];
    if (techTags.includes(tag)) {
      wx.showToast({ title: '标签已存在', icon: 'none' });
      return;
    }
    
    if (techTags.length >= 5) {
      wx.showToast({ title: '最多添加5个标签', icon: 'none' });
      return;
    }
    
    techTags.push(tag);
    this.setData({
      'form.techTags': techTags,
      techTagInput: '',
    });
  },

  // 删除技术标签
  onRemoveTechTag(e) {
    const { index } = e.currentTarget.dataset;
    const techTags = [...this.data.form.techTags];
    techTags.splice(index, 1);
    this.setData({
      'form.techTags': techTags,
    });
  },

  // 场景标签选择 - 重写逻辑
  onSceneTagChange(e) {
    const selectedValues = e.detail.value;
    console.log('场景标签选择事件:', selectedValues);
    
    // 更新场景标签选项的选中状态
    const sceneTagOptions = this.data.sceneTagOptions.map(option => ({
      ...option,
      checked: selectedValues.includes(option.value)
    }));
    
    // 更新form.sceneTags
    const sceneTags = selectedValues;
    
    this.setData({
      sceneTagOptions: sceneTagOptions,
      'form.sceneTags': sceneTags,
    });
  },

  // 项目状态选择
  onStatusChange(e) {
    this.setData({
      'form.status': this.data.statusOptions[e.detail.value],
    });
  },

  // 检测相似灵感
  async onCheckSimilar() {
    const { title, summary } = this.data.form;
    if (!title || !summary) {
      wx.showToast({ title: '请先填写标题和简介', icon: 'none' });
      return;
    }
    
    this.setData({ similarChecking: true, showSimilar: false });
    
    try {
      // 调用后端相似灵感检测API
      const data = {
        title: title,
        summary: summary,
        limit: 5
      };
      
      const result = await detectSimilarInspirations(data);
      
      // 格式化相似灵感数据
      const similarList = result.map(item => ({
        id: item.id || item._id,
        title: item.title || '',
        summary: item.summary || '',
        similarity: item.similarity || 0
      }));
      
      this.setData({
        similarChecking: false,
        similarList: similarList,
        showSimilar: true,
      });
      
      if (similarList.length === 0) {
        wx.showToast({
          title: '未找到相似灵感',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('检测相似灵感失败:', error);
      this.setData({ similarChecking: false });
      wx.showToast({
        title: '检测失败，请重试',
        icon: 'none'
      });
    }
  },

  // 隐藏相似列表
  hideSimilar() {
    this.setData({ showSimilar: false });
  },

  // 跳转到相似灵感详情
  onSimilarTap(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`,
    });
  },

  // 切换详细字段展开状态
  onToggleExpand() {
    this.setData({
      expanded: !this.data.expanded
    });
  },

  // AI辅助填写 - 使用DeepSeek
  async onAIAssist() {
    const { title, summary, targetUsers } = this.data.form;
    if (!title && !summary) {
      wx.showToast({ 
        title: '请先填写标题或简介', 
        icon: 'none' 
      });
      return;
    }
    
    wx.showLoading({
      title: 'AI灵感生成中...',
      mask: true
    });
    
    try {
      // 调用DeepSeek AI辅助API
      const data = {
        title: title,
        summary: summary,
        target_users: targetUsers,
        fields: ['pain_points', 'core_features', 'tech_stack', 'business_value', 'competitors']
      };
      
      const result = await getDeepSeekAI(data);
      
      if (result.success && result.data) {
        // 更新表单，使用驼峰式变量名
        this.setData({
          'form.targetUsers': result.data.pain_points || '',
          'form.coreFeatures': result.data.core_features || '',
          'form.techStack': result.data.tech_stack || '',
          'form.businessValue': result.data.business_value || '',
          'form.competitors': result.data.competitors || '',
        });
        this.setData({
          'expanded': true
        });
        
        wx.hideLoading();
        wx.showToast({ 
          title: 'AI已生成灵感内容', 
          icon: 'success',
          duration: 2000
        });

        // 如果有警告信息，显示提示
        if (result.warning) {
          setTimeout(() => {
            wx.showToast({
              title: '提示：使用模拟数据',
              icon: 'none',
              duration: 3000
            });
          }, 2000);
        }
      } else {
        wx.hideLoading();
        wx.showToast({
          title: 'AI生成失败，请手动填写',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('AI辅助失败:', error);
      wx.hideLoading();
      wx.showToast({
        title: 'AI生成失败，请手动填写',
        icon: 'none'
      });
    }
  },

  // 表单验证
  validateForm() {
    const { form } = this.data;
    const errors = {};
    
    // 验证标题（必填）
    if (!form.title) {
      errors.title = '标题不能为空';
    } else if (form.title.length > 20) {
      errors.title = '标题不能超过20字';
    }
    
    // 验证简介
    if (form.summary && form.summary.length > 200) {
      errors.summary = '简介不能超过200字';
    }
    
    // 验证其他字段长度限制（选填）
    if (form.targetUsers && form.targetUsers.length > 500) {
      errors.targetUsers = '目标用户与痛点不能超过500字';
    }
    
    if (form.coreFeatures && form.coreFeatures.length > 800) {
      errors.coreFeatures = '核心功能不能超过800字';
    }
    
    if (form.techStack && form.techStack.length > 600) {
      errors.techStack = '技术可行性猜想不能超过600字';
    }
    
    if (form.businessValue && form.businessValue.length > 400) {
      errors.businessValue = '预期价值不能超过400字';
    }
    
    if (form.competitors && form.competitors.length > 300) {
      errors.competitors = '参考/竞品不能超过300字';
    }
    
    this.setData({ errors });
    return Object.keys(errors).length === 0;
  },

  // 提交表单
  async onSubmit() {
    // 检查登录状态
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
    
    // 获取当前用户ID
    const storedUserInfo = wx.getStorageSync('userInfo');
    if (!storedUserInfo || !storedUserInfo.id) {
      wx.showToast({
        title: '用户信息获取失败，请重新登录',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateTo({
          url: '/pages/login/login'
        });
      }, 1500);
      return;
    }
    
    if (!this.validateForm()) {
      wx.showToast({ 
        title: '请检查表单', 
        icon: 'none' 
      });
      return;
    }
    
    this.setData({ submitting: true });
    
    try {
      // 准备提交数据
      const formData = { ...this.data.form };
      
      // 将前端字段名映射为后端期望的字段名
      const submissionData = {
        title: formData.title,
        brief: formData.summary,                 // 后端使用brief，前端使用summary
        pain_points: formData.targetUsers,       // 后端使用pain_points，前端使用targetUsers
        core_features: formData.coreFeatures,    // 转换为下划线
        tech_feasibility: formData.techStack,    // 后端使用tech_feasibility，前端使用techStack
        business_value: formData.businessValue,  // 转换为下划线
        competitors: formData.competitors,
        tags: [...(formData.techTags || []), ...(formData.sceneTags || [])], // 合并标签
        status: formData.status,
        audit_status: 'pending', // 默认待审核
        author_id: storedUserInfo.id             // 添加作者ID
      };
      
      // 调用创建灵感API
      const result = await createInspiration(submissionData);
      
      this.setData({ submitting: false });
      
      // 检查响应结果
      if (result && (result.success || result.id || result._id)) {
        // 创建成功
        wx.showToast({ 
          title: '发布成功', 
          icon: 'success' 
        });
        
        // 返回上一页
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      } else {
        // 响应格式不符合预期，但可能已经创建成功
        console.warn('API响应格式不符合预期:', result);
        wx.showToast({ 
          title: '提交成功，请稍后查看', 
          icon: 'success' 
        });
        
        // 返回上一页
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      }
    } catch (error) {
      console.error('发布失败:', error);
      this.setData({ submitting: false });
      
      let errorMsg = '发布失败，请重试';
      
      // 检查错误消息
      if (error.message && error.message.includes('灵感创建成功')) {
        // 实际上创建成功了，只是响应格式有问题
        errorMsg = '提交成功，请稍后查看';
        wx.showToast({ 
          title: errorMsg, 
          icon: 'success' 
        });
        
        // 返回上一页
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
        return;
      }
      
      if (error.message && error.message.includes('相似')) {
        errorMsg = '请先查看相似灵感';
      }
      
      wx.showToast({
        title: errorMsg,
        icon: 'none'
      });
    }
  },
});