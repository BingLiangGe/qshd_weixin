'use strict';

Object.defineProperty(exports, "__esModule", {
	value: true
});

var _extends = Object.assign || function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; };

exports.default = cordovaInit;

function _objectWithoutProperties(obj, keys) { var target = {}; for (var i in obj) { if (keys.indexOf(i) >= 0) continue; if (!Object.prototype.hasOwnProperty.call(obj, i)) continue; target[i] = obj[i]; } return target; }

/**
 * 在cordova环境下
 */
let deviceList = [];

function filterData(data, dataPoints, isSend) {
	if (!dataPoints) return _extends({}, data);
	const attrs = {};
	Object.keys(data).forEach(k => {
		if (dataPoints[k].dataType === 'enum') {
			const { values } = dataPoints[k];
			if (isSend) {
				// sdk发送需要把枚举值转换成下标
				const index = values.indexOf(data[k]);
				if (index === -1) throw new Error('无此枚举值');
				attrs[k] = index;
			} else {
				attrs[k] = values[data[k]];
			}
		} else {
			attrs[k] = data[k];
		}
	});
	return attrs;
}

function cordovaInit(sdk, callbackObj, sdkReady) {
	// 调插件
	let inited = 0; // 0：未初始化，1：已调用startWithAppID，但未回调，2：startWithAppID已回调且成功（失败回调会回滚到0），3：已初始化
	let deviceready = false; // cordova的deviceready事件是否已触发

	const broadcast = function (d, data, alerts, faults) {
		const attrs = filterData(data, sdk.dataPoints[d.productKey]);
		d.mac = d.mac.toLowerCase();
		callbackObj.register.forEach(r => {
			if (r.key === d.did) {
				r.callback(_extends({}, attrs, {
					_alerts: alerts,
					_faults: faults
				}), d);
			}
		});
	};

	const gizwits = {};

	const init = function (opt, ret) {
		// 初始化  appID, appSecret, specialProductKeys, specialProductKeySecrets, autoSetDeviceDomain: true,
		gizwits.sdk.startWithAppID(_extends({ autoSetDeviceDomain: true }, opt), (res, err) => {
			if (err || res.errorCode !== 8316) {
				inited--;
				ret(err);
				throw new Error(err.msg);
			}
			inited++;
			gizwits.sdk.registerDeviceStatusNotifications(r => {
				// 注册全局事件
				console.log('+++++', r);
				if (r.data) {
					const { alerts, faults, data, device } = r;
					if (Array.isArray(device)) {
						device.forEach(d => broadcast(d, data, faults, alerts));
					} else broadcast(device, data, faults, alerts);
				}
			});
			gizwits.sdk.registerDeviceListNotifications(data => {
				deviceList = data.devices;
				callbackObj.deviceListChange.forEach(fun => fun(data.devices));
			});
			setTimeout(() => {
				callbackObj.start.forEach(fun => fun());
			}, 3000);
		});
		inited++;
	};

	document.addEventListener('deviceready', () => {
		deviceready = true;
		gizwits.sdk = window.cordova.plugins.GizWifiCordovaSDK;
		gizwits.device = window.cordova.plugins.GizWifiDeviceModule;
		callbackObj.deviceready.forEach(fun => fun());
	});

	sdk.init = function (opt) {
		return new Promise((callback, ret) => {
			if (inited > 2) {
				inited = 0;
			}
			const { uid, token } = opt,
			      startData = _objectWithoutProperties(opt, ['uid', 'token']);
			startData.appID = startData.appid;
			const specialProductKeys = startData.specialProductKeys;
			const getList = function () {
				gizwits.device.getBoundDevices({ uid, token, specialProductKeys }, ({ devices }) => {
					deviceList = devices;
					inited++;
					callback();
					sdkReady();
				}, ret);
			};
			if (inited === 2) getList();else callbackObj.start.push(getList);

			if (deviceready) init(startData, ret);else callbackObj.deviceready.push(() => init(startData, ret));
		});
	};
	sdk.registerNotifications = function (did, callback, ps) {
		let data = [];
		if (Array.isArray(did)) {
			did.forEach(d => callbackObj.register.push({ key: d, callback }));
			data = did;
		} else {
			callbackObj.register.push({ key: did, callback });
			data = [did];
			ps = { [did]: ps };
		}
		data.forEach(id => {
			const device = deviceList.find(d => d.did === id);
			if (!device || device.isSubscribed) return;
			gizwits.device.setSubscribe({ device, productSecret: ps[did], subscribed: true });
		});
	};

	sdk.sendCmd = function (did, data) {
		return new Promise((cb, ret) => {
			const device = deviceList.find(d => d.did === did);
			let attrs = {};
			try {
				attrs = filterData(data, sdk.dataPoints[device.productKey], true);
			} catch (error) {
				ret(error);
			}
			if (!device) return ret(new Error('不存在的did'));
			if (!device.isOnline) ret(new Error('设备已离线，指令发送失败'));
			return gizwits.device.write({ device, data: attrs }, (res, err) => {
				console.log('------', { device, data }, res, err);
				if (err) {
					ret(err);
					return;
				}
				cb(res);
			}, ret);
		});
	};

	sdk.readDevice = function (did) {
		return new Promise((res, ret) => {
			const device = deviceList.find(d => d.did === did);
			if (!device) ret(new Error('不存在的did'));
			gizwits.device.getDeviceStatus({ device }, res, ret);
		});
	};

	sdk.getDeviceList = function () {
		return deviceList.map(d => _extends({}, d, { mac: d.mac.toLowerCase() }));
	};
}