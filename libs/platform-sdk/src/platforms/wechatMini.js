'use strict';

Object.defineProperty(exports, "__esModule", {
	value: true
});

var _extends = Object.assign || function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; };

/** 微信小程序环境下 */
/* global wx*/

const CONNECTING = 0; // 连接还没开启。
const OPEN = 1; // 连接已开启并准备好进行通信。
const CLOSING = 2; // 连接正在关闭的过程中。
const CLOSED = 3; // 连接已经关闭，或者连接无法建立

class WebSocket {
	// 微信小程序下模拟原生socket操作
	constructor(url, opt) {
		console.log(url, opt);
		this.eventHandle = {};
		wx.connectSocket(_extends({
			url
		}, opt, {
			success: (a, b, c) => {
				console.log('connectSocket success', a, b, c);
			},
			fail: (a, b, c) => {
				console.log('connectSocket fail', a, b, c);
			},
			complete: (a, b, c) => {
				console.log('connectSocket complete', a, b, c);
			}
		}));
		this.readyState = CONNECTING;
		wx.onSocketOpen(() => {
			console.log('WebSocket链接打开');
			this.readyState = OPEN;
			this.dispatchEvent('open');
		});
		wx.onSocketError(res => {
			this.readyState = CLOSED;
			console.error('WebSocket连接打开失败', res);
		});
		wx.onSocketMessage(res => {
			console.log('WebSocket信息', res);
			this.dispatchEvent({ name: 'message', data: res.data });
		});
		wx.onSocketClose(() => {
			console.log('WebSocket链接关闭', new Date());
			this.readyState = CLOSED;
			this.dispatchEvent('close');
		});
	}

	addEventListener(event, handle) {
		this.eventHandle[event] = this.eventHandle[event] || [];
		this.eventHandle[event].push(handle);
	}

	removeEventListener(event, handle) {
		const funArr = this.eventHandle[event];
		if (funArr) {
			this.eventHandle[event] = funArr.filter(fun => fun !== handle);
		}
	}

	dispatchEvent(event) {
		let data;
		let eventName = event;
		if (typeof event === 'object') {
			eventName = event.name;
			data = event.data;
		}
		const funArr = this.eventHandle[eventName];
		if (funArr) funArr.forEach(fun => fun.call(this, { event: eventName, data }));
	}

	send(data) {
		wx.sendSocketMessage({ data });
	}

	close() {
		wx.closeSocket();
	}
}

exports.WebSocket = WebSocket;
class CustomEvent {
	// 微信小程序下模拟CustomEvent操作
	constructor(event) {
		this.name = event;
	}
}

exports.CustomEvent = CustomEvent;
function fetch(url, opt) {
	return new Promise((resolve, ret) => {
		wx.request(_extends({
			url
		}, opt, {
			header: opt.headers,
			success: resolve,
			fail: ret
		}));
	});
}

exports.default = {
	fetch, CustomEvent, WebSocket
};