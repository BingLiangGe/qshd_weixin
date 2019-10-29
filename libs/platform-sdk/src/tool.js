'use strict';

Object.defineProperty(exports, "__esModule", {
	value: true
});
exports.parseJSON = parseJSON;
exports.checkStatus = checkStatus;
exports.getCookie = getCookie;
exports.wait = wait;
exports.toUpperCase = toUpperCase;
exports.noop = noop;

var _agent = require('./agent');

var _agent2 = _interopRequireDefault(_agent);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function parseJSON(response) {
	return _agent2.default.wechatMini ? response.data : response.json();
} /**
   * 提供本模块依赖的工具函数
   */
function checkStatus(response) {
	const status = _agent2.default.wechatMini ? response.statusCode : response.status;
	if (status >= 200 && status < 300) {
		return response;
	}

	const error = new Error(response.statusText);
	error.response = response;
	throw error;
}

function getCookie(name) {
	if (document.cookie.length > 0) {
		let start = document.cookie.indexOf(`${name}=`);
		if (start !== -1) {
			start = start + name.length + 1;
			let end = document.cookie.indexOf(';', start);
			if (end === -1) end = document.cookie.length;
			return unescape(document.cookie.substring(start, end));
		}
	}
	return '';
}

function wait(time) {
	return new Promise(res => {
		setTimeout(() => res(time), time);
	});
}

/**
 * 带下划线字符串转驼峰
 * @param {string} str
 * @returns {string}
 */
function toUpperCase(str) {
	return str.replace(/_(\w)/g, (all, letter) => letter.toUpperCase());
}

function noop() {
	console.log('待实现');
}