'use strict';

Object.defineProperty(exports, "__esModule", {
	value: true
});

var _extends = Object.assign || function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; }; /**
                                                                                                                                                                                                                                                                   * 统一封装微信和支付宝的相关sdk，暂时有pay和
                                                                                                                                                                                                                                                                   */


var _tool = require('./tool');

var _wechatMini = require('./platforms/wechatMini');

var _wechatMini2 = _interopRequireDefault(_wechatMini);

var _agent = require('./agent');

var _agent2 = _interopRequireDefault(_agent);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

let gl = window;
if (_agent2.default.wechatMini) {
	gl = _wechatMini2.default;
}
const { fetch } = gl;

const config = {
	wxsdk: 'http://res.wx.qq.com/open/js/jweixin-1.2.0.js',
	wxOauth: 'https://api.weixin.qq.com/sns/oauth2/access_token',
	wxAppId: '',
	wxSecret: ''
};

const readyFuns = [];

function noop() {
	console.log('该环境下待实现');
}

function listenPage(ret) {
	let timeId = null;
	const fun = () => {
		timeId = setTimeout(() => ret('取消或未知原因'), 500);
	};
	window.document.addEventListener('resume', fun);
	return function () {
		clearTimeout(timeId);
		window.document.removeEventListener('resume', fun);
	};
}

const sdk = {
	initConfig(con) {
		Object.assign(config, con);
	},
	isReady: false,
	ready(fun) {
		return new Promise(res => {
			if (sdk.isReady) res();else readyFuns.push(res);
		}).then(fun);
	},
	wxPay: noop,
	aliPay: noop,
	scanQRCode: noop,
	close: noop,
	qqLogin: noop,
	wxLogin: noop,
	exit: noop
};

function sdkReady() {
	sdk.isReady = true;
	readyFuns.forEach(fun => fun());
}

