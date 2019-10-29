// 充值
const { getStoreToPage } = require('../../utils/pageUtil');
const api = require('../../services/app');

getStoreToPage({
  data: {
    amounts: [],
    value: 5
  },
  valueChange({ detail }) {
    this.setData({ value: detail.value });
  },
  pay() {
    const { props: { dispatch }, data: { value, amounts } } = this;
    const tem = amounts.find(a => a.value === value);
    dispatch({ type: 'app/recharge', amount: tem.name, id: value });
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
    api.rechargeList().then(res => this.setData({
      amounts: res.details.map(d => ({ value: d.id, name: d.rechargeMoney })),
      value: res.details[0].id
    }));
  }
},
  'app.user'
);
