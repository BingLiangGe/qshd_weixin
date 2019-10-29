// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const { getPackage, getBalance, getDeviceStateIconName } = require('../../utils/util');
const config = require('../../config');


getStoreToPage({

  /**
   * 页面的初始数据
   */
  data: {
		batteryMode: null,
	
		payType: 2,
		showModal: false,
		price: 0,
		balance: 0,
		singlePay: config.singlePay,
		icon: ''
	},

	valueChange({ detail }) {
		this.setData({ batteryMode: detail.value });
	},
	selectPay(e) {
		this.setData({ payType: e.target.dataset.value });
	},
	pay() {
		const { payType, batteryMode } = this.data;
		this.props.dispatch({ type: 'lease/order', payType: payType * 1, batteryMode });
	},
	goToDeposit() {
		this.goTo('../deposit/deposit');
	},
	goToBuyCard() {
		this.goTo('../buyCard/buyCard');
	},
	didUpdate({ batteryMode, wallets, deviceDetail, list, paySuccess, user, code, refundMoneyObj }) { // 更新props时会调用
		if (this.props && !this.props.paySuccess && paySuccess) {
			setTimeout(() => this.back(), 3000);
		}
		const data = { batteryMode };
		const packageData = getPackage(list, deviceDetail.city, deviceDetail.province);
		data.showModal = !packageData || !packageData.deposit;
		data.refundMoney = refundMoneyObj.deposit;
		data.price = refundMoneyObj.price;
		data.balance = getBalance(wallets).toFixed(2);
		if (packageData) {
			data.packageTime = packageData.validTime;
		} else {
			data.packageTime = false;
		}
		data.icon = getDeviceStateIconName(code);
		this.setData(data);
	},

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
	}
},
'app.user',
'app.batteryMode',
'lease.paySuccess',
'lease.deviceDetail',
'app.wallets',
'lease.message',
'lease.code',
'package.list',
'package.refundMoneyObj'
);
