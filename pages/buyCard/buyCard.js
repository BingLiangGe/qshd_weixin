// 购买月卡
const {
  getStoreToPage
} = require('../../utils/pageUtil');
const api = require('../../services/app');
const {
  sdk
} = require('../../libs/platform-sdk/index');
const {
  getPackage,
  buttonClicked
} = require('../../utils/util');
const app = getApp();
getStoreToPage({
    data: {
      currentProvince: null, // 当前选中的省份
      currentCity: null, // 当前选中的城市
      cityItems: [], // 当前选中时的所有城市
      cardItems: null, // 月卡集合
      cardSelector: null, // 选中的月卡信息
      free: 0, // 优惠券优惠价格(暂时未使用优惠券)
      time: 0, // 支付按钮点击时间
      buttonClicked: false,
    },
    countTime() {
      const {
        time
      } = this.data;
      if (time <= 0) return;
      setTimeout(() => {
        this.setData({
          time: time - 1
        });
        this.countTime();
      }, 1000);
    },
    pay() {
      wx.showLoading({
        title: "支付请求中...",
        mask: true
      })
      buttonClicked(this);
      const {
        dispatch,
        refundMoneyObj
      } = this.props;
      if (!refundMoneyObj) {
        wx.hideLoading()
        return
      }
      const {
        id,
        city,
        province,
        promotionList,
        discountType
      } = refundMoneyObj;
      const {
        cardSelector,
        couponKey
      } = this.data;
      const {
        selectId
      } = cardSelector
      const deviceSno = wx.getStorageSync('sno');
      const order = {
        feeStandardId: id,
        num: selectId,
      };
      if (discountType === 1 && promotionList && promotionList.length) {
        order.promotionId = selectId;
        delete order.num;
      }
      api.packageOrder(order)
        .then(orderNo => api.prePay({
          orderNo,
          payType: 1,
          couponKey,
          sno: deviceSno
        }).catch(err => {
          wx.hideLoading()
          wx.showModal({
            title: '新版本续费需知',
            content: '首次续费时，需扫描充电柜二维码进行续费',
            cancelText: '稍后再续',
            confirmText: '立刻扫描',
            success: function (res) {
              if (res.confirm) {
                dispatch({
                  type: 'lease/scan'
                });
              } else if (res.cancel) {
                return;
              }
            }
          });

        }))
        .then(res => {
          wx.hideLoading()
          sdk.wxPay(res).then(() => {
            dispatch({
              type: 'package/refreshPackage',
              city,
              province
            });
          }).catch(wxPayErr => {
            wx.hideLoading()
          })
        }).catch(error => {
          wx.hideLoading()
        })
    },
    onSelectCard(e) {
      const {
        cardItems
      } = this.data;
      const selectId = e.currentTarget.dataset.id;
      const selectFee = e.currentTarget.dataset.fee;
      const selectNum = e.currentTarget.dataset.num;
      const selectItem = cardItems.find(i => i.id === selectId);
      this.changeCardSelector({
        selectId,
        selectItem,
        selectFee,
        selectNum,
      })
    },
    changeCardSelector({
      selectId,
      selectItem,
      selectFee,
      selectNum,
    }) {
      this.setData({
        cardSelector: {
          selectId,
          selectItem,
          selectFee,
          selectNum,
        },
      });
    },
    setOption(props = this.props) {
      const {
        currentCity,
        currentProvince
      } = this.data
      const {
        refundMoneyObj,
        list,
        allCitys
      } = props;
      if (!currentProvince && allCitys instanceof Array && allCitys.length) {
        this.setData({
          currentProvince: allCitys[0].province,
          currentCity: allCitys[0].citys[0],
          cityItems: allCitys[0].citys
        }, () => {
          this.getRefundMoney()
        })
      }
      if (!refundMoneyObj || !currentCity) return;
      const {
        price,
        city,
        province,
        promotionList,
        discountType,
        giveList
      } = refundMoneyObj;
      const cardItems = discountType === 1 && promotionList && promotionList.length ?
        promotionList.map(p => ({
          id: p.id,
          num: p.num,
          fee: p.fee,
          // name: `${p.num}天免费无限次换电`,
          name: `${currentProvince}-${currentCity}可用/不限次数`,
          remark: '优惠套餐'
        })) :
        discountType === 2 && giveList && giveList.length ? giveList.map(g => ({
          id: g.fullNum,
          num: g.fullNum + g.giveNum,
          fee: (g.fullNum * price).toFixed(2),
          // name: `${g.fullNum + g.giveNum}天免费无限次换电`,
          name: `${currentProvince}-${currentCity}可用/不限次数`,
          remark: `含赠送${g.giveNum}天`
        })) : [1, 2, 3, 4, 5, 6].map(i => {
          const id = i * 30;
          return {
            id,
            num: id,
            fee: (id * price).toFixed(2),
            name: `${currentProvince}-${currentCity}可用/不限次数`,
          };
        });
      this.setData({
        cardItems,
        cardSelector: {
          selectId: cardItems[0].id,
          selectFee: cardItems[0].fee,
          selectNum: cardItems[0].num,
          selectItem: cardItems[0],
        },
      });
    },
    didUpdate(props) {
      this.setOption(props);
    },
    getRefundMoney(e) {
      wx.showLoading({
        title: 'loading...',
        mask: true
      })
      const {
        currentCity,
        currentProvince
      } = this.data;
      const {
        dispatch
      } = this.props;
      dispatch({
        type: 'package/refundMoney',
        city: currentCity,
        province: currentProvince,
        callBack: () => {
          wx.hideLoading()
        }
      })
    },
    onChangeProvinceSelector(e) {
      const {
        currentProvince,
        currentCity
      } = this.data
      const text = e.currentTarget.dataset.text
      const cityItems = e.currentTarget.dataset.citys
      this.setData({
        currentProvince: text,
        cityItems,
        currentCity: currentProvince !== text ? cityItems[0] : currentCity,
      }, () => this.getRefundMoney())
    },
    onChangeCitySelector(e) {
      const text = e.currentTarget.dataset.text
      this.setData({
        currentCity: text
      }, () => {
        this.getRefundMoney()
      })
    },
    getMonthCardPayMsg(e) {
      const {
        dispatch
      } = this.props;
      dispatch({
        type: 'package/getAllCitys'
      }); // 获取所有开通过的城市
    },
    onLoad(option) {
      var that = this;
      if (option.city) {
        this.setData({
          city: option.city
        })
      } else {
        const city = wx.getStorageSync('city');
        this.setData({
          city
        });
      }
      this.getMonthCardPayMsg()
      // that.getUserOld();
    }
  },
  'app.user',
  'package.refundMoneyObj',
  'package.allCitys',
  'package.list'
);