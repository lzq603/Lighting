Component({
  properties: {
    comment: {
      type: Object,
      value: {},
    },
    showReplies: {
      type: Boolean,
      value: true,
    },
  },
  methods: {
    onLike() {
      this.triggerEvent('like', { id: this.data.comment.id });
    },
    onReply() {
      this.triggerEvent('reply', { comment: this.data.comment });
    },
    onUserTap() {
      this.triggerEvent('usertap', { userId: this.data.comment.author.id });
    },
    onLongPress() {
      const content = this.data.comment.content;
      if (content) {
        wx.setClipboardData({
          data: content,
          success: () => {
            wx.showToast({
              title: '评论已复制',
              icon: 'success'
            });
          },
          fail: (err) => {
            console.error('复制失败:', err);
            wx.showToast({
              title: '复制失败',
              icon: 'none'
            });
          }
        });
      }
    },
    onReplyLongPress(e) {
      const content = e.currentTarget.dataset.content;
      if (content) {
        wx.setClipboardData({
          data: content,
          success: () => {
            wx.showToast({
              title: '回复已复制',
              icon: 'success'
            });
          },
          fail: (err) => {
            console.error('复制失败:', err);
            wx.showToast({
              title: '复制失败',
              icon: 'none'
            });
          }
        });
      }
    },
  },
});
