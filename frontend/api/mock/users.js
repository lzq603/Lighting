// /miniprogram/api/mock/users.js

// 当前登录用户信息
export const mockCurrentUser = {
  id: 10001,
  nickName: 'AI探索者',
  avatarUrl: 'https://randomuser.me/api/portraits/men/1.jpg',
  points: 128,
  isVerified: true, // 是否认证（如技术人员认证）
  isTech: true, // 是否为技术人员
  techStack: ['Python', 'PyTorch', 'LangChain', 'Flask'],
  bio: '全栈开发者，专注AI应用落地，欢迎交流合作。',
  contact: 'wechat: aicoder123', // 联系方式（可选公开）
};