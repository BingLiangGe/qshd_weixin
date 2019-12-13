// 选择型号，支付页面
const {
  getStoreToPage
} = require('../../utils/pageUtil');
const {
  models
} = require('../index/index');

getStoreToPage({
    data: {
      models
    },
    endOrder() {
      this.props.dispatch({
        type: 'lease/orderToOpenDoor'
      });
    },
    toOrder({
      currentTarget: {
        dataset: {
          id
        }
      }
    }) {
      const {
        dispatch,
        list
      } = this.props;
      console.log(list)
      const order = list.find(o => o.orderNo === id);

      dispatch({
        type: 'order/toCurrentOrder',
        order
      });
    },
    toPayment() {

      wx.navigateTo({
        url: '../charge_schedule/charge_schedule',
      })
    },
    onReachBottom() {
      // 加载下一页
      this.props.dispatch({
        type: 'order/getNext'
      });
    },

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad() {
      this.props.dispatch({
        type: 'order/query'
      });
      console.log(this.props);
    }
  },
  'order.list'
);