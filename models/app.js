const regeneratorRuntime = require('../libs/regenerator-runtime');
const {
	effects: {
		call,
		select,
		take
	}
} = require('../libs/redux-saga');
const {
	sdk
} = require('../libs/platform-sdk/index');
const config = require('../config');
const appApi = require('../services/app');
const {
	callWxApi
} = require('../services/wx');
const {
	setData,
	getData,
	balanceType
} = require('../utils/util');
const extend = require('./base');

module.exports = extend({
	namespace: 'app',
	state: {
		user: null,
		batteryMode: null,
		wallets: [],
		packageOrder: null
	},
	effects: {
		* init(action, {
			put
		}) {
			yield put({
				type: 'login'
			});
			const batteryMode = wx.getStorageSync(config.keys.batteryMode);
			if (batteryMode) yield put({
				type: 'set',
				batteryMode
			});
			yield take('app/loginSuccess');
		},
		* login(action, {
			put
		}) {
			const setting = yield call(callWxApi, 'getSetting');
			if (setting.authSetting['scope.userInfo'] === false) { // 已拒绝过授权
				const res = yield call(callWxApi, 'showModal', {
					title: config.name,
					content: '小程序需要您的用户信息权限以区分用户，请开启授权以供后续操作。',
					showCancel: true,
				});
				if (!res.confirm) return;
			}
			yield put({
				type: 'wxLogin'
			});
		},
		* wxLogin(action, {
			put
		}) {
			const loginRes = yield call(callWxApi, 'login');
			const res = yield call(appApi.getOpenid, {
				code: loginRes.code,
				appId: config.appid
			});
			wx.setStorage({
				key: 'token',
				data: res.token.jwtAuthenticationDto.token,
			})
			setData('token', res.token.jwtAuthenticationDto.token);
			setData('openid', res.openid);
			const userRes = yield call(appApi.userInfo);
			yield put({
				type: 'set',
				user: {
					...userRes
				}
			});
			if (!userRes.nickname) { // 第一次登录
				wx.navigateTo({
					url: '../phoneNumber/phoneNumber'
				});
				const {
					userInfo
				} = yield take('app/updateUserInfoSuccess');
				Object.assign(userRes, userInfo);
				yield put({
					type: 'set',
					user: {
						...userRes
					}
				});
			}
			if (!userRes.mobile) { // 没有手机号
				const pages = getCurrentPages();
				const currentPage = pages[pages.length - 1];
				if (currentPage.route !== 'pages/phoneNumber/phoneNumber') {
					wx.navigateTo({
						url: '../phoneNumber/phoneNumber'
					});
				}
				const {
					mobile
				} = yield take('app/getPhoneNumberSuccess');
				userRes.mobile = mobile;
			}
			// const wallets = yield call(appApi.walletList);
			yield put({
				type: 'package/query'
			});
			// yield put({ type: 'loginSuccess', user: userRes, wallets });
			yield put({
				type: 'lease/refreshOrder',
				init: true
			});
		},
		// *getWallets(action, { put }) {
		// 	const wallets = yield call(appApi.walletList);
		// 	yield put({ type: 'set', wallets });
		// },
		* getPhoneNumber({
			detail
		}, {
			put
		}) {
			const {
				iv,
				encryptedData
			} = detail;
			const res = yield call(appApi.getWxMobile, {
				iv,
				encryptedData,
				openid: getData('openid')
			});
			const json = JSON.parse(res);
			wx.navigateBack();
			yield put({
				type: 'getPhoneNumberSuccess',
				mobile: json.phoneNumber
			});
		},
		* updateUserInfo({
			info
		}, {
			put
		}) {
			const userInfo = {
				avatar: info.avatarUrl,
				city: info.city,
				gender: info.gender,
				nickname: "蚂蚁", //info.nickName,
				province: info.province,
			};
			Object.keys(userInfo).forEach(k => {
				if (typeof userInfo[k] === 'undefined') delete userInfo[k];
			});
			yield call(appApi.userUpdate, userInfo);
			yield put({
				type: 'updateUserInfoSuccess',
				userInfo
			});
		},
		* recharge({
			id,
			amount
		}, {
			put
		}) {
			wx.showLoading({
				title: '正在支付',
				mask: true
			});
			try {
				const order = yield call(appApi.recharge, {
					rechargeId: id
				});
				const payParams = yield call(appApi.prePay, {
					orderNo: order.chargeOrderNo,
					payType: 1
				});
				yield call(sdk.wxPay, payParams); // 调起支付
				wx.hideLoading();
				// yield put({ type: 'addAmount', amount });
				yield put({
					type: 'getWallets'
				});
				wx.navigateBack();
			} catch (error) {
				console.error('充值失败', error);
				wx.hideLoading();
			}
		}
	},
	reducers: {
		loginSuccess(state, {
			user,
			wallets
		}) {
			return {
				...state,
				user,
				wallets
			};
		},
		setBattery(state, {
			batteryMode
		}) {
			wx.setStorageSync(config.keys.batteryMode, batteryMode);
			return {
				...state,
				batteryMode
			};
		},
		addAmount(state, {
			amount
		}) {
			let hasBalance = false;
			const wallets = state.wallets.map(w => {
				if (w.walletType === balanceType) {
					hasBalance = true;
					return {
						...w,
						money: w.money + amount
					};
				} else {
					return w;
				}
			});
			if (!hasBalance) {
				wallets.push({
					money: amount,
					walletType: balanceType
				});
			}
			return {
				...state,
				wallets
			};
		},
		removeDispatchWallet(state) {
			return {
				...state,
				wallets: state.wallets.filter(w => w.walletType === balanceType)
			};
		},
		updateUserInfoSuccess(state, {
			userInfo
		}) {
			return {
				...state,
				user: {
					...state.user,
					...userInfo
				}
			};
		}
	}
});