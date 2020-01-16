// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const { models } = require('../index/index');
const api = require('../../services/app');
const app = getApp();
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
    //cardType  次1  2 月卡
    
    console.log(e.currentTarget.dataset.orderno);
    console.log(e.currentTarget.dataset.cardtype);
    const { orderno} = e.currentTarget.dataset;
  

    const cardtype = this.props.order.cardType;
    console.log(cardtype)
  
    this.setData({ time: 60 });
    this.countTime();
    // wx.showLoading({
    //   title: '正在打开舱门',
    //   mask: true
    // });


    if (cardtype==1){
      wx.reLaunch({
        url: '../charge_schedule/charge_schedule',
      })

    }else{
      this.props.dispatch({
        type: 'lease/orderToOpenDoor',
        callBack: () => {
          console.log("进来结束了")
          app.alert("请取出电池, 然后关闭舱门", {
            success: () => {
              wx.navigateBack({
                detail: 1
              })
            }
          })
        }
      });
    }



  },
  didUpdate(props) {
    const { currentOrder, power, user,order } = props;
    console.log(order)

  },

onShow(e){
  const { statusCode, orderNo } = this.props.currentOrder;
  console.log(orderNo)
  if (statusCode == 4) {
    this.props.dispatch({
      type: 'lease/refreshOrder'
    });
    // api.getCtrlstatChargeOrder(orderNo).then(res => {
    //   console.log(res)

    // }

    // );
  }
},
  onLoad(e) {


  }
},
  'app.user',
  'lease.order',
  'order.currentOrder',
  'lease.power'
);
