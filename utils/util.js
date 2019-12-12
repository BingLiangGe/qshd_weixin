const config = require('../config');


const balanceType = 1;

const [setData, getData] = (function() {
  const obj = {};

  function setFun(key, data) {
    obj[key] = data;
  }

  function getFun(key) {
    return obj[key];
  }
  return [setFun, getFun];
}());

const formatTime = date => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();
  const minute = date.getMinutes();
  const second = date.getSeconds();

  return `${[year, month, day].map(formatNumber).join('/')} ${[hour, minute, second].map(formatNumber).join(':')}`;
};

const formatNumber = n => {
  n = n.toString();
  return n[1] ? n : `0${n}`;
};

function request(url, opt) {
  const timeout = opt.timeout || 30 * 1000; // 默认30秒超时
  const p = new Promise((resolve, ret) => {
    let token = getData('token')
    if (!token) {
      token = wx.getStorageSync("token")
    }
    wx.request({
      ...opt,
      url,
      header: { ...opt.header,
        Authorization: token,
        Version: config.apiVersion
      },
      data: opt.body ? opt.body : {
        appKey: config.appKey,
        data: opt.data,
        version: config.apiVersion
      },
      success: res => {
        if (checkStatus(res)) {
          resolve(res.data);
        } else {
          ret(res);
        }
      },
      fail: ret
    });
  });
  return promiseTimeout(p, timeout);
}

function checkStatus(res) {
  return res.statusCode === 200;
}

function parseJSON() {

}

/**
 * 从扫描出来的url里解析出sno
 * @param {String} url
 */
function urlToSno(url) {
  const search = url.split('?')[1];
  if (!search) return '';
  const arr = search.split('&');
  const params = {};
  arr.forEach(p => {
    const tem = p.split('=');
    params[tem[0]] = tem[1];
  });
  return params.deviceId;
}


function timeToDes(time) {
  time = parseFloat(time);
  if (!time || isNaN(time)) return [0, 0, 0];
  const des = [];
  const m = 60 * 1000;
  const h = 60 * m;
  const d = 24 * h;
  des.push(Math.floor(time / d));
  time = time % d;
  des.push(Math.floor(time / h));
  time = time % h;
  des.push(Math.floor(time / m));
  return des;
}

function timeToValue(time) {
  const now = new Date();
  if (time) {
    const tem = new Date(time * 60 * 1000 + now * 1);
    const h = tem.getHours();
    const m = tem.getMinutes();
    return `${toTwo(h)}:${toTwo(m)}`;
  } else {
    return '';
  }
}

function toTwo(v) {
  return v < 10 ? `0${v}` : v.toString();
}

function timeToDateString(time) {
  const d = new Date(time);
  return `${d.getFullYear()}-${toTwo(d.getMonth() + 1)}-${toTwo(d.getDate())} ${toTwo(d.getHours())}:${toTwo(d.getMinutes())}:${toTwo(d.getSeconds())}`;
}

function isEqual(obj1 = {}, obj2 = {}) {
  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);
  if (keys1.length !== keys2.length) return false;
  for (let i = 0; i < keys1.length; i++) {
    const k = keys1[i];
    if (obj1[k] !== obj2[k]) return false;
  }
  return true;
}

function get(obj, path, defaultValue) {
  const paths = path.split(/[.[\]"']/).filter(s => s);
  let tem = obj;
  for (const s of paths) {
    if (tem === undefined || tem === null) return defaultValue;
    tem = tem[s];
  }
  return typeof tem === 'undefined' ? defaultValue : tem;
}

function cloneDeep(obj) {
  if (typeof obj === 'object') {
    const res = { ...obj
    };
    for (const k in obj) {
      if (typeof obj[k] === 'function') continue;
      res[k] = cloneDeep(obj[k]);
    }
    return res;
  } else {
    return obj;
  }
}

function wait(time = 1000) {
  return new Promise((res) => {
    setTimeout(() => res(time), time);
  });
}

// 给promise添加timeout功能，超时后抛timeout错误
function promiseTimeout(promise, timeout) {
  return Promise.race([wait(timeout).then(() => {
    throw new Error('timeout');
  }), promise]);
}


/**
 * 控制请求参数，同一参数不会发送多次请求
 * @param {*} fun
 */
export function paramsControl(fun) {
  const paramsMap = new Map();
  return (params = {}, ...args) => {
    const key = JSON.stringify(params);
    let promise = paramsMap.get(key);
    if (!promise) {
      promise = fun(params, ...args).then(res => { // 请求返回则删除
        paramsMap.delete(key);
        return res;
      }).catch(err => {
        paramsMap.delete(key);
        throw err;
      });
      paramsMap.set(key, promise);
    }
    return promise;
  };
}

function getOrderListParams(current = 0, size = 10, openid = getData('openid')) {
  return {
    asc: false,
    current,
    orderByField: 'ctime',
    query: {
      openId: openid
    },
    size
  };
}

function rad(d) {
  return d * Math.PI / 180.0;
}

function getDistance(lat1, lng1, lat2, lng2) {
  if ((Math.abs(lat1) > 90) || (Math.abs(lat2) > 90)) {
    return 0;
  }
  if ((Math.abs(lng1) > 180) || (Math.abs(lng2) > 180)) {
    return 0;
  }
  const radLat1 = rad(lat1);
  const radLat2 = rad(lat2);
  const a = radLat1 - radLat2;
  const b = rad(lng1) - rad(lng2);
  const s = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin(a / 2), 2) +
    Math.cos(radLat1) * Math.cos(radLat2) * Math.pow(Math.sin(b / 2), 2)));
  return (s * 6378.137).toFixed(1) * 1;
}

