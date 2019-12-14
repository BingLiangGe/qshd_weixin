/** 租赁流程 */
const regeneratorRuntime = require('../libs/regenerator-runtime');
const {
  effects: {
    call,
    select,
    take
  }
} = require('../libs/redux-saga');
const {
  sdk
} = require('../libs/platform-sdk/index');
const {
  wait,
  getBalance,
  urlToSno
} = require('../utils/util');
const appApi = require('../services/app');
const extend = require('./base');
const app = getApp();
const refreshOrderTime = 10000;
let count = 1;
let refreshOrderKey = 0;
let showOrderLoadingKey = 0;

function showModal(title, content) {
  return new Promise((res, ret) => {
    wx.showModal({
      title,
      content,
      success(r) {
        if (r.confirm) {
          res();
        } else if (res.cancel) {
          ret();
        }
      }
    });
  });

}

module.exports = extend({
  namespace: 'lease',
  state: {
    sno: '',
    paySuccess: false,
    order: void 0,
    deviceDetail: null,
    power: 100, // 租赁中的电池电量
    lowPowerShowed: false,
    fetchOrder: false, // 是否已经请求了订单
    changeBatteryOrderNo: null, // 换电池时新加的订单
    message: '',

    code: 0
  },
  effects: {
    * payCard({
      paytype
    }, {
      put
    }) {
      console.log(paytype)

    },
    * endOrder({
      orderNo
    }, {
      put
    }) {
      console.log(orderNo)
      if (orderNo) {
        const res = yield call(appApi.endOrder, orderNo);
        yield call(wait, 5000);
        newData = yield call(appApi.getUsingOrder);
        yield put({
          type: 'setFetchOrder',
          order: newData
        });
      } else {
        wx.showModal({
          title: '订单错误: 无法找到订单号, 请联系客服',
          showCancel: false
        })
      }
    },
    //订单取电池开柜
    * orderToOpenDoor({}, {
      put
    }) {
      const {
        lease: {
          order,
          fetchOrder
        }
      } = yield select(s => s);
      const orderNo = order.orderNo
      // const prePay = yield call(appApi.prePay, {
      //   orderNo: orderNo,
      //   payType: 1,
      //   sno: sno
      // });
      
      try {
        //在这里运行代码

        // yield call(sdk.wxPay, prePay);
        yield put({
          type: "endOrder",
          orderNo
        })
        // wx.showModal({
        //   title: '付款成功，请随手关闭舱门！',
        //   content: '',
        // })
        yield put({
          type: 'showOrderLoading',
          order: orders
        });
        yield put({
          type: "order/query"
        })
      
        wx.hideLoading()
      } catch (err) {
        yield put({
          type: "order/query"
        })
        wx.hideLoading()
      }


    },
    //充电柜扫码逻辑
    * scanCharge({
      url
    }, {
      put
    }) {
      const {
        app,
        lease: {
          order,
          fetchOrder
        }
      } = yield select(s => s);
      const {
        wallets
      } = app;
      // if (!fetchOrder) {
      //   wx.showLoading({
      //     title: '同步订单...',
      //     mask: true
      //   });
      //   yield take('lease/setFetchOrder');
      // }
      let user = app.user;
      if (!user) {
        wx.showLoading({
          title: '正在登录...',
          mask: true
        });
        yield put({
          type: 'app/login'
        });
        const ac = yield take('app/loginSuccess');
        user = ac.user;
      }
      wx.showLoading({
        title: '获取设备信息 .',
        mask: true
      });

      if (!url) {
        try {
          url = yield call(sdk.scanQRCode);
        } catch (error) {
          wx.hideLoading();
          return;
        }
      }
      const sno = urlToSno(url);
      if (!sno) {
        wx.showModal({
          title: '扫码错误',
          content: '二维码不正确'
        });
        wx.hideLoading();
        return;
      }
      try {
        const detail = yield call(appApi.deviceDetail, sno);
        console.log(detail)
        const checks = yield call(appApi.check, sno);
        const {
          serviceMode
        } = detail;
        const {
          priceAndNumDtoList
        } = serviceMode[0];
        wx.setStorage({
          key: "serviceMode",
          data: serviceMode
        })
        if (!checks) {
          wx.showModal({
            title: '温馨提示',
            content: '系统检修，暂停使用！'
          });
          return;
        }
        if (order) {
          if (order.sno == sno) {
            const orderNo = order.orderNo;
            wx.showModal({
              title: '确认支付',
              content: '如要继续充电请再次扫码',
              cancelText: '否',
              confirmText: '是',
              success: (res) => {
                if (res.confirm) {
                  wx.navigateTo({
                    url: '../charge_schedule/charge_schedule'
                  });
                } else if (res.cancel) {}
              }

            });
            wx.hideLoading();
            return;
          }
        }
        if (detail.onlineStatus !== 1) {
          wx.hideLoading();
          wx.showModal({
            title: '温馨提示',
            content: '当前电池柜已离线，暂不能租用。'
          });
          return;
        }
        yield put({
          type: 'set',
          sno,
          paySuccess: false,
          deviceDetail: detail
        });
        wx.hideLoading();
        wx.navigateTo({
          url: '../chargingTank/chargingTank?detail=' + sno
        });

      } catch (error) {
        console.log(error)
        wx.hideLoading();
      }
    },
    * orderCharge({
      productServiceDetailId
    }, {
      put
    }) {
      const {
        deviceDetail,
        sno
      } = yield select(s => s.lease);
      const serviceMode = deviceDetail.serviceMode[0];
      wx.showLoading({
        title: '正在下单...',
        mask: true
      });
      try {
        const order = yield call(appApi.orderCharge, {
          openid: getData('openid'),
          sno,
          productServiceDetailId: productServiceDetailId, //serviceMode.priceAndNumDtoList[0].id,
          serviceModeId: serviceMode.serviceId,
          idx: 10,
          btype: 0,
          num: 730
        }); // 下单 syh 
        yield put({
          type: 'payCharge',
          order,
          productServiceDetailId,
          sno,
          checkOrder: true
        });
      } catch (error) {
        wx.hideLoading();
        return setTimeout(() => wx.navigateTo({
          url: '../index/index'
        }), 2000);
      }
    },

    //syh 


    * order({
      payType,
      mode
    }, {
      put
    }) { // 下单支付
      const {
        sno
      } = yield select(s => s.lease);
      wx.showLoading({
        title: '正在下单...',
        mask: true
      });
      try {
        const order = yield call(appApi.order, {
          sno
        }); // 下单
        yield put({
          type: 'pay',
          order,
          payType,
          sno,
          checkOrder: true
        });
      } catch (error) {
        wx.hideLoading();
      }
    },

    * pay({
      order,
      payType,
      sno,
      checkOrder
    }, {
      put
    }) {
      const {
        wallets
      } = yield select(s => s.app);
      const balance = getBalance(wallets);
      if (order.payMoney) { // 非包月
        if (!payType && order.payMoney > balance) payType = 1;
        if (payType === 1) {
          const prePay = yield call(appApi.prePay, {
            orderNo: order.orderNo,
            payType: 1,
            sno
          });
          yield call(sdk.wxPay, prePay);
        } else {
          if (order.payMoney > balance) {
            wx.showToast({
              title: '余额不足',
              icon: 'loading',
              duration: 2000
            });
            return setTimeout(() => wx.navigateTo({
              url: '../recharge/recharge'
            }), 2000);
          }
          yield call(appApi.walletPay, {
            orderNo: order.orderNo
          });
          yield put({
            type: 'app/getWallets'
          });
        }
        yield put({
          type: 'paySuccess',
          order
        });
      } else {
        if (checkOrder) yield put({
          type: 'checkOrder',
          orderNo: order.orderNo
        });
        else yield put({
          type: 'refreshOrder'
        }); // 直接刷一次订单
      }
    },
    * refreshOrder({
      init
    }, {
      put
    }) {
      refreshOrderKey = Math.random();
      const thisKey = refreshOrderKey;
      const {
        user
      } = yield select(s => s.app);
      if (user) {
        let newData = null;
        try {
          newData = yield call(appApi.getUsingOrder);
          yield put({
            type: 'setFetchOrder',
            order: newData
          });
        } catch (error) {
          return console.error('刷新订单错误', error);
        }
        console.log('刷到订单', newData);
        const {
          changeBatteryOrder
        } = yield select(s => s.lease);
        if (!newData) {
          if (!init) wx.hideLoading();
          if (changeBatteryOrder) { // 换电池
            yield put({
              type: 'set',
              changeBatteryOrder: null
            });
            yield put({
              type: 'pay',
              order: changeBatteryOrder,
              sno: changeBatteryOrder.sno
            });
          }
          return;
        } else {
          if (changeBatteryOrder && changeBatteryOrder.orderNo === newData.orderNo) { // 已经切换了换电池的订单
            wx.hideLoading();
            yield put({
              type: 'set',
              changeBatteryOrder: null
            });
            // wx.showModal({ title: '更换电池', content: '新电池柜门已打开，请取走电池。' });
            // refreshOrderTime = 10000;
          }
          yield put({
            type: 'set',
            order: newData
          });
          if (!newData.batterySno) return; // 没有电池不刷订单
          const data = yield call(appApi.getDeviceData, newData.batterySno); // 刷新设备电量信息
          yield put({
            type: 'set',
            power: data.battery_soc
          });
        }
      }
      yield call(wait, refreshOrderTime);
      if (thisKey !== refreshOrderKey) return;
      yield put({
        type: 'refreshOrder'
      });
    },

    * showOrderLoading({
      order
    }, {
      put
    }) { // 刷新状态框
      wx.hideLoading();
      refreshOrderKey = -1; // 停止刷新订单
      count = ++count;
      console.log(count)
      showOrderLoadingKey = Math.random();
      const thisKey = showOrderLoadingKey;

      let res = null;
      try {
        res = yield call(appApi.ctrlState, order);
      } catch (error) {
        console.error('刷新状态失败，1秒后重试');
      }
      if (res) {
        yield put({
          type: 'set',
          message: res.msg,
          code: res.state
        });

        if (!res.next) {
          // if (checkOrder) yield put({type: 'set',paySuccess: true, lowPowerShowed: false });
          count = 0;
          yield put({
            type: 'refreshOrder'
          });
          yield call(wait, 5000);
          yield put({
            type: 'set',
            message: null,
            code: null
          });
          return;
        }
      }
      yield call(wait, 3000);
      if (thisKey !== showOrderLoadingKey) return; // 防止重复触发
      if (count > 40) {
        count = 0;
        yield put({
          type: 'set',
          message: null,
          code: null
        });
        return;
      }

      yield put({
        type: 'showOrderLoading',
        order
      });
    },




    * paySuccess({
      order
    }, {
      put
    }) {
      wx.showLoading({
        title: '订单确认中...',
        mask: true
      });
      yield put({
        type: 'set',
        changeBatteryOrder: null
      });
      yield put({
        type: 'checkOrder',
        orderNo: order.orderNo
      });
    },


    * showOrderLoading({order}, { put}) { // 刷新状态框
      wx.hideLoading();
      refreshOrderKey = -1; // 停止刷新订单
      count = ++count;
      showOrderLoadingKey = Math.random();
      const thisKey = showOrderLoadingKey;
      let res = null;
      try {
        res = yield call(appApi.ctrlState, order);
      } catch (error) {
        console.error('刷新状态失败，1秒后重试');
      }
      if (res) {
        yield put({
          type: 'set',
          message: res.msg,
          code: res.state
        });

        if (!res.next) {
          // if (checkOrder) yield put({type: 'set',paySuccess: true, lowPowerShowed: false });
          count = 0;
          yield put({
            type: 'refreshOrder'
          });
          yield call(wait, 5000);
          yield put({
            type: 'set',
            message: null,
            code: null
          });
          return;
        }
      }
      yield call(wait, 3000);
      if (thisKey !== showOrderLoadingKey) return; // 防止重复触发
      if (count > 40) {
        count = 0;
        yield put({
          type: 'set',
          message: null,
          code: null
        });
        return;
      }

      yield put({
        type: 'showOrderLoading',
        order
      });
    },
    *
    return (action, {
      put
    }) {
      yield put({
        type: 'set',
        changeBatteryOrder: null
      });
      const {
        order,
        fetchOrder
      } = yield select(s => s.lease);
      let url = null;
      try {
        url = yield call(sdk.scanQRCode);
      } catch (error) {
        wx.hideLoading();
        return;
      }
      const sno = urlToSno(url);
      if (!sno) {
        wx.showModal({
          title: '扫码错误',
          content: '二维码不正确'
        });
        wx.hideLoading();
        return;
      }
      if (fetchOrder && !order) return;
      wx.showLoading({
        title: '获取设备信息',
        mask: true
      });
      try {
        const detail = yield call(appApi.getDeviceDetail, sno);


        if (order && detail.repayAvail < 1) { // 不够2空仓不能还电池
          wx.hideLoading();
          wx.showModal({
            title: '空仓不足',
            content: '当前电池柜空仓不足2仓，暂时不能还电池。',

          });
          return;
        }
        wx.showLoading({
          title: '等待归还',
          mask: true
        });
        yield call(appApi.retuen, sno);
        yield put({
          type: 'showOrderLoading',
          orderNo: order.orderNo
        });
      } catch (error) {
        console.log('发送指令失败', error);
      }
      wx.hideLoading();
    },
    * replace({
      sno
    }, {
      put
    }) { // 换流程
      const {
        order: oldOrder
      } = yield select(s => s.lease);
      wx.showLoading({
        title: '等待归还',
        mask: true
      });
      try {
        const order = yield call(appApi.changeBattery, sno);
        yield put({
          type: 'set',
          changeBatteryOrder: order
        });
        yield put({
          type: 'showOrderLoading',
          orderNo: oldOrder.orderNo

        });
      } catch (error) {
        console.log('发送指令失败', error);
      }
      wx.hideLoading();
    }
  },
  reducers: {
    hideLowPower(state) {
      return { ...state,
        lowPowerShowed: true
      };
    },
    setFetchOrder(state, {
      order
    }) {
      return { ...state,
        fetchOrder: true,
        order
      };
    }
  }
});