'use strict';

Object.defineProperty(exports, "__esModule", {
	value: true
});

var _extends = Object.assign || function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; }; /**
                                                                                                                                                                                                                                                                   * 设备控制sdk，统一浏览器与cordova环境
                                                                                                                                                                                                                                                                   * cordova环境下通过cordova插件调用原生sdk，普通浏览器使用websocket
                                                                                                                                                                                                                                                                   */


var _agent = require('./agent');

var _agent2 = _interopRequireDefault(_agent);

var _webPage = require('./platforms/webPage');

var _webPage2 = _interopRequireDefault(_webPage);

var _cordova = require('./platforms/cordova');

var _cordova2 = _interopRequireDefault(_cordova);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

const readFun = [];
const callbackObj = {
	register: [],
	start: [],
	online: [],
	deviceListChange: [],
	deviceready: []
};

const sdk = {
	dataPoints: {},
	initDataPoint(pk, dataPoints) {
		sdk.dataPoints[pk] = dataPoints.reduce((p, d) => {
			p[d.identityName] = d;
			if (d.dataType === 'enum') {
				const { valueLimit } = d;
				const values = typeof valueLimit === 'string' ? valueLimit.replace(/[[\]]/g, '').split(', ') : valueLimit;
				p[d.identityName] = _extends({}, d, { values });
			}
			return p;
		}, {});
	},
	isReady: false,
	ready(fun) {
		return new Promise(res => {
			if (sdk.isReady) res();else readFun.push(res);
		}).then(fun);
	},
	onDeviceListChange(fun) {
		callbackObj.deviceListChange.push(fun);
		return function () {
			callbackObj.deviceListChange = callbackObj.deviceListChange.filter(f => f !== fun);
		};
	},
	registerOnlineStatusNotifications(fun) {
		callbackObj.online.push(fun);
		return function () {
			callbackObj.online = callbackObj.online.filter(f => f !== fun);
		};
	}
};

function sdkReady() {
	sdk.isReady = true;
	readFun.forEach(fun => fun());
}

if (!_agent2.default.cordova) {
	(0, _webPage2.default)(sdk, callbackObj, sdkReady);
} else {
	(0, _cordova2.default)(sdk, callbackObj, sdkReady);
}

exports.default = sdk;