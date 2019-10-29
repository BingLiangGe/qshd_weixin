// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const { balanceType, getDeviceStateIconName, equalCity } = require('../../utils/util');
const appApi = require('../../services/app');

getStoreToPage({
  data: {
		showAlert: false,
		balance: '0.00',
		deposit: '0.00',
		packageTime: '',
		icon: ''
	},

	toRefund(e) {
		const { city, province, deposit } = e.target.dataset;
		const { order } = this.props;
		if (order) {
			wx.showLoading({ title: '检查订单中', mask: true });
			appApi.getDeviceDetail(order.sno).then(detail => {
				wx.hideLoading();
				if (equalCity(detail.city, city) && equalCity(detail.province, province)) {
					this.setData({ showAlert: true });
				} else {
					this.goTo(`../verifyMobile/verifyMobile?city=${city}&refundMoney=${deposit}&province=${province}`);
				}
			}).catch(err => {
				console.error(err);
				wx.hideLoading();
			});
			return;
		}
		this.goTo(`../verifyMobile/verifyMobile?city=${city}&refundMoney=${deposit}&province=${province}`);
	},
	hideAlert() {
		this.setData({ showAlert: false });
	},
	getRefundMoney(e) {
		const { city, province } = e.currentTarget.dataset;
		const { dispatch } = this.props;
		dispatch({ type: 'package/refundMoney', city, province });// 提前获取押金和月卡金额
	},
	goToOrder() {
		const { dispatch, order } = this.props;
		dispatch({ type: 'order/toCurrentOrder', order });
	},
	goToBuyCard(e) {
		this.getRefundMoney(e);
		this.goTo('../buyCard/buyCard');
	},
	toDeposit(e) {
		this.getRefundMoney(e);
		this.goTo('../deposit/deposit');
	},
	returnBattery() {
		this.props.dispatch({ type: 'lease/return' });
	},

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
	},
	didUpdate(props) {
		const { wallets, code } = props;
		const balanceWallet = wallets.find(w => w.walletType === balanceType);
		const data = {
			balance: 0
		};
		if (balanceWallet)data.balance = balanceWallet.money.toFixed(2);
		data.icon = getDeviceStateIconName(code);
		this.setData(data);
	}
},
'app.user',
'lease.order',
'app.wallets',
'lease.message',
'lease.code',
'package.list'
);
