// 选择型号，支付页面
const {
  getStoreToPage
} = require('../../utils/pageUtil');
const api = require('../../services/app');
const {
  sdk
} = require('../../libs/platform-sdk/index');
const {
  getPackage
} = require('../../utils/util');
const app = getApp();

getStoreToPage({
  data: {
    priceAndNumDtoListIndex: 0,
    showModal: false,
    inSequence:false,
    num: '', //
    showNum: '',
    deviceName: '',
    feeStorage: '', //储物
    feeCharge: '', //充电
    price: 0,
    totalPrice: '',
    hidden: true,
    name: '', //充电时长
    deviceId: '', //
    sno: '', //柜子的SNO 码
    idx: null, // 柜门每一列的编号
    cabinetId: null, // 柜门第几列
    mode: 0, ////0-储物 1-充满 2-时长，当传2时productServiceDetailId必传
    index: 0, //当前选择的值
    routers: '',
    productServiceDetailId: '', //收费模式详情id
    priceAndNumDtoList:'',
    serviceId: 88 //收费模式
  },
  radioChange: function (e) {

    var inputValue = e.detail.value || num;
    this.setData({
      price: e.detail.value,
    })
  },
  chargingdoor: function (e) {
    const value = e.detail.value
    if (value) {
      const idx = Number(value.split("-")[0])
      const cabinetId = Number(value.split("-")[1])
      const canUse = Number(value.split("-")[2])
      !canUse && this.setData({
        idx,
        cabinetId
      })
    }
  },
  didUpdate({
    batteryMode,
    message,
    refundMoneyObj
  }) { // 更新props时会调用
    console.log('123')
    console.log(message)


  },
  bindPickerChange: function (e) {

    const {  priceAndNumDtoList} = this.data;
    console.log(priceAndNumDtoList)
    let val = e.detail.value || 0;
    let ss = priceAndNumDtoList[val].id;
    let sss = priceAndNumDtoList[val].num;
    console.log("val====" + val + "===sss====" + sss + "==ss==" + ss);
    this.setData({
      priceAndNumDtoListIndex: e.detail.value,
      productServiceDetailId: ss,
      num: sss
    })
  },
  //提交
  valueChange() {
    wx.showLoading({
      title: "请求中...",
      mask: true
    })
    const {
      dispatch,
      user
    } = this.props;
  
    const openId = user.wxOpenId;
    const { sno, idx, cabinetId, } = this.data;
    const productServiceDetailId = this.data.productServiceDetailId?this.data.productServiceDetailId:"122";
    let {  index} = this.data;
    const isHaveCard = this.props.isHaveCard;
    console.log(isHaveCard)
    let num = this.data.num;
    let priceAndNumDtoList = this.data
    const serviceModeId = isHaveCard?'':this.data.serviceId;
    const btype = 0;

    if (!idx || !cabinetId) {
      wx.showModal({
        title: '请选择舱门',
        showCancel: false,
      })
      wx.hideLoading()
      return;
    }

    api.orderCharge({
      openId,
      sno,
      num,
      serviceModeId,
      productServiceDetailId,
      doorId: idx,
      cabinetId,
      // serviceModeId,
      btype,
    }).then(res => {
      // api.getCtrlstatChargeOrder(sno).then(res =>


      console.log(res)

      //   )
      this.props.dispatch({
        type: 'lease/showOrderLoading',
        order: res.orderNo
      })
      wx.hideLoading()
      app.alert('舱门已开启，充电请关闭舱门', {
        success: () => {
         wx.reLaunch({
           url: '../index/index',
         })
        }
      })
    }).catch(err => { wx.hideLoading() });

  },

  pay() {
    const {
      productServiceDetailId
    } = this.data;
    this.props.dispatch({
      type: 'lease/orderCharge',
      productServiceDetailId: productServiceDetailId
    });
  },


  onReady() {
    // setInterval(function() {
    //   console.log("隔8000刷新一次")
    //   }, 8000)
    const {
      sno
    } = this.data;
    wx.showLoading({
      title: '加载中....',
    })
    api.doorsDetail(sno).then(res => {
      if (res.fullWarehouse == 0) {
        app.alert('充电柜已满')

      }
      this.setData({
        routers: res.doorsDetailDtos,
        deviceName: res.deviceName
      }),
        wx.hideLoading()


    });

    api.getFee(sno).then(ss =>{
      let serviceMode = ss.serviceMode;
      let priceAndNumDtoList = serviceMode[0].priceAndNumDtoList
    
      console.log(priceAndNumDtoList)
      for (let key in priceAndNumDtoList) {
        console.log(key + '---' + priceAndNumDtoList[key].modeName)
      }

      this.setData({
        feeStorage: ss.feeStorage,
        feeCharge: ss.feeCharge,
        totalPrice: ss.feeCharge,
        priceAndNumDtoList: priceAndNumDtoList,
        num: priceAndNumDtoList[0].num
       
      })
    } );

  },
  onLoad(options) {
    //得到SNO码
    console.log(this.props)
    let that = this;
    let priceAndNumDtoListNew = {};
    const sno = options.detail;
    const inSequence = options.inSequence;
    console.log(options)
    console.log(inSequence)

    // wx.getStorage({
    //   key: 'serviceMode',
    //   success: function (res) {
    //     let priceAndNumDtoList = res.data[0].priceAndNumDtoList;
    //     let {
    //       serviceId
    //     } = res.data[0];
    //     let {
    //       num
    //     } = priceAndNumDtoList[0];
    //     priceAndNumDtoList.forEach((item, index) => {
    //       priceAndNumDtoListNew[index] = item;
    //       if (priceAndNumDtoList[index]['num'] == 0) {
    //         priceAndNumDtoListNew[index]['showNum'] = '储物';
    //       } else if (priceAndNumDtoList[index]['num'] > 720) {
    //         priceAndNumDtoListNew[index]['showNum'] = '充满';
    //         that.setData({
    //           productServiceDetailId: priceAndNumDtoList[index]['id'],
    //           num: priceAndNumDtoList[index]['num']
    //         })


    //       } else {
    //         priceAndNumDtoListNew[index]['showNum'] = priceAndNumDtoList[index]['num'] / 60 + "小时";
    //       }
    //     });
    //     console.log(priceAndNumDtoListNew);
    //     that.setData({
    //       priceAndNumDtoList: priceAndNumDtoListNew,
    //     })

    //     that.setData({
    //       priceAndNumDtoList,
    //       serviceId
    //     });
    //   },
    // })
    that.setData({
      sno,
      inSequence
    });

    // app.alert('充电柜关闭舱门才能充电，严禁拉线充电.')
  },


},
  'app.user',
  'app.batteryMode',
  'app.refundMoney',
  'lease.paySuccess',
  'lease.isHaveCard',
  'lease.deviceDetail',
  'app.wallets',
  'lease.message',
  'lease.code'
);