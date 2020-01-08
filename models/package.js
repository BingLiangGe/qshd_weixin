// 套餐列表
const regeneratorRuntime = require('../libs/regenerator-runtime');
const { effects: { call, select, take } } = require('../libs/redux-saga');
const appApi = require('../services/app');
const { wait, getPackage, equalCity } = require('../utils/util');
const extend = require('./base');

module.exports = extend({
	namespace: 'package',
	state: {
		list: [],
    refundMoneyObj: null,
		allCitys: null
	},
	effects: {
    *query(action, { put }) { // 获取当前用户拥有的套餐
      const list = yield call(appApi.getPackage);
      const now = new Date() * 1;
      list.forEach(p => {
        if (p.packageValidTime > now) {
          const d = new Date(p.packageValidTime);
          p.validTime = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
        } else {
          p.validTime = null;
        }
      });
      yield put({ type: 'set', list });
    },
    *refundMoney({ city, province, callBack }, { put }) {
      const data = yield call(appApi.feeStandardByArea, { city, province });
      console.log(data)
      yield put({ type: 'set', refundMoneyObj: data });
      callBack && callBack(data)
    },
    *getAllCitys({ }, { put }) {
      const data = yield call(appApi.getAllCitys, {});
      yield put({ type: 'set', allCitys: data });
    },
		*refreshPackage({ city, province }, { put }) { // 刷新月卡
			wx.showLoading({ title: '正在刷新月卡', mask: true });
			const { list } = yield select(s => s.package);
			const pkg = getPackage(list, city, province);
			try {
				yield put({ type: 'query' });
				// 刷一次
				for (let i = 0; i < 30; i++) {
					yield call(wait, 1000);
					const newList = yield select(s => s.package.newList);
					const newPkg = getPackage(newList, city, province);
					if ((!pkg && newPkg) || (pkg && pkg.packageValidTime !== newPkg.packageValidTime)) { // 从没有刷到有，或者是包月时间变更了，则视为成功
						wx.hideLoading();
						return;
					}
					yield put({ type: 'query' });
					// 刷一次
				}
			} catch (error) {
				wx.showToast({ title: '刷新月卡出错', duration: 2000 });
			}
			wx.hideLoading();
			// wx.navigateBack();
      wx.reLaunch({
        url: '../index/index',
      })
       
		},
		*depositSuccess({ city, province }, { put }) { // 支付押金成功后，刷新套餐押金列表
			wx.showLoading({ title: '正在刷新押金', mask: true });
			try {
				yield put({ type: 'query' });
				// 刷一次
				for (let i = 0; i < 30; i++) {
					yield call(wait, 1000);
					const newList = yield select(s => s.package.newList);
					if (getPackage(newList, city, province)) return wx.hideLoading();// 刷到有押金
					yield put({ type: 'query' });
					// 刷一次
				}
			} catch (error) {
				wx.showToast({ title: '刷新押金出错', duration: 2000 });
			}
			wx.hideLoading();
			wx.navigateBack();
		}
	},
	reducers: {
		removePackage(state, { package: pkg }) {
			return {
				...state,
				list: state.list.map(i => (equalCity(i.city, pkg.city) && equalCity(i.province, pkg.province)) ? { ...i, deposit: 0 } : i)
			};
		}
	}
});

