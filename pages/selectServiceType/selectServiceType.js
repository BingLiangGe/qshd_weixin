// 充值
const { getStoreToPage } = require('../../utils/pageUtil');
const api = require('../../services/app');
const app = getApp();
getStoreToPage({
  data: {

  },
  navgateBycard(){
    wx.navigateTo({
      url: '../buyCard/buyCard',
    })

  },
  navgateTank(){
    
    const sno = this.props.detailSno;
    let inSequence=true;
    console.log(sno) 


    wx.navigateTo({
      url: '../chargingTank/chargingTank?detail=' + sno + "&inSequence" + inSequence,
    })
  },
 


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(option) {
   console.log(this.props)
  }
},
  'lease.isHaveCard',
  'lease.detailSno',
  'app.user'
);
