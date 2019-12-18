// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const { models } = require('../index/index');
const api = require('../../services/app');
getStoreToPage({
  data: {
    models,
    time: 0
  },
  countTime() {
    const { time } = this.data;
    if (time <= 0) return;
    setTimeout(() => {
      this.setData({ time: time - 1 });
      this.countTime();
    }, 1000);
  },
  /**
   * 生命周期函数--监听页面加载
   */
  openDoor(e) {
    console.log(e.currentTarget.dataset.orderno);
    const { orderno } = e.currentTarget.dataset;
    this.setData({ time: 60 });
    this.countTime();
    wx.showLoading({
      title: '正在打开舱门',
      mask: true
    })
    this.props.dispatch({
      type: 'lease/orderToOpenDoor',
      callBack: () => {
        wx.navigateBack({
          detail: 1
        })
      }
    });

  },
  didUpdate(props) {
    const { currentOrder, power, user } = props;
    console.log(currentOrder)

  },


  onLoad(e) {
    const { statusCode, orderNo } = this.props.currentOrder;
    console.log(orderNo)
    if (statusCode == 4) {

      // api.getCtrlstatChargeOrder(orderNo).then(res => {
      //   console.log(res)

      // }

      // );
    }
  }
},
  'app.user',
  'order.currentOrder',
  'lease.power'
);
