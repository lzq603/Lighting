// 配置文件
const config = {
  // API基础URL
  // apiBaseUrl: 'http://172.16.1.6:8000/light/api',
  // apiBaseUrl: 'http://172.24.191.251:8000/api',
  // apiBaseUrl: 'http://127.0.0.1:8000/api',
  apiBaseUrl: 'https://light.crazystone.work/light/api',
  
  // 微信小程序配置（需要替换为实际值）
  wechatConfig: {
    appId: 'your_wechat_app_id',
    appSecret: 'your_wechat_app_secret'
  },
  
  // 分页配置
  pagination: {
    pageSize: 10,
    maxPageSize: 100
  },
  
  // 请求超时时间（毫秒）
  timeout: 1000000,
  
  // 调试模式
  debug: true
};

module.exports = config;