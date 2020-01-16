// app.js
const config = require('./config');
const { getData } = require('./utils/util');
const { runModel, store } = require('./models/index');
const appModel = require('./models/app');
const lease = require('./models/lease');
const order = require('./models/order');
const packageModel = require('./models/package');

runModel(appModel);
runModel(lease);
runModel(order);
runModel(packageModel);

App({
	show: 0,
	onLaunch(option) {
	},
	onShow(option) {
    // 获取小程序更新机制兼容
    if (wx.canIUse('getUpdateManager')) {
      const updateManager = wx.getUpdateManager()
      updateManager.onCheckForUpdate(function (res) {
     // 请求完新版本信息的回调
        if (res.hasUpdate) {
          updateManager.onUpdateReady(function () {
            wx.showModal({
              title: '更新提示',
              content: '新版本已经准备好，是否重启应用？',
              success: function (res) {
                if (res.confirm) {      // 新的版本已经下载好，调用 applyUpdate 应用新版本并重启
           updateManager.applyUpdate()
            }
              }
            })
          })
          updateManager.onUpdateFailed(function () {    // 新的版本下载失败
            wx.showModal({
              title: '已经有新版本了哟~',
              content: '新版本已经上线啦~，请您删除当前小程序，重新搜索打开哟~',
            })
          })
        }
      })
    } else {
      // 如果希望用户在最新版本的客户端上体验您的小程序，可以这样子提示
      wx.showModal({
        title: '提示',
        content: '当前微信版本过低，无法使用该功能，请升级到最新微信版本后重试。'
      })
    }
		this.show++;
		const { query } = option;
		const dispatch = getData('dispatch');
		if (dispatch)dispatch({ type: 'lease/refreshOrder', init: true });
		if (query.q) {
			if (this.scancodeTime === query.scancode_time) return;
			this.scancodeTime = query.scancode_time;
			const url = decodeURIComponent(query.q);
			console.log('扫码进入', url, query);
			this.scanInit = true;
			dispatch({ type: 'lease/scancharge', url });
		}

	},
	data: {
    times:60

	},
	alert(text, opt) {
		wx.showModal({
			title: config.name,
			content: text,
			cancelColor: '#2770e1',
			confirmColor: '#2770e1',
			showCancel: false,
			...opt
		});
	},
});
