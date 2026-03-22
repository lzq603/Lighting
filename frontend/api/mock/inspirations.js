// 生成模拟灵感列表数据
const mockUsers = [
  { id: 1, nickName: 'AI探索者', avatarUrl: 'https://randomuser.me/api/portraits/men/1.jpg' },
  { id: 2, nickName: '产品经理小张', avatarUrl: 'https://randomuser.me/api/portraits/women/2.jpg' },
  { id: 3, nickName: '算法工程师', avatarUrl: 'https://randomuser.me/api/portraits/men/3.jpg' },
  { id: 4, nickName: '创意无限', avatarUrl: 'https://randomuser.me/api/portraits/women/4.jpg' },
  { id: 5, nickName: '技术极客', avatarUrl: 'https://randomuser.me/api/portraits/men/5.jpg' },
];

const tagOptions = ['AIGC', '办公助手', '生活娱乐', 'NLP', 'CV', '教育', '医疗', '金融'];
const statusOptions = ['寻找中', '已组队', '已落地'];

// 生成随机整数
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// 生成一条灵感
const generateInspiration = (id) => ({
  id,
  title: `AI灵感示例 ${id}`,
  summary: `这是一句关于“${['AIGC绘画', '智能办公', '学习助手', '图像识别'][id % 4]}”的一句话简介，突出亮点。`,
  author: mockUsers[id % mockUsers.length],
  likes: randomInt(0, 200),
  comments: randomInt(0, 50),
  tags: [tagOptions[id % tagOptions.length], tagOptions[(id + 2) % tagOptions.length]],
  status: statusOptions[id % 3],
  createTime: Date.now() - randomInt(0, 30) * 24 * 60 * 60 * 1000, // 最近30天内
});

// 生成列表
export const mockInspirations = (page = 1, pageSize = 10) => {
  const start = (page - 1) * pageSize;
  const list = [];
  for (let i = 0; i < pageSize; i++) {
    list.push(generateInspiration(start + i + 1));
  }
  return list;
};

// 模拟评论数据
export const mockComments = (inspirationId) => {
  const commentUsers = [
    { id: 101, nickName: '张三', avatarUrl: 'https://randomuser.me/api/portraits/men/11.jpg' },
    { id: 102, nickName: '李四', avatarUrl: 'https://randomuser.me/api/portraits/women/12.jpg' },
    { id: 103, nickName: '王五', avatarUrl: 'https://randomuser.me/api/portraits/men/13.jpg' },
  ];
  const comments = [];
  for (let i = 1; i <= 5; i++) {
    comments.push({
      id: i,
      content: `这是第${i}条评论，内容可以很长，用来测试多行显示效果。也许用户会讨论这个灵感的可行性。`,
      author: commentUsers[i % commentUsers.length],
      createTime: Date.now() - i * 3600000,
      likes: randomInt(0, 20),
      replies: i % 2 === 0 ? [
        {
          id: i * 100 + 1,
          content: '回复内容示例',
          author: commentUsers[(i+1) % commentUsers.length],
          createTime: Date.now() - i * 1800000,
        }
      ] : [],
    });
  }
  return comments;
};

// 模拟相似灵感
export const mockSimilarInspirations = (currentId) => {
  const list = [];
  for (let i = 1; i <= 6; i++) {
    list.push({
      id: currentId + i,
      title: `相似灵感 ${i}`,
      summary: `这是相似灵感${i}的一句话简介。`,
      author: mockUsers[i % mockUsers.length],
      likes: randomInt(0, 100),
      comments: randomInt(0, 30),
      tags: [tagOptions[i % tagOptions.length]],
      status: statusOptions[i % 3],
    });
  }
  return list;
};

// 模拟单个灵感详情（基于基础数据扩展）
export const mockInspirationDetail = (id) => {
  const base = generateInspiration(id);
  return {
    ...base,
    // 扩展详情字段
    background: '当前很多用户在办公中重复性工作多，缺乏自动化工具。',
    targetUsers: '职场白领、行政人员、项目经理',
    coreFeatures: '1. 智能文档总结\n2. 自动生成周报\n3. 会议纪要提炼',
    techStack: 'NLP、GPT API、Flask',
    competitors: '类似 Notion AI 但更轻量',
    businessValue: '提高办公效率，可SaaS订阅',
    // 增加发布者详细信息
    author: {
      ...base.author,
      techStack: ['Python', 'PyTorch', 'LangChain'],
      bio: '全栈开发者，擅长AI应用落地',
    },
  };
};