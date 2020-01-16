// 购买月卡
const {
  getStoreToPage
} = require('../../utils/pageUtil');
const api = require('../../services/app');
const {
  sdk
} = require('../../libs/platform-sdk/index');
const {
  getPackage
} = require('../../utils/util');
const app = getApp();
getStoreToPage({
    data: {
      orderNo: '',
      sno: '',
      amountTotal: '',
      tmStorage: '',
      tmCharge: '',
      time: 60,
      longtimes: ''
    },
    payTest() {
      this.props.dispatch({
        type: 'lease/payTest',
        orderNo:this.data.orderNo,
        callback: (response) => {
          console.log(response)
          if (response) {
            wx.reLaunch({
              url: '../index/index',
            })
          } else {
            console.log('支付失败')
          }
        }


      }
      
      );

    },
    countTime() {
      const {
        time
      } = this.data;
      if (time <= 0) {
      
        wx.reLaunch({
          url: '../index/index',
        })
        return;
      }
      this.setData({
        longtimes: setTimeout(() => {
          this.setData({
            time: time - 1
          });
          this.countTime();
        }, 1000)
      })

   
    },
    didUpdate({
      order,
      user
    }) {
      if (order) {
        let {
         
          sno
        } = order
        this.setData({
       
          sno
        })
      }
    },

    onShow() {




    },
    onReady() {

      this.countTime();
      const {
       
        sno
      } = this.data
      // wx.showLoading({
      //   title: '加载中',
      // })


      // api.calFee(sno)
      //   .then(res => {
      //     wx.hideLoading();
      //     console.log(res)
      //     const tmCharge = Math.ceil(res.tmCharge);
      //     const tmStorage = Math.ceil(res.tmStorage);
      //     const amountTotal = res.amountTotal.toFixed(2);
      //     const orderNo = res.orderNo

      //     wx.setStorageSync('orderNo', orderNo)
      //     this.setData({
      //       tmCharge: tmCharge,
      //       amountTotal: amountTotal,
      //       tmStorage: tmStorage, //Math.ceil(res.tmStorage),
      //       amountStorage: res.amountStorage.toFixed(2), //储物时长
      //       amountCharge: res.amountCharge.toFixed(2),
      //     });
      //   })



    },
  calFee(){
    console.log(this.props)
      api.calFee()
        .then(res => {
          wx.hideLoading();
          console.log(res)
          const tmCharge = Math.ceil(res.tmCharge);//充电时常
          const tmStorage = Math.ceil(res.tmStorage);//储物时长
          const amountCharge = res.amountCharge;
          const amountStorage= res.amountStorage.toFixed(2);
          const amountTotal = res.amountTotal.toFixed(2);//总费用
         const orderNo = res.orderNo

          // wx.setStorageSync('orderNo', orderNo)
          this.setData({
            orderNo:orderNo,
            tmCharge: tmCharge,
            amountTotal: amountTotal,
            tmStorage: tmStorage, //Math.ceil(res.tmStorage),
            amountStorage: amountStorage, //储物时长
            amountCharge: res.amountCharge.toFixed(2),
          });
        })
  },
    onLoad(option) {

     this.calFee();

      console.log(option.flag)

    },
    onHide(){
      console.log('sss');wx.reLaunch({
        url: '../index/index',
      })
     
      
    },
    onUnload() {
      clearTimeout(this.data.longtimes);
    }
  },
  'app.user',
  'lease.order',
  'package.refundMoneyObj',
  'package.list',

);