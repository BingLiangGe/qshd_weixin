'use strict';

Object.defineProperty(exports, "__esModule", {
	value: true
});

var _extends = Object.assign || function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; }; /**
                                                                                                                                                                                                                                                                   * 普通浏览器环境下
                                                                                                                                                                                                                                                                   */


exports.default = webInit;



var _tool = require('../tool');

var _agent = require('../agent');

var _agent2 = _interopRequireDefault(_agent);

var _wechatMini = require('./wechatMini');

var _wechatMini2 = _interopRequireDefault(_wechatMini);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

let gl = window;
if (_agent2.default.wechatMini) {
	gl = _wechatMini2.default;
}

const { WebSocket, CustomEvent, fetch } = gl;

const openApi = 'https://api.gizwits.com/';
const deviceListUrl = 'app/bindings';
let pingTimeId = null;
let deviceList = [];

function getDevices(appid, token) {
	return fetch(`${openApi}${deviceListUrl}?show_disabled=1&limit=1000&skip=0`, {
		headers: {
			'X-Gizwits-Application-Id': appid,
			'X-Gizwits-User-token': token
		}
	}).then(_tool.checkStatus).then(_tool.parseJSON).then(({ devices }) => {
		return new Promise(res => {
			res(devices.map(d => {
				const D = {};
				Object.keys(d).forEach(k => D[(0, _tool.toUpperCase)(k)] = d[k]);
				return D;
			}));
		});
	});
}

function webInit(sdk, callbackObj, sdkReady) {
	// 使用websocket
	let socket = null;
	let socketOnColse = _tool.noop;
	const heartbeatInterval = 60; // 心跳间隔
	let intervalId = null;
	const cmds = {
		ping: 'ping',
		pong: 'pong',
		login: 'login_req',
		loginRes: 'login_res',
		subscribe: 'subscribe_req',
		write: 'c2s_write',
		read: 'c2s_read',
		noti: 's2c_noti',
		online: 's2c_online_status'
	};

	const subscribeData = new Set(); // 用户进行过订阅的data，重新连接时需要重新发送订阅

	/**
  * 初始化sdk
  * @param {object} opt
  */
	sdk.init = function (opt) {
		return new Promise((res, ret) => {
			if (socket) {
				socket.close();
				socket = null;
				socketOnColse = () => sdk.init(opt).then(res).catch(ret);
				return;
			}

			// 连接websocket，登录成功之后才算成功
			socket = new WebSocket(`ws://${opt.host}:${opt.port}/ws/app/v1`);

			// 封装发送方法
			socket.sendMessage = function sendMessage(msg) {
				console.log('websocket----', msg);
				this.send(JSON.stringify(msg));
			};

			// 监听某个命令
			socket.listenCmd = function listenCmd(cmd, fun) {
				this.addEventListener(cmd, fun);
			};

			socket.addEventListener('open', () => {
				// websocket连接打开后
				// 定时心跳
				intervalId = setInterval(() => {
					socket.sendMessage({ cmd: cmds.ping });
					pingTimeId = setTimeout(() => socket.close(), 10000);
					getDevices(opt.appid, opt.token).then(devices => {
						deviceList = devices;
					});
				}, heartbeatInterval / 2 * 1000);

				// 登录
				socket.sendMessage({
					cmd: cmds.login,
					data: _extends({
						auto_subscribe: false
					}, opt, {
						p0_type: 'attrs_v4',
						heartbeat_interval: heartbeatInterval
					})
				});

				// 监听登录成功事件
				socket.listenCmd(cmds.loginRes, ({ data }) => {
					if (data.success) {
						getDevices(opt.appid, opt.token).then(devices => {
							deviceList = devices;
							sdkReady();
							res();
						}).catch(ret);
					} else ret(new Error('登录失败'));
				});

				// 监听心跳回应
				socket.listenCmd(cmds.pong, () => {
					clearTimeout(pingTimeId);
				});
			});
			socket.addEventListener('error', ret);
			socket.addEventListener('close', () => {
				// websocket关闭清理
				console.log('websock已关闭');
				clearInterval(intervalId);
				if (socket) {
					// 不是主动关闭而是意外关闭，重新连接
					console.log('不是主动关闭,发起重新连接');
					sdk.init(opt).then(() => {
						// 重新订阅
						const dids = Array.from(subscribeData).map(did => ({ did }));
						socket.sendMessage({ cmd: cmds.subscribe, data: dids });
						setTimeout(() => dids.forEach(d => sdk.readDevice(d.did)), 10000);
					}).catch(err => {
						throw err;
					});
				}
				socket = null;
				socketOnColse();
			});
			socket.addEventListener('message', e => {
				// 监听推送事件，转为发布命令事件
				const d = JSON.parse(e.data);
				console.log('websocket+++++', d);
				const { cmd, data } = d;
				const event = new CustomEvent(cmd);
				event.data = data;
				socket.dispatchEvent(event);
			});
			socket.listenCmd(cmds.noti, data => {
				// 监听数据
				const { data: { attrs, did } } = data;
				const device = deviceList.find(d => d.did === did);
				const callbacks = callbackObj.register.filter(o => o.key === did);
				callbacks.forEach(cb => {
					if (cb) cb.callback(attrs, device);
				});
			});
			socket.listenCmd(cmds.online, data => {
				// 监听设备上线离线
				deviceList.forEach(d => {
					if (d.mac === data.mac) d.isOnline = data.online;
				});
				callbackObj.online.forEach(fun => fun(_extends({}, data)));
			});
		});
	};

	/**
  * 订阅设备
  * @param {string} did
  * @param {function} callback
  */
	sdk.registerNotifications = function (did, callback) {
		// 订阅设备，当设备数据点有更新时会调用callback
		const data = [];
		if (Array.isArray(did)) {
			did.forEach(d => {
				callbackObj.register.push({ key: d, callback });
				subscribeData.add(d);
				data.push({ did: d });
			});
		} else {
			callbackObj.register.push({ key: did, callback });
			subscribeData.add(did);
			data.push({ did });
		}
		socket.sendMessage({ cmd: cmds.subscribe, data });
	};

	/**
  * 发送指令
  * @param {string} did
  * @param {object} data
  */
	sdk.sendCmd = function (did, data) {
		return new Promise((res, ret) => {
			const device = deviceList.find(d => d.did === did);
			if (!device) return ret(new Error('不存在的did'));
			if (!device.isOnline) ret(new Error('设备已离线，指令发送失败'));
			socket.sendMessage({
				cmd: cmds.write,
				data: {
					did,
					attrs: data
				}
			});
			return res();
		});
	};

	/**
  * 读取设备数据点数据
  * @param {string} did
  * @param {object} data
  */
	sdk.readDevice = function (did, data) {
		return new Promise((res, ret) => {
			socket.sendMessage({
				cmd: cmds.read,
				data: {
					did,
					names: data
				}
			});
			res();
		});
	};

	sdk.getDeviceList = function () {
		return deviceList.map(d => _extends({}, d, { mac: d.mac.toLowerCase() }));
	};
}