const { 
  getInspirationEvaluation,
  getInspirationDetail
} = require('../../../utils/request');

// 引入Echarts
const echarts = require('../../libs/ec-canvas/echarts');

Page({
  data: {
    id: null,
    evaluation: null,
    inspiration: null,
    loading: true,
    // Echarts相关
    ec: {
      lazyLoad: true
    },
    chart: null,
    // 评估维度（与后端保持一致）
    dimensions: [
      { name: '创新性', key: 'innovation' },
      { name: '技术可行性', key: 'feasibility' },
      { name: '市场需求', key: 'market_demand' },
      { name: '商业价值', key: 'business_value' },
      { name: '竞争环境', key: 'competition' },
      { name: '社会价值', key: 'social_value' }
    ]
  },

  onLoad(options) {
    const { id } = options;
    this.setData({ id: id || '' }, () => {
      this.loadData();
    });
  },

  // 加载数据
  async loadData() {
    try {
      const { id } = this.data;
      if (!id) {
        wx.showToast({
          title: '参数错误',
          icon: 'none'
        });
        return;
      }

      // 并行加载评估结果和灵感详情
      const [evaluation, inspiration] = await Promise.all([
        getInspirationEvaluation(id),
        getInspirationDetail(id)
      ]);

      console.log('评估结果:', evaluation);
      console.log('灵感详情:', inspiration);

      // 处理评估数据
      const processedEvaluation = this.processEvaluationData(evaluation.data);
      
      // 处理灵感数据
      const processedInspiration = this.processInspirationData(inspiration.data);

      this.setData({
        evaluation: processedEvaluation,
        inspiration: processedInspiration,
        loading: false
      }, () => {
        // 初始化图表
        this.initChart();
      });
    } catch (error) {
      console.error('加载数据失败:', error);
      this.setData({ loading: false });
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
    }
  },

  // 处理评估数据
  processEvaluationData(evaluation) {
    if (!evaluation) return null;
    
    // 确保有评估分数
    const scores = evaluation.scores || {};
    
    // 计算平均分（使用新的维度键）
    const dimensionKeys = ['innovation', 'feasibility', 'market_demand', 'business_value', 'competition', 'social_value'];
    const validScores = dimensionKeys.filter(key => scores[key] !== undefined).map(key => scores[key]);
    const averageScore = validScores.length > 0 ? 
      (validScores.reduce((sum, score) => sum + score, 0) / validScores.length).toFixed(1) : 0;
    
    // 格式化日期
    const formatDate = (timestamp) => {
      if (!timestamp) return '';
      const date = new Date(timestamp);
      return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
    };
    
    return {
      id: evaluation.id || evaluation._id,
      inspiration_id: evaluation.inspiration_id,
      scores: scores,
      average_score: parseFloat(averageScore),
      overall_rating: evaluation.overall_rating || '',
      strengths: evaluation.strengths || [],
      weaknesses: evaluation.weaknesses || [],
      suggestions: evaluation.suggestions || [],
      created_at: evaluation.created_at,
      created_at_str: formatDate(evaluation.created_at),
      evaluator: evaluation.evaluator || 'AI评估系统'
    };
  },

  // 处理灵感数据
  processInspirationData(inspiration) {
    if (!inspiration) return null;
    
    const detail = inspiration.data || inspiration;
    const author = detail.author || {};
    
    return {
      id: detail.id || detail._id,
      title: detail.title || '',
      summary: detail.brief || '',
      author: {
        nickname: author.nickname || '匿名用户',
        avatar: author.avatar || ''
      }
    };
  },

  // 初始化图表
  initChart() {
    const { evaluation, dimensions } = this.data;
    
    if (!evaluation || !evaluation.scores) {
      console.warn('没有评估数据，无法初始化图表');
      return;
    }

    // 获取图表组件
    this.chartComponent = this.selectComponent('#radar-chart');
    if (!this.chartComponent) {
      console.error('未找到图表组件');
      return;
    }

    // 初始化图表
    this.chartComponent.init((canvas, width, height) => {
      const chart = echarts.init(canvas, null, {
        width: width,
        height: height
      });

      // 准备数据
      const indicator = dimensions.map(dim => ({
        name: dim.name,
        max: 10
      }));

      const values = dimensions.map(dim => {
        const score = evaluation.scores[dim.key];
        return score !== undefined ? score : 0;
      });

      // 设置图表选项 - 优化样式
      // 设置图表选项 - 优化为鲜艳风格
      const option = {
        backgroundColor: 'transparent', // 透明背景，透出页面网格
        radar: {
          indicator: indicator,
          center: ['50%', '50%'],
          radius: '70%',
          startAngle: 90,
          splitNumber: 5,
          shape: 'circle',
          splitArea: {
            areaStyle: {
              color: ['rgba(124, 58, 237, 0.02)', 'rgba(124, 58, 237, 0.04)', 'rgba(124, 58, 237, 0.06)', 'rgba(124, 58, 237, 0.08)', 'rgba(124, 58, 237, 0.1)'],
              shadowColor: 'rgba(124, 58, 237, 0.2)',
              shadowBlur: 10
            }
          },
          axisLine: {
            lineStyle: {
              color: 'rgba(124, 58, 237, 0.3)',
              width: 1
            }
          },
          splitLine: {
            lineStyle: {
              color: 'rgba(124, 58, 237, 0.2)',
              width: 1
            }
          },
          axisName: {
            color: '#7c3aed', // 紫色主色
            fontSize: 11,
            fontWeight: 'bold',
            padding: [5, 0],
            textShadow: 'none'  // 添加这行，清除阴影
          }
        },
        series: [{
          name: '评估分数',
          type: 'radar',
          data: [{
            value: values,
            name: 'AI评估',
            itemStyle: {
              color: '#f97316' // 亮橙色，用于数据点
            },
            areaStyle: {
              color: new echarts.graphic.RadialGradient(0.5, 0.5, 1, [
                { offset: 0, color: 'rgba(249, 115, 22, 0.1)' },  // 橙色渐变
                { offset: 1, color: 'rgba(124, 58, 237, 0.6)' }   // 紫色渐变
              ])
            },
            lineStyle: {
              width: 1,
              color: '#7c3aed', // 紫色线条
              shadowColor: '#f97316', // 橙色阴影
              shadowBlur: 15,
              shadowOffsetX: 2,
              shadowOffsetY: 2
            },
            symbol: 'circle',
            symbolSize: 4,
            symbolKeepAspect: true,
            label: {
              show: true,
              formatter: function(params) {
                return params.value.toFixed(1);
              },
              color: '#f97316', // 亮橙色数字
              fontSize: 11,
              fontWeight: 'bold',
              textShadow: '0 0 6px rgba(249, 115, 22, 0.7)', // 发光效果
              offset: [0, -10]
            }
          }]
        }],
        tooltip: {
          trigger: 'item',
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          borderColor: '#7c3aed',
          borderWidth: 2,
          textStyle: {
            color: '#1f2937',
            fontSize: 12
          },
          formatter: function(params) {
            const index = params.dataIndex;
            const dimension = dimensions[index];
            const score = values[index];
            const rating = getRatingText(score);
            return `${dimension.name}
                    分数: ${score.toFixed(1)}分
                    评级: ${rating}`;
          }
        }
      };

      // 评分等级文本
      function getRatingText(score) {
        if (score >= 9) return '优秀';
        if (score >= 7) return '良好';
        if (score >= 5) return '一般';
        if (score >= 3) return '较差';
        return '很差';
      }

      chart.setOption(option);
      this.chart = chart;
      return chart;
    });
  },

  // 返回详情页
  onBack() {
    const { id } = this.data;
    wx.navigateBack();
  },

  // 分享
  onShare() {
    const { id, inspiration } = this.data;
    if (!inspiration) return;
    
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline'],
    });
  },

  // 页面卸载时销毁图表
  onUnload() {
    if (this.chart) {
      this.chart.dispose();
    }
  }
});