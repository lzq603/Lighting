import { mockInspirations } from './mock/inspirations';

export const getInspirationList = (params) => {
  return new Promise((resolve) => {
    // 模拟网络延迟
    setTimeout(() => {
      resolve({
        code: 0,
        data: mockInspirations, // 返回mock数据
        message: 'success'
      });
    }, 300);
  });
};