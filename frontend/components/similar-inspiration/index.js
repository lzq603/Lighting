Component({
  properties: {
    list: {
      type: Array,
      value: [],
    },
  },
  methods: {
    onItemClick(e) {
      const { id } = e.currentTarget.dataset;
      this.triggerEvent('click', { id });
    },
  },
});