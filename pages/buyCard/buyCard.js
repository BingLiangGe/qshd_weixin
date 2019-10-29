// 购买月卡
const { getStoreToPage } = require('../../utils/pageUtil');
const api = require('../../services/app');
const { sdk } = require('../../libs/platform-sdk/index');
const { getPackage } = require('../../utils/util');

getStoreToPage({
  data: {
		data: [],
		selectId: null,
		selectItem: {}
	},
	select(e) {
		const { data } = this.data;
		const selectId = e.currentTarget.dataset.id;
		const selectItem = data.find(i => i.id === selectId);
		this.setData({ selectId, selectItem });
	},
	pay() {
		const { dispatch, refundMoneyObj } = this.props;
		if (!refundMoneyObj) return;
		const { id, city, province, promotionList, discountType } = refundMoneyObj;
		const { selectId } = this.data;
		const order = {
			feeStandardId: id,
			num: selectId
		};
		if (discountType === 1 && promotionList && promotionList.length) {
			order.promotionId = selectId;
			delete order.num;
		}
		api.packageOrder(order)
		.then(orderNo => api.prePay({ orderNo, payType: 1 }))
		.then(res => sdk.wxPay(res))
		.then(() => {
			dispatch({ type: 'package/refreshPackage', city, province });
		});
	},
	setOption(props = this.props) {
		const { refundMoneyObj, list } = props;
		if (!refundMoneyObj) return;
		const { price, city, province, promotionList, discountType, giveList } = refundMoneyObj;
		const data = discountType === 1 && promotionList && promotionList.length ?
		promotionList.map(p => ({
			id: p.id,
			num: p.num,
			fee: p.fee,
			name: `${p.num}天免费无限次换电`,
			remark: '优惠套餐'
		}))
		: discountType === 2 && giveList && giveList.length ? giveList.map(g => ({
			id: g.fullNum,
			num: g.fullNum + g.giveNum,
			fee: (g.fullNum * price).toFixed(2),
			name: `${g.fullNum + g.giveNum}天免费无限次换电`,
			remark: `含赠送${g.giveNum}天`
		})) : [1, 2, 3, 4, 5, 6].map(i => {
			const id = i * 30;
			return {
				id,
				num: id,
				fee: (id * price).toFixed(2),
				name: `${id}天免费无限次换电`,
			};
		});
		this.setData({
			data,
			selectId: data[0].id,
			selectItem: data[0],
			packageOrder: getPackage(list, city, province)
		});
	},
	didUpdate(props) {
		this.setOption(props);
	},
	onShow() {
		this.setOption();
	}
},
'app.user',
'package.refundMoneyObj',
'package.list'
);
