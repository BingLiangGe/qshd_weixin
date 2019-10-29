const { getStoreToPage } = require('../../utils/pageUtil');
const api = require('../../services/app');
const { sdk } = require('../../libs/platform-sdk/index');
const { getPackage } = require('../../utils/util');
const app = getApp();
getStoreToPage({
  data: {
    mobile:'',
  },
  didUpdate() {
   
  },

  onShow() {




  },
  onReady() {



  },
  onLoad(option) {
    const { user } = this.props;
    this.setData({ mobile: user && user.mobile ? user.mobile.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '******' });

  },
  onUnload() {

  }
},
  'app.user',
  'lease.order',
  'package.refundMoneyObj',
  'package.list',

);