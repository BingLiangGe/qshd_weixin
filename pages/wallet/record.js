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
 
      console.log(res)
			res.records.forEach(r => {
				const d = new Date(r.time);
        let getSecon=d.getSeconds();
         getSecon=p(getSecon);  
        let getMin=d.getMinutes();
        getMin = p(getMin);
        let getHour = d.getHours();
         getHour = p(getHour);
        r.time = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()} ${d.getHours()}:${getMin}:${getSecon}`;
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
function p(s) {
  return s < 10 ? '0' + s : s;}