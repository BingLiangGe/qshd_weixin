// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const { models } = require('../index/index');
const api = require('../../services/app');
getStoreToPage({
  data: {
		models
	},

  /**
   * 生命周期函数--监听页面加载
   */
  didUpdate(props) {
    
  },
  onLoad(e) {

	}
},
'order.currentOrder',
'lease.power'
);
