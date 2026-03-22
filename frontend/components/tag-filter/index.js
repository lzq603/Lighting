Component({
  properties: {
    tabs: {
      type: Array,
      value: [], // 标签列表 [{ id: 'all', name: '全部' }, ...]
    },
    currentTab: {
      type: String,
      value: 'all',
    },
  },
  methods: {
    onTabClick(e) {
      const { id } = e.currentTarget.dataset;
      if (id === this.data.currentTab) return;
      this.triggerEvent('change', { id });
    },
  },
});