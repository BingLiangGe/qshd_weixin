// index.js
const config = require('../../config');
const {
  getStoreToPage
} = require('../../utils/pageUtil');
const {
  isEqual,
  getDistance,
  getDeviceStateIconName,
  buttonClicked
} = require('../../utils/util');
const api = require('../../services/app');
const {
  callWxApi
} = require('../../services/wx');
const navigation = require('./navigation');
const app = getApp();
const selfIcon = '../../assets/icon_self.png';
const markerIcon = '../../assets/home_map_icon_positioning_nor.png';
const offlineMarkerIcon = '../../assets/home_map_icon_positioning_nor_offline.png';
const marker = {
  id: 0,
  iconPath: markerIcon,
  latitude: 22.556062,
  longitude: 113.891619,
  width: 50,
  height: 50,

};
const SELF_ID = -1;
const models = [{
  value: '1',
  name: '48'
}];
// 创建自身标点
function makeSelfMarker(loc) {
  const {
    latitude,
    longitude
  } = loc;
  return {
    ...marker,
    iconPath: selfIcon,
    latitude,
    longitude,
    id: SELF_ID,
    anchor: {
      x: 0.5,
      y: 0.5
    }
  };
}

function getMarker(obj, selectId) {
  const {
    latitude,
    longitude,
    launchAreaId,
    onlineStatus,
    name
  } = obj;
  return {
    ...marker,
    id: launchAreaId,
    latitude,
    longitude,
    width: selectId === launchAreaId ? marker.width * 1.5 : marker.width,
    height: selectId === launchAreaId ? marker.height * 1.5 : marker.height,
    iconPath: onlineStatus === 1 ? markerIcon : offlineMarkerIcon,
  };
}

