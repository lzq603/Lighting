Component({
  properties: {
    item: {
      type: Object,
      value: {},
    },
  },
  methods: {
    onTapCard() {
      this.triggerEvent('click', { id: this.data.item.id });
    },
  },
});