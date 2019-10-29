// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const api = require('../../services/app');
const { sdk } = require('../../libs/platform-sdk/index');

const app = getApp();

getStoreToPage({
  data: {
		city: '',
		showModal: true
	},
	city: 0,
	cityChange({ detail: { value } }) {
		this.city = value[0];
	},
	hideModal() {
		this.setData({ showModal: false });
	},
	pay() {
		const { refundMoneyObj } = this.props;
		if (!refundMoneyObj) return;
		api.depositOrder({ feeStandardId: refundMoneyObj.id })
		.then(res => {
			this.order = res;
			return api.prePay({
				orderNo: res.chargeOrderNo,
				payType: 1
			});
		})
		.then(res => sdk.wxPay(res))
		.then(() => {
			if (this.order.firstGiveNum) {
				app.alert(`当前是首次使用，系统赠送您时长为${this.order.firstGiveNum}天的使用期`, { success: () => this.success() });
			} else {
				this.success();
			}
		});
	},
	success() {
		const { dispatch, refundMoneyObj: { city, province } } = this.props;
		dispatch({ type: 'package/depositSuccess', city, province });
	},
	didUpdate(props) {
		const { refundMoneyObj } = props;
		const data = {};
		data.city = refundMoneyObj ? refundMoneyObj.city : '';
		this.setData(data);
	}
},
'app.user',
'lease.deviceDetail',
'app.refundMoney',
'package.refundMoneyObj'
);
