// 雷达图配置项详细注释说明

// 设置图表选项 - 优化为鲜艳风格
const option = {
  // 图表背景色
  // 'transparent' 表示透明背景，可以透出页面的背景色或网格
  backgroundColor: 'transparent',
  
  // 雷达图配置
  radar: {
    // 雷达图指标（维度）配置
    // indicator 数组定义了雷达图的每个维度，包括名称和最大值
    indicator: indicator, // indicator 是从 dimensions 数组转换而来
    
    // 雷达图中心位置（相对于容器的百分比）
    // ['50%', '50%'] 表示居中显示
    center: ['50%', '50%'],
    
    // 雷达图半径（相对于容器的百分比）
    // '70%' 表示占用容器70%的空间，留出边距
    radius: '70%',
    
    // 起始角度（以度为单位）
    // 90 表示从顶部（12点钟方向）开始绘制
    startAngle: 90,
    
    // 分割段数（同心圆的数量）
    // 5 表示有5个同心圆，对应0-10分的5个等级（每2分一个等级）
    splitNumber: 5,
    
    // 雷达图形状
    // 'circle' 表示圆形雷达图，'polygon' 表示多边形雷达图
    shape: 'circle',
    
    // 分割区域样式（同心圆之间的区域）
    splitArea: {
      areaStyle: {
        // 分割区域颜色，从内到外透明度递增
        // 使用紫色 (#7c3aed) 的不同透明度
        color: [
          'rgba(124, 58, 237, 0.02)',  // 最内圈，最浅（2%透明度）
          'rgba(124, 58, 237, 0.04)',  // 第二圈（4%透明度）
          'rgba(124, 58, 237, 0.06)',  // 第三圈（6%透明度）
          'rgba(124, 58, 237, 0.08)',  // 第四圈（8%透明度）
          'rgba(124, 58, 237, 0.1)'    // 最外圈，最深（10%透明度）
        ],
        // 阴影效果
        shadowColor: 'rgba(124, 58, 237, 0.2)',  // 紫色阴影
        shadowBlur: 10  // 阴影模糊程度
      }
    },
    
    // 轴线样式（从中心到每个维度的线）
    axisLine: {
      lineStyle: {
        color: 'rgba(124, 58, 237, 0.3)',  // 紫色轴线，30%透明度
        width: 1  // 轴线宽度
      }
    },
    
    // 分割线样式（同心圆之间的线）
    splitLine: {
      lineStyle: {
        color: 'rgba(124, 58, 237, 0.2)',  // 紫色分割线，20%透明度
        width: 1  // 分割线宽度
      }
    },
    
    // 维度名称（标签）样式
    axisName: {
      color: '#7c3aed',     // 紫色文字，与主题色一致
      fontSize: 11,         // 字体大小
      fontWeight: 'bold',   // 字体粗细：粗体
      padding: [5, 0]       // 内边距：[上下, 左右]，这里上下5px，左右0px
    }
  },
  
  // 数据系列配置
  series: [{
    name: '评估分数',  // 系列名称，显示在图例中
    type: 'radar',     // 图表类型：雷达图
    
    // 数据配置
    data: [{
      value: values,   // 数据值数组，对应每个维度的分数
      name: 'AI评估',  // 数据系列名称
      
      // 数据项样式（数据点的样式）
      itemStyle: {
        color: '#f97316'  // 亮橙色，用于数据点，与紫色形成对比
      },
      
      // 区域填充样式（雷达图内部的填充区域）
      areaStyle: {
        // 径向渐变，从中心向外渐变
        color: new echarts.graphic.RadialGradient(0.5, 0.5, 1, [
          {
            offset: 0,  // 渐变起始位置（0表示中心）
            color: 'rgba(249, 115, 22, 0)'  // 橙色，完全透明（0%透明度）
          },
          {
            offset: 1,  // 渐变结束位置（1表示边缘）
            color: 'rgba(124, 58, 237, 1)'  // 紫色，完全不透明（100%透明度）
          }
        ])
        // 效果：从中心透明橙色渐变到边缘不透明紫色
      },
      
      // 线条样式（连接数据点的线）
      lineStyle: {
        width: 1,                    // 线条宽度
        color: '#7c3aed',            // 紫色线条，与主题色一致
        shadowColor: '#f97316',      // 橙色阴影，增加立体感
        shadowBlur: 15,              // 阴影模糊程度
        shadowOffsetX: 2,            // 阴影水平偏移
        shadowOffsetY: 2             // 阴影垂直偏移
      },
      
      // 数据点符号样式
      symbol: 'circle',      // 符号类型：圆形
      symbolSize: 4,         // 符号大小（直径）
      symbolKeepAspect: true, // 保持符号宽高比
      
      // 数据标签样式（显示在每个数据点上的文字）
      label: {
        show: true,  // 显示标签
        
        // 标签内容格式化函数
        formatter: function(params) {
          return params.value.toFixed(1);  // 显示一位小数，如"8.5"
        },
        
        color: '#f97316',      // 亮橙色文字，与数据点颜色一致
        fontSize: 11,          // 字体大小
        fontWeight: 'bold',    // 字体粗细：粗体
        
        // 文字阴影/发光效果
        // textShadow: '0 0 6px rgba(249, 115, 22, 0.7)',  // 橙色发光效果
        
        // 标签偏移量 [水平偏移, 垂直偏移]
        // [0, -10] 表示不水平偏移，向上偏移10px（避免遮挡数据点）
        offset: [0, -10]
      }
    }]
  }],
  
  // 工具提示配置（鼠标悬停时显示的提示框）
  tooltip: {
    trigger: 'item',  // 触发方式：item（数据项），鼠标悬停在数据点上时显示
    
    // 工具提示背景样式
    backgroundColor: 'rgba(255, 255, 255, 0.9)',  // 白色背景，90%透明度
    borderColor: '#7c3aed',                        // 紫色边框
    borderWidth: 2,                                // 边框宽度
    
    // 文字样式
    textStyle: {
      color: '#1f2937',  // 深灰色文字，确保可读性
      fontSize: 12       // 字体大小
    },
    
    // 内容格式化函数（自定义工具提示内容）
    formatter: function(params) {
      const index = params.dataIndex;        // 获取数据索引
      const dimension = dimensions[index];   // 获取对应的维度
      const score = values[index];           // 获取对应的分数
      const rating = getRatingText(score);   // 获取评级文本
      
      // 返回HTML格式的内容
      return `<div style="font-weight: bold; color: #7c3aed;">${dimension.name}</div>
              <div>分数: <span style="font-weight: bold; color: #f97316;">${score.toFixed(1)}</span>分</div>
              <div>评级: <span style="color: #10b981;">${rating}</span></div>`;
      // 说明：
      // 1. 第一行：维度名称，紫色粗体
      // 2. 第二行：分数，橙色粗体
      // 3. 第三行：评级，绿色文字
    }
  }
};

// 评分等级文本函数
function getRatingText(score) {
  if (score >= 9) return '优秀';   // 9-10分：优秀
  if (score >= 7) return '良好';   // 7-8.9分：良好
  if (score >= 5) return '一般';   // 5-6.9分：一般
  if (score >= 3) return '较差';   // 3-4.9分：较差
  return '很差';                   // 0-2.9分：很差
}

// 颜色方案总结：
// 1. 主色调：紫色 (#7c3aed) - 用于轴线、分割线、维度名称、线条
// 2. 强调色：橙色 (#f97316) - 用于数据点、标签、阴影，形成对比
// 3. 渐变效果：从中心透明橙色渐变到边缘不透明紫色
// 4. 文字颜色：深灰色 (#1f2937) 确保可读性
// 5. 评级颜色：绿色 (#10b981) 表示正面评价

// 设计理念：
// 1. 鲜艳对比：紫色和橙色的对比使图表更加生动
// 2. 层次分明：通过透明度渐变创建视觉层次
// 3. 细节丰富：阴影、发光效果增加立体感
// 4. 信息清晰：数据标签和工具提示提供详细信息
// 5. 现代感：透明背景和渐变效果符合现代设计趋势