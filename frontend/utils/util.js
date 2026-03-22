const formatTime = (timestamp) => {
  if (!timestamp) return '';
  
  let date;
  
  // 处理不同的时间格式
  if (typeof timestamp === 'string') {
    // ISO 8601 字符串格式
    date = new Date(timestamp);
  } else if (typeof timestamp === 'number') {
    // 时间戳（毫秒）
    date = new Date(timestamp);
  } else if (timestamp instanceof Date) {
    // Date 对象
    date = timestamp;
  } else {
    return '';
  }
  
  // 检查日期是否有效
  if (isNaN(date.getTime())) {
    return '';
  }
  
  const now = Date.now();
  const diff = now - date.getTime();
  
  // 相对时间显示
  if (diff < 60 * 1000) return '刚刚';
  if (diff < 60 * 60 * 1000) return `${Math.floor(diff / (60 * 1000))}分钟前`;
  if (diff < 24 * 60 * 60 * 1000) return `${Math.floor(diff / (60 * 60 * 1000))}小时前`;
  if (diff < 30 * 24 * 60 * 60 * 1000) return `${Math.floor(diff / (24 * 60 * 60 * 1000))}天前`;
  
  // 超过30天显示具体日期
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();
  const minute = date.getMinutes();
  
  return `${year}/${formatNumber(month)}/${formatNumber(day)} ${formatNumber(hour)}:${formatNumber(minute)}`;
}

const formatNumber = n => {
  n = n.toString();
  return n[1] ? n : `0${n}`;
}

module.exports = {
  formatTime
}
