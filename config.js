/**
 * 所有配置
 */
const config = {
  name: '骑士充电',
  version: 'v1.1.0',
  // appid: 'wx29d14db0e76b1427',
  // apiRoot:'https://apptest.dgqishihddz.com/app',
  // imgUrl:'https://apptest.dgqishihddz.com/static/',

  // version: 'v1.1.6',
  appid: 'wx6cd6579fe9b54a7b',
  apiRoot: 'https://qscdapp.qishilidian.com', // 开发环境
  imgUrl: 'https://qscdapp.qishilidian.com/static/', // 开发环境
  // apiRoot: 'https://qscdapp.qishiyidian.com', // 正式环境
  // imgUrl: 'https://qscdapp.qishiyidian.com/static/', // 正式环境
  // apiRoot: 'http://192.168.1.47:8080',//双英
  // imgUrl: 'http://192.168.1.199:8080',
  apiVersion: 'baobao',
  appKey: '123456',
  keys: {
    privacy: 'privacyKey',
    batteryMode: 'batteryMode'
  },
  amapKey: '596f902f1516a4b926c0ed091250f431',
  singlePay: false // 是否开启按次收费
};
module.exports = config;