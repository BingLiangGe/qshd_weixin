// 验证手机号退押金
const { connectPage } = require('../../utils/pageUtil');
const { getStore } = require('../../utils/getStore');
const { getPackage, equalCity } = require('../../utils/util');
const api = require('../../services/app');
const app = getApp();

connectPage({
  data: {
    codeDisabled: true,
    mobileDisabled: true,
    passwordDisabled:true,
    verifyCode: '',
    mobile: '',
    password:'',
    time: 0
  },
  getCode() {
    const { mobile, mobileDisabled, time, } = this.data;
    if (time) return;
    if (mobileDisabled) {
      app.alert('请输入正确的手机号');
      return;
    }

    api.getCode(mobile).then(() => {
      this.setData({ time: 60 });
      this.countTime();
    });
  },
  submit() {
    const { codeDisabled, mobileDisabled, passwordDisabled, mobile, password, verifyCode} = this.data;
    console.log(verifyCode)
    console.log(passwordDisabled)
    console.log(mobileDisabled)
    console.log(codeDisabled)
    if (mobileDisabled && passwordDisabled && codeDisabled){
      app.alert('通过');
      return;
    }
   
    api.depositRefund({
      codeDisabled,
      mobile,
      passwordDisabled,
    }).then(res => {
      this.props.dispatch({ type: 'package/removePackage', package: depositWallet });
    });
  },

  verifyInput({ detail }) {
    const data = { verifyCode: detail.value };
    if (detail.value.length === 4) data.codeDisabled = false;
    this.setData(data);
  },
  mobileInput({ detail }) {
    const data = { mobile: detail.value };
    if (/^1[34578]\d{9}$/.test(detail.value)) data.mobileDisabled = false;
    this.setData(data);
  },
  PasswordInput({ detail }) {
    const data = { password: detail.value };
    if (/^[0-9a-zA-Z]{0,25}$/g.test(detail.value)) 
      data.passwordDisabled = false;
    
    this.setData(data);
  },

  countTime() {
    const { time } = this.data;
    if (time <= 0) return;
    setTimeout(() => {
      this.setData({ time: time - 1 });
      this.countTime();
    }, 1000);
  },
  hideAlert() {
    wx.navigateBack();
  },
  goToOrder() {
    const { dispatch } = this.props;
    const { order } = this.data;
    dispatch({ type: 'order/toCurrentOrder', order });
  },
  getOrderAndDeposit(props) {
    const { order, list = [] } = props;
    if (!this.city) return {};
    return {
      depositWallet: getPackage(list, this.city, this.province),
      order: order === this.city && order && equalCity(order.city, this.city) ? order : null // 当前套餐的订单
    };
  },
  didUpdate(props) {
    this.setData(this.getOrderAndDeposit(props));
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(opt) {

  }
},
  getStore('app.user', 'package.list', 'lease.order')
);