getStoreToPage({
  data: {
    markers: [],
    location: null,
    showBattery: false,
    models,
    longitude: 113.911980,
    latitude: 22.555160,
    devices: [],
    scale: 16,
    selectDevice: "",
    showDetail: false,
    showPrivacy: false,
    show: true,
    lowPowerShow: false,
    nearReturnName: '未知',
    showMap: true,
    polyline: [], // 导航路径
    showCancelNav: false,
    icon: '',
    buttonClicked: false,
  },
  refreshTime: 20 * 1000,
  didUpdate(nextProps) {
    const {
      power,
      lowPowerShowed,
      order,
      code
    } = nextProps;
    const data = {};



    data.icon = getDeviceStateIconName(code);
    this.setData(data);
    // if (!order && this.props && this.props.order) {
    // 	app.alert('归还成功');
    // }
  },
  // markertap(e) { // 点击标点
  //   buttonClicked(this);
  //   const { devices} = this.data;
  //   const id = e.markerId;

  //   if (id === SELF_ID) return;
  //   const target = devices.find(d => d.launchAreaId === id);

  //   this.setData({
  //     markers: this.getMarkers(devices, id),
     
  //    });

  //   api.getDeviceDetail(target.sno).then(data => {
  //     this.setData({
  //       selectDevice: {
  //         ...target,
  //         ...data
  //       },
  //       latitude: data.latitude,
  //       longitude: data.longitude,
  //     });
  //   });
  // },
  markertap(e) { // 点击标点
    const {
      devices
    } = this.data;
    const id = e.markerId;
    if (id === SELF_ID) return;
    const target = devices.find(d => d.launchAreaId === id);
    this.setData({
      markers: this.getMarkers(devices, id),
      selectDevice: target
    });
  },
  showBattery() {
    this.setData({
      showBattery: !this.data.showBattery
    });
  },
  showDetail() {
    this.setData({
      showDetail: !this.data.showDetail
    });
  },
  select(e) {
    this.props.dispatch({
      type: 'app/setBattery',
      batteryMode: e.target.dataset.value
    });
  },
  selectBattery() {
    this.setData({
      showBattery: false
    });
  },
  scan() { // 扫码逻辑
    wx.showLoading({
      title: "请求中...",
      mask: true
    })
    const {
      user,
      dispatch
    } = this.props;
    console.log(user)
    if (!user || !user.mobile) {
      wx.showToast({
        title: '获取用户信息中',
        icon: 'loading',
        duration: 1000
      });
      return;
    }
    // this.props.dispatch({
    //   type: 'lease/refreshOrder'
    // });
    this.props.dispatch({
      type: 'lease/scanCharge',
      usedCallBack: () => {
        this.toOrder()
      }
    });



  },

  submitPrivacy() {
    wx.setStorageSync(config.keys.privacy, true);
    this.setData({
      showPrivacy: false
    });
    this.getLocation();
  },
  goToPrivacy() {
    this.goTo('../privacy/privacy');
  },
  toOrder() {
    const {
      dispatch,
      order
    } = this.props;
    dispatch({
      type: 'order/toCurrentOrder',
      order
    });
  },
  getLocation() { // 10秒定位
    clearTimeout(this.getLocationTimeId);
    return callWxApi('getLocation', {
      type: 'gcj02'
    }).then(res => {
      const {
        location,
        markers
      } = this.data;
      const data = {};
      if (!location) {
        data.location = res;
        this.getDeviceLocation(res, 10);
      }
      let hasSelf = false;
      let setMarker = false;
      const selfMarker = makeSelfMarker(res);
      data.markers = markers.map(m => {
        if (m.id === selfMarker.id) {
          hasSelf = true;
          if (!isEqual(m, selfMarker)) {
            setMarker = true;
            return selfMarker;
          }
        }
        return m;
      });

      if (!hasSelf) {
        setMarker = true;
        data.markers.unshift(selfMarker);
      }
      if (!setMarker) delete data.markers;
      this.setData(data);
      this.getLocationTimeId = setTimeout(this.getLocation.bind(this), this.refreshTime);
      return res;
    }).catch(err => {
      console.error('获取位置出错', err);
      if (err.errMsg === 'getLocation:fail auth deny') {
        app.alert('小程序需要获取您的位置信息以查看附近的电池柜，请授权位置信息', {
          success: () => {
            callWxApi('openSetting').then(newSetting => {
              if (newSetting.authSetting['scope.userLocation']) {
                this.getLocation();
              }
            }); // 打开设置让用户打开授权
          }
        });
      }
    });
  },
  regionchange() {
    this.regionchangeCount++;
    if (this.regionchangeCount % 2) return;
    const map = wx.createMapContext('map', this);
    map.getScale({
      success: (res) => {

        this.setData({
          // currentScale: res.scale,
        
        })
      }
    })

    map.getCenterLocation({
      success: ({
        latitude,
        longitude
      }) => {
        const {
          location,
          devices,
          selectDevice
        } = this.data;

        if (location && latitude && longitude && location.latitude === latitude && location.longitude === longitude) { // 点击了地图
          this.setData({
            markers: this.getMarkers(devices),
          

          });
          return;
        }

        const newLoc = {
          latitude,
          longitude
        };
        this.setData({
          location: newLoc
        });
        this.getDeviceLocation(newLoc, 10);
      }
    });
  },
  hideLowPower() {
    this.setData({
      lowPowerShow: false
    });
    this.props.dispatch({
      type: 'lease/hideLowPower'
    });
  },

  getDeviceLocation({
    latitude,
    longitude
  }, radius) {
    api.getDevice({
      longitude,
      latitude,
      radius
    }).then(devices => {

      this.setData({
        markers: this.getMarkers(devices),
        devices,
       
        selectDevice: this.data.selectDevice
      });
    });
  }, 
  hideselectDevice(){
this.setData({
  selectDevice:'',
})
  },

  findSelf() {
    return this.data.markers.find(m => m.id === SELF_ID);
  },
  getMarkers(devices = this.data.devices, id) {
    const markers = devices.map(d => getMarker(d, id));
    const self = this.findSelf();
    if (self) markers.unshift(self);

    return markers;
  },
  clickcontrol() {
    wx.getLocation({
      success: (res) => {
        const map = wx.createMapContext('map', this);
        map.moveToLocation();
      },
    })

  },
  getInformation() {
    buttonClicked(this);
    wx.getSetting({
      success: (res) => {
        // console.log(res.authSetting)
        if (res.authSetting["scope.userLocation"] == true) { } else {
          this.getLocationNull();
        }
      }
    })
  },

  getLocationNull() { // 10秒定位
    clearTimeout(this.getLocationTimeId);
    return callWxApi('getLocation', {
      type: 'gcj02'
    }).then(res => {
      // console.log('定位回调')
      // console.log(res)
      const {
        location,
        markers
      } = this.data;
      const data = {};
      if (!location) {

        data.location = res;
        this.getDeviceLocation(res, 5);
      }
      let hasSelf = false;
      let setMarker = false;
      const selfMarker = makeSelfMarker(res);
      data.markers = markers.map(m => {
        if (m.id === selfMarker.id) {
          hasSelf = true;
          if (!isEqual(m, selfMarker)) {
            setMarker = true;
            return selfMarker;
          }
        }
        return m;
      });
      if (!hasSelf) {
        setMarker = true;

        data.markers.unshift(selfMarker);
      }
      // console.log(selfMarker )
      if (!setMarker) {
        delete data.markers
      };
      this.setData(data);
      this.getLocationTimeId = setTimeout(this.getLocation.bind(this), this.refreshTime);
      return res;
    }).catch(err => {

      app.alert('小程序需要获取您的位置信息以查看附近的换电柜，请允许授权位置信息！', {
        success: () => {
          callWxApi('openSetting').then(newSetting => {
            if (newSetting.authSetting['scope.userLocation']) {
              setTimeout(this.getLocation.bind(this), 2000);
              // this.getLocation();

            }
          }); // 打开设置让用户打开授权
        }
      });

    });
  },

  navigation() {
    const {
      selectDevice
    } = this.data;
    const {
      latitude,
      longitude,
      name,
      city
    } = selectDevice;
    this.hideOther();
    callWxApi('showModal', {
      content: '为了使导航更加精准，如果您未打开手机GPS功能，请先打开手机GPS功能。',
      showCancel: true,
    });
    this.refreshTime = 3000;
    this.getLocation().then(res =>
      wx.openLocation({
        latitude: latitude,
        longitude: longitude,
        name: name,
        address: city,
      })
    )
    // .then(res => navigation.getRidingRoute(res.longitude, res.latitude, longitude, latitude))
    // .then(({
    //   points,
    //   data
    // }) => {

    //   this.setData({
    //     // polyline: [{
    //     //    points,
    //     //    color: '#0091ff',
    //     //    width: 4
    //     // }]
    //     showCancelNav: true,
    //     show: true,
    //     // selectDevice: {},
    //     markers: this.getMarkers(devices),
    //     polyline: [],
    //   });
    // });

  },
  hideOther() { // 隐藏按钮与其他柜子，展示取消导航按钮
    const {
      selectDevice,
      markers
    } = this.data;
    const newMarkers = markers.filter(m => m.id === selectDevice.launchAreaId || m.id === SELF_ID);
    this.setData({
      markers: newMarkers,
      show: true,
      showCancelNav: true,
    });
  },
  cancelNav() {
    const {
      devices
    } = this.data;
    this.refreshTime = 2000;
    this.setData({
      polyline: [],
      markers: this.getMarkers(devices),
   
      show: true,
      showCancelNav: false
    });
  },

  onReady() {

  },
  onLoad() {
    this.regionchangeCount = 0;
    this.getLocation();


  },
  onShow() {
    console.log('进来了onShow')
    this.props.dispatch({
      type: 'lease/refreshOrder'
    });
    if (app.scanInit) {
      app.scanInit = false;
    }
  },
  onHide() { },
  onUnload() {
    clearTimeout(this.getLocationTimeId);
  },
  onShareAppMessage(res) {
    const {
      user
    } = this.props;
    return {
      title: '骑士充电',
      path: `/pages/index/index?id=${user.id}`
    };
  }
},
  'app.user',
  'app.batteryMode',
  'lease.order',
  'lease.power',
  'lease.message',
  'lease.code'
);

module.exports.models = models;