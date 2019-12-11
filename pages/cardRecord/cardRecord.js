// 选择型号，支付页面
const {
  getStoreToPage
} = require('../../utils/pageUtil');
const api = require('../../services/app');
const {
  sdk
} = require('../../libs/platform-sdk/index');
const {
  getPackage,
  buttonClicked
} = require('../../utils/util');
const app = getApp();

getStoreToPage({
    data: {
      cardList: '',
      isblocked: '',
      coupon: '',
      orderNo: '',
      reFee: '',
      remainderDay: '',

      province: '',
      buttonClicked: false, //处理多次点击
      flag: '',
      count: '',
      blockedPackageTime: '',
      validtime: '',
      city: '',
      coupon: false,
      isRefund: false
    },
    goToBuyCard(e) {
      const {
        city,
        province
      } = this.data

      this.goTo(`../buyCard/buyCard`)
    },
    retreatTimePackageInfo(orderNo) {
      api.retreatTimePackageInfo(orderNo).then(res => {
        this.setData({
          reFee: res.reFee,
          remainderDay: res.remainderDay
        });
      }).catch(err => {
        this.setData({
          isRefund: false
        });

        console.error(err);
      });

    },
    refundModal(e) {
      const orderNo = e.currentTarget.dataset.orderno;
      console.log(orderNo)
      this.retreatTimePackageInfo(orderNo)
      this.setData({
        isRefund: true,
        orderNo: orderNo
      });
    },
    didUpdate(props) {
      const cardList = props.list
      if (cardList instanceof Array && cardList.length) {
        console.log(cardList)
        this.setData({
          cardList
        });
      }
    },
    onLoad(option) {

    }
  },
  'app.user',
  'lease.deviceDetail',
  'app.refundMoney',
  'package.refundMoneyObj',
  'package.list'
);