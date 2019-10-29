'use strict';

Object.defineProperty(exports, "__esModule", {
	value: true
});
/**
 * 提供环境判断
 */
const wechatMini = !window && typeof wx === 'object' && typeof App === 'function' && typeof Page === 'function' && typeof getApp === 'function';

const agent = {
	trident: !!(navigator && navigator.userAgent && navigator.userAgent.indexOf('Trident') > -1), // IE内核
	presto: !!(navigator && navigator.userAgent && navigator.userAgent.indexOf('Presto') > -1), // opera内核
	webKit: !!(navigator && navigator.userAgent && navigator.userAgent.indexOf('AppleWebKit') > -1), // 苹果、谷歌内核
	gecko: !!(navigator && navigator.userAgent && navigator.userAgent.indexOf('Gecko') > -1 && navigator.userAgent.indexOf('KHTML') === -1), // 火狐内核
	mobile: !!(navigator && navigator.userAgent && !!navigator.userAgent.match(/AppleWebKit.*Mobile.*/)), // 是否为移动终端
	ios: !!(navigator && navigator.userAgent && !!navigator.userAgent.match(/Mac OS X/)), // ios终端
	android: !!(navigator && navigator.userAgent && (navigator.userAgent.indexOf('Android') > -1 || navigator.userAgent.indexOf('Linux') > -1)), // android终端
	iPhone: !!(navigator && navigator.userAgent && navigator.userAgent.indexOf('iPhone') > -1), // 是否为iPhone或者QQHD浏览器
	iPad: !!(navigator && navigator.userAgent && navigator.userAgent.indexOf('iPad') > -1), // 是否iPad
	weixin: !!(navigator && navigator.userAgent && navigator.userAgent.indexOf('MicroMessenger') > -1), // 是否微信
	qq: !!(navigator && navigator.userAgent && navigator.userAgent.match(/\sQQ/i) === ' qq'), // 是否QQ
	cordova: !!(!wechatMini && location && location.protocol === 'file:'),
	wechatMini
};

if (wechatMini || process.env.NODE_ENV !== 'production') {
	agent.cordova = false;
} else {
	agent.cordova = location.protocol === 'file:' || agent.ios && location.hostname === 'localhost';
}

exports.default = agent;