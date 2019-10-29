// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const api = require('../../services/app');

getStoreToPage({
  data: {
		list: []
	},
	nextPage: 1,
	onReachBottom() {
		// 加载下一页
		const { nextPage, data: { list } } = this;
		if (!nextPage) return;
		this.nextPage = 0;
		api.walletRecord({
			asc: false,
			current: nextPage,
			orderByField: 'ctime',
			query: {},
			size: 20
		}).then(res => {
			if (!res || !res.records.length) return;
			res.records.forEach(r => {
				const d = new Date(r.time);
				r.time = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()} ${d.getHours()}:${d.getMinutes()}:${d.getSeconds()}`;
			});
			this.setData({ list: list.concat(res.records) });
			this.nextPage = nextPage + 1;
		}).catch(() => this.nextPage = nextPage);
	},

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
		this.onReachBottom();
	}
},
'app.user'
);