if (_agent2.default.weixin) {
	// 微信环境
	const script = document.createElement('script');
	script.src = config.wxsdk;
	script.onload = () => {
		const wx = window.wx;
		wx.config({
			debug: false,
			appId: (0, _tool.getCookie)('appId'), // 必填，公众号的唯一标识
			timestamp: (0, _tool.getCookie)('timestamp'), // 必填，生成签名的时间戳
			nonceStr: (0, _tool.getCookie)('nonceStr'), // 必填，生成签名的随机串
			signature: (0, _tool.getCookie)('signature'), // 必填，签名，见附录1
			jsApiList: ['onMenuShareTimeline', 'onMenuShareAppMessage', 'scanQRCode', 'closeWindow']
		});
		wx.ready(sdkReady);
		wx.error(res => {
			console.error(res);
		});
	};
	document.body.appendChild(script);

	Object.assign(sdk, {
		wxPay(data) {
			return new Promise((callback, ret) => {
				window.WeixinJSBridge.invoke('getBrandWCPayRequest', data, res => {
					if (res.err_msg === 'get_brand_wcpay_request:ok') callback(); // 支付成功
					else ret(res);
				});
			});
		},
		scanQRCode(opt = {}) {
			return new Promise((callback, ret) => {
				window.wx.scanQRCode(_extends({
					needResult: 1,
					scanType: ['qrCode', 'barCode']
				}, opt, {
					success(res) {
						if (res.resultStr) callback(res.resultStr);else ret(res);
					}
				}));
			});
		},
		exit() {
			window.wx.closeWindow();
		}
	});
} else if (_agent2.default.cordova) {
	// cordova环境
	document.addEventListener('deviceready', () => {
		const { Wechat, QQSDK } = window;
		Object.assign(sdk, {
			exit() {
				navigator.app.exitApp();
			},
			qqLogin() {
				// QQ登录
				return new Promise((callback, ret) => {
					const clearListen = listenPage(ret);
					QQSDK.ssoLogin(result => {
						clearListen();
						console.log('qq登录返回', result);
						callback(_extends({}, result, { id: result.userid, token: result.access_token }));
					}, err => {
						clearListen();
						ret(err);
					}, { client: QQSDK.ClientType.QQ });
				});
			},
			wxLogin() {
				// 微信登录
				return new Promise((callback, ret) => {
					const clearListen = listenPage(ret);
					Wechat.auth('snsapi_userinfo', `_${new Date()}`, response => {
						clearListen();
						console.log(response, 'snsapi_userinfo');
						// 用code换取token
						const url = `${config.wxOauth}?appid=${config.wxAppId}&secret=${config.wxSecret}&code=${response.code}&grant_type=authorization_code`;
						if (_agent2.default.ios && _agent2.default.cordova) {
							window.CordovaHttpPlugin.get(url, {}, {}, res => {
								// 请求成功
								const data = JSON.parse(res.data);
								console.log('请求返回', data);
								callback(_extends({}, data, { id: data.openid, token: data.access_token }));
							}, err => {
								console.log('fetch错误', err);
								return ret(new Error('微信登录失败，Failed: fetch错误'));
							});
						} else {
							fetch(url).then(_tool.checkStatus).then(_tool.parseJSON).then(data => {
								// 请求成功
								console.log('请求返回', data);
								callback(_extends({}, data, { id: data.openid, token: data.access_token }));
							}).catch(e => {
								console.log('fetch输出', e);
								return ret(new Error('微信登录失败，Failed: fetch错误'));
							});
						}
					}, reason => {
						clearListen();
						console.error(`微信登录失败，Failed: ${reason}`);
						ret(new Error(`微信登录失败，Failed: ${reason}`));
					});
				});
			},
			scanQRCode(opt = {}) {
				return new Promise((callback, ret) => {
					console.log('调起二维码扫码');
					cordova.plugins.gizscanqrcode.scan(_extends({
						title: '扫描二维码', // (标题文字)
						color: '#4e8dec', // (导航栏颜色)
						describe: '请扫描二维码', // (提示用户文字)
						statusBarColor: 'white', // (状态栏字体颜色 white为白 其他为默认)
						borderColor: '#4e8dec' }, opt), res => {
						let text = res;
						try {
							const r = JSON.parse(res);
							if (r.resultCode === 1) text = r.result;else {
								ret(new Error(r.result));
								return;
							}
						} catch (error) {
							console.error('解析扫描结果失败', res, error);
						}
						callback(text);
					}, ret);
				});
			},
			wxPay(data) {
				const params = {
					partnerid: data.partnerid,
					prepayid: data.prepayid,
					noncestr: data.noncestr,
					timestamp: data.timestamp,
					sign: data.paySign
				};
				return new Promise((res, ret) => {
					const clearListen = listenPage(ret);
					Wechat.sendPaymentRequest(params, e => {
						clearListen();
						console.log('微信支付', e);
						res();
					}, reason => {
						clearListen();
						console.error('微信支付', reason);
						ret(new Error(reason));
					});
				});
			},
			aliPay(data) {
				return new Promise((res, ret) => {
					const clearListen = listenPage(ret);
					cordova.plugins.alipay.payment(data, e => {
						clearListen();
						console.log('支付宝支付', e);
						if (e.resultStatus === '9000') res(e);else ret(e);
					}, e => {
						clearListen();
						console.log('支付宝支付', e);
						ret(e);
					});
				});
			}
		});
		sdkReady();
	});
} else if (_agent2.default.wechatMini) {
	// 小程序环境
	Object.assign(sdk, {
		scanQRCode(opt = {}) {
			return new Promise((callback, ret) => {
				wx.scanCode(_extends({}, opt, {
					success: res => callback(res.result),
					fail: ret
				}));
			});
		},
		wxPay(data) {
			return new Promise((callback, ret) => {
				wx.requestPayment(_extends({}, data, {
					success: res => {
						if (res.errMsg === 'requestPayment:ok') callback(); // 支付成功
						else ret(res);
					},
					fail: ret
				}));
			});
		}
	});
} else {
	// 普通浏览器环境
	Object.assign(sdk, {
		scanQRCode(opt = {}) {
			return new Promise((callback, ret) => {
				console.error('普通浏览器下未实现扫码');
				// const input = document.createElement('input');
				// input.type = 'file';
				// input.accept = 'image/jpeg, image/png';
				// input.addEventListener('change', function () {
				// 	console.log(this.value, this.files);
				// 	callback('1234');
				// });
				// input.click();
			});
		}
	});
}

exports.default = sdk;