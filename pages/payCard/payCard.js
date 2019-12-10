// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const { getPackage, getBalance, getDeviceStateIconName } = require('../../utils/util');
const config = require('../../config');


getStoreToPage({

  /**
   * 页面的初始数据
   */
  data: {
    paytype:2,
    selsectId:"111",
    selctCity:'广州市',
    list: [{ campusId: 111,  name: '广州市' }, 
    { campusId: 222,name: '深圳市'},
    { campusId: 333, name: '佛山市'},
    { campusId: 444, name: '东莞市' },],
  },
  checkCurrent(e){
      console.log(e.currentTarget.dataset.id);
    const id = e.currentTarget.dataset.id;
    if(id==222){
      this.setData({
        selctCity: '深圳市',
      })
    } else if (id == 111){
      this.setData({
        selctCity: '广州市',
      })
      
    } else if (id == 333) {
      this.setData({
        selctCity: '佛山市',
      })
    }else {
      this.setData({
        selctCity: '东莞市',
      })
    }
    this.setData({
      selsectId:id
    })

  },
  pay() {
    const { paytype } = this.data;
    this.props.dispatch({ type: 'lease/payCard', paytype: paytype * 1, });
  },
  goToBuyCard() {
    this.goTo('../buyCard/buyCard');
  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
    console.log(this.props)
  }
},
  'app.user'
);
