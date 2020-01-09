const config = require('../config');
const makeApi = require('./index');
const {
  request
} = require('../utils/util');

const api = {
  calFee:'app/order/calFee',//订单支付详情
  getOpenid: '/app/wx/getOpenid', // 使用code获取openid
  recharge: '/app/order/charge/order', // 充值下单
  order: '/app/order/consume/order', // 下单
  prePay: '/app/wxPay/prePay', // 预支付
  getUsingOrder: '/app/order/using/order', // 获取当前用户正在使用的订单
  getOrder: '/app/order/listCharge', // 获取订单列表
  depositOrder: '/app/order/deposit/order', // 押金下单
  feedback: {
    url: '/app/feedback/create',
    header: {
      'content-type': 'application/x-www-form-urlencoded'
    },
    isBody: true
  }, // 意见反馈
  getDevice: '/app/device/cabinetPosition', // 传经纬度获取附近电池柜
  getCode: '/app/user/messageCodeBind', // 押金验证码
  walletRecord: '/app/wallet/list', // 交易记录
  getWxMobile: '/app/wx/getPhoneNumber', // 提供加密信息给后端解密
  userInfo: '/app/user/get',
  walletPay: '/app/wallet/pay',
  walletList: '/app/wallet/balance',
  getDeviceData: '/app/device/status', // 设备当前数据点状态
  orderDetail: '/app/order/orderAppDetail',
  rechargeList: '/app/wallet/recharge',
  depositRefund: '/app/wallet/refund/order', // 押金退款
  userUpdate: '/app/user/update',
  retuen: '/app/order/returnBattery',
  getDeviceDetail: '/app/device/cabinet',
  deviceDetail: '/app/device/cabinet',
  packageList: '/app/packages/list', // 包月时长套餐
  packageOrder: '/app/packages/order/add',
  packageValid: '/app/packages/order/valid',
  changeBattery: '/app/order/changeBattery',
  orderCharge: '/app/order/consume/orderCharge',
  // ctrlState: '/app/order/ctrlState',
  doorsDetail: '/app/device/doorsDetail', //充电柜门的资料
  calFee: '/app/order/calFee', //计算订单结算费用
  getPackage: {
    url: '/app/wallet/groupByArea',
    method: 'get'
  }, // 获取当前用户拥有的套餐
  getCtrlstatChargeOrder: '/app/order/getCtrlstatChargeOrder',
  ctrlState: '/app/order/ctrlStateCharge',
  feeStandardByArea: '/app/feeStandard/byArea', // 获取需要支付的押金金额
  keeponFlag: '/app/order/keeponFlag', //是否继续租赁
  getFee:'/app/order/getFee', //时长
  check: '/app/order/check',
  orderAgainOpenDo:'/app/order/orderAgainOpenDoor',
  getAllCitys: "/app/feeStandard/provinceAndCity", //获取所有开通过的城市
  endOrder: "/app/order/consume/endOrder", // 扫码取电接口
  findCityPackage:'/app/packages/findCityPackage',
  getCabinetLoginPassword:'/dms/device/cabinet/getCabinetLoginPassword',
  getCabinetLoginPasswordFinish:'/dms/device/cabinet/getCabinetLoginPasswordFinish'
};

const services = makeApi(api);
module.exports = services;