function getBalance(wallets, type = balanceType) {
  if (!Array.isArray(wallets)) return 0;
  const wallet = wallets.find(w => w.walletType === type);
  return wallet ? wallet.money * 1 : 0;
}

/**
 * 对比城市与省份是否相等
 * @param {*} city
 * @param {*} city1
 */
function equalCity(city, city1) {
  if (typeof city !== 'string' || typeof city1 !== 'string') return city === city1;
  const reg = /[市省]/;
  return city.replace(reg, '') === city1.replace(reg, '');
}

/**
 * 从套餐列表里面返回指定城市的包月信息
 * @param {Array} list 套餐列表
 * @param {String} city 指定城市
 */
function getPackage(list, city, province) {
  let res = list.find(p => p.city === city && p.province === province);
  if (!res) {
    city = city.replace('市', '');
    province = province.replace('省', '');
    res = list.find(p => equalCity(p.city, city) && equalCity(p.province, province));
  }
  return res || null;
}

function getDeviceStateIconName(code) {
  switch (code) {
    case 2100: // 还 门锁打开中
    case 2101: // 电池锁打开中
    case 100: // 换电池过程中的还电池过程：开门锁中
    case 101:
      return 'STATICO7';
    case 102:
    case 2102: // 请插入电池
      return 'STATICO8';
    case 103:
    case 2103: // 正在识别电池
      return 'STATICO9';
    case 2104: // 请关闭仓门
    case 104: // 换电池过程中的还电池过程：等待关门
      return 'STATICO20';
    case 1103:
    case 203:
      return 'STATICO3';
    case 1100: // 借电池过程：开门锁中
    case 1101:
    case 200: // 换电池过程中的借电池过程：开门锁中
    case 201: // 换电池过程中的借电池过程：开电池锁中
      return 'STATICO1';
    case 1102: // 借电池过程：等待取出电池
      return 'STATICO2';
    case 105: // 换电池过程中的还电池过程：还结束
      return 'STATICO15';
    case 202: // 换电池过程中的借电池过程：等待取出电池
      return 'STATICO17';
    case 300: // 换电池过程中的退电池过程：开门锁中
    case 301:
      return 'STATICO4';
    case 302:
      return 'STATICO5';
    case 303:
      return 'STATICO6';
    case 1104:
    case 2105:
    case 204:
    case 304:
      return 'STATICO12';
    case 6100:
    case 6101: // 打开门失败
    case 7100:
    case 7101:
    case 8100:
    case 8101:
    case 8200:
    case 8201:
    case 8300:
    case 8301:
      return 'STATICO18';
    case 6102: // 还电池过程：没有插入电池
    case 8102:
      return 'STATICO19';
    case 6103: // 还电池过程：识别电池出错
    case 8103:
      return 'STATICO10';
    case 7102: // 借电池过程：没有取出电池
    case 8202:
    case 8302:
      return 'STATICO14';
    case 6104:
    case 7103:
    case 8104:
    case 8203:
    case 8303:
      return 'STATICO13';
    default:
      return 'STATICO1';
  }
}

function buttonClicked(self) {
  self.setData({
    buttonClicked: true
  })
  setTimeout(function() {
    self.setData({
      buttonClicked: false
    })
  }, 3000)
}

function newIsEqual(oldData, newData) {
  // 类型为基本类型时,如果相同,则返回true
  if (oldData === newData) return true
  if (compareObj.isObject(oldData) && compareObj.isObject(newData) && Object.keys(oldData).length === Object.keys(newData).length) {
    // 类型为对象并且元素个数相同
    // 遍历所有对象中所有属性,判断元素是否相同
    for (const key in oldData) {
      if (oldData.hasOwnProperty(key)) {
        if (!compareObj.compare(oldData[key], newData[key])) {
          // 对象中具有不相同属性 返回false
          return false
        }
      }
    }
  } else if (compareObj.isArray(oldData) && compareObj.isArray(oldData) && oldData.length === newData.length) {
    // 类型为数组并且数组长度相同
    for (let i = 0, length = oldData.length; i < length; i++) {
      if (!compareObj.compare(oldData[i], newData[i])) {
        // 如果数组元素中具有不相同元素,返回false
        return false
      }
    }
  } else {
    // 其它类型,均返回false
    return false
  }
  // 走到这里,说明数组或者对象中所有元素都相同,返回true
  return true
}

module.exports = {
  formatTime,
  request,
  checkStatus,
  parseJSON,
  urlToSno,
  timeToDes,
  timeToValue,
  timeToDateString,
  isEqual,
  newIsEqual,
  get,
  cloneDeep,
  wait,
  paramsControl,
  setData,
  getData,
  getOrderListParams,
  balanceType,
  getDistance,
  getBalance,
  promiseTimeout,
  getDeviceStateIconName,
  getPackage,
  equalCity,
  buttonClicked
};