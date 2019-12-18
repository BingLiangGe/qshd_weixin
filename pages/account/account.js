// 选择型号，支付页面
const {
  getStoreToPage
} = require('../../utils/pageUtil');
const {
  newIsEqual
} = require("../../utils/util.js")

getStoreToPage({
    data: {
      showTel: false,
      isCard: true,
      city: '',
      firstUsedCardMsg: null, // 默认取用户接口返回的第一张月卡数据
    },
    onMyMonthCardHandle() {
      console.log(this.props)
      const isblocked = e.currentTarget.dataset.isblocked;
      const province = e.currentTarget.dataset.province;
      const flag = e.currentTarget.dataset.flag;
      const validtime = e.currentTarget.dataset.validtime;
      const city = e.currentTarget.dataset.city;

      this.goTo(`../cardRecord/cardRecord?isblocked=${isblocked}&flag=${flag}&validtime=${validtime}&city=${city}&province=${province}`)
    },
    callTel() {
      this.setData({
        showTel: !this.data.showTel
      });
    },
    call() {
      wx.makePhoneCall({
        phoneNumber: '4008321832'
      });
      this.callTel()
    },
    didUpdate({
      list
    }) {
      let firstUsedCardMsg = list instanceof Array && !!list[0] && list[0].userTimePackageOrderList && list[0].userTimePackageOrderList[0]
      console.log(firstUsedCardMsg)
      if (list instanceof Array && list.length) {
        list.forEach(RItem => {
          const RItemList = RItem.userTimePackageOrderList
          if (RItemList instanceof Array && RItemList.length) {
            RItemList.forEach(IItem => {
              const activeStatus = IItem.activeStatus
              if (activeStatus === 1) {
                firstUsedCardMsg = IItem
              }
            })
          }
        })
      }
      console.log(firstUsedCardMsg)
      this.setData({
        city: list.map(p => p.city).join('，'),
        firstUsedCardMsg
      });
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad() {
      const {
        user
      } = this.props;
      this.setData({
        mobile: user && user.mobile ? user.mobile.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '******'
      });
    },
    onShow() {}
  },
  'app.user',
  'app.wallets',
  'package.list'
);