// 模拟消息数据
const mockMessages = (page = 1, pageSize = 10) => {
  const types = ['system', 'comment', 'like', 'audit'];
  const typeNames = {
    system: '系统通知',
    comment: '评论回复',
    like: '点赞提醒',
    audit: '审核结果',
  };
  const avatars = [
    'https://randomuser.me/api/portraits/men/21.jpg',
    'https://randomuser.me/api/portraits/women/22.jpg',
    'https://randomuser.me/api/portraits/men/23.jpg',
    '/images/system-icon.png', // 可替换为本地图标
  ];
  const titles = [
    '您的灵感已通过审核',
    '张三评论了您的灵感',
    '李四点赞了您的灵感',
    '系统维护公告',
    '您的灵感被管理员推荐',
  ];
  const contents = [
    '您发布的灵感《AI写作助手》已审核通过，现在可以在广场展示。',
    '张三评论：这个想法很棒，我愿意参与开发！',
    '李四赞了您的灵感《智能会议纪要》',
    '今晚23:00-次日01:00系统维护，期间部分功能不可用。',
    '您的灵感《AI绘画工具》被管理员置顶推荐，获得更多曝光。',
  ];

  const list = [];
  for (let i = 0; i < pageSize; i++) {
    const index = (page - 1) * pageSize + i;
    const type = types[index % types.length];
    list.push({
      id: index + 1,
      type,
      avatar: avatars[index % avatars.length],
      title: titles[index % titles.length],
      content: contents[index % contents.length],
      createTime: Date.now() - (index * 3600000), // 逐条递减一小时
      read: index % 3 === 0, // 部分已读
      link: '/pages/detail/detail?id=1', // 可选跳转链接
    });
  }
  return list;
};

export { mockMessages };