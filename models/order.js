/** 租赁流程 */
const regeneratorRuntime = require('../libs/regenerator-runtime');
const { effects: { call, select, take } } = require('../libs/redux-saga');
const { sdk } = require('../libs/platform-sdk/index');
const config = require('../config');
const { getData, getOrderListParams } = require('../utils/util');
const appApi = require('../services/app');
const extend = require('./base');

module.exports = extend({
	namespace: 'order',
	state: {
		nextPage: 1,
		currentOrder: null,
		list: []
	},
	effects: {
		*query(action, { put }) {
			yield put({ type: 'set', list: [], nextPage: 1 });
			yield put({ type: 'getNext' });
		},
		*toCurrentOrder({ order }, { put }) {
			console.log(order)
			yield put({ type: 'set', currentOrder: order });
			wx.navigateTo({ url: '../order/detail' });
		},
		*getNext(action, { put }) {
			const { nextPage } = yield select(s => s.order);
			if (!nextPage) return;
			yield put({ type: 'set', nextPage: 0 });
			try {
				const res = yield call(appApi.getOrder, getOrderListParams(nextPage));
				let newPage = nextPage + 1;
				if (!res.records.length) newPage = 0;
				yield put({ type: 'concat', list: res.records, nextPage: newPage });
			} catch (error) {
				console.error('获取订单出错', error);
				yield put({ type: 'set', nextPage });
			}
		}
	},
	reducers: {
		currentOrder(state, { order }) {
			return { ...state, currentOrder: order };
		},
		concat(state, { list, nextPage }) {
			return { ...state, list: state.list.concat(list), nextPage };
		}
	}
});
