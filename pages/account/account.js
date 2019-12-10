// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');

getStoreToPage({
	data: {
		showTel: false,
    isCard:true,
		city: ''
	},
	callTel() {
		this.setData({ showTel: !this.data.showTel });
	},
	call() {
		wx.makePhoneCall({
      phoneNumber: '4008321832'
		});
	},
	didUpdate({ list }) {
		this.setData({
			city: list.map(p => p.city).join('，')
		});
	},
	/**
	 * 生命周期函数--监听页面加载
	 */
	onLoad() {
		const { user } = this.props;
		this.setData({ mobile: user && user.mobile ? user.mobile.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '******' });
	},
	onShow() {}
},
'app.user',
'app.wallets',
'package.list'
);
