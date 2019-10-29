// 意见反馈
const { getStoreToPage } = require('../../utils/pageUtil');
const { getData } = require('../../utils/util');
const api = require('../../services/app');
const app = getApp();

getStoreToPage({
  data: {
		mobile: '',
		success: false
	},
	content: '',
	input({ detail }) {
		this.content = detail.value;
	},
	mobileInput({ detail }) {
		this.setData({ mobile: detail.value });
	},
	submit() {
		const { content, data: { mobile } } = this;
		if (!content) {
			app.alert('请输入内容');
			return;
		}
		api.feedback({
			content,
			phone: mobile,
			origin: 1,
			openid: getData('openid')
		}, true).then(() => {
			this.content = '';
			this.setData({ success: true });
		}).catch(err => {
			console.error(err);
			app.alert('提交失败');
		});
	},
	hide() {
		this.setData({ success: false });
		this.back();
	},

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
		const { user } = this.props;
		if (user && user.mobile) {
			this.setData({ mobile: user.mobile });
		}
	}
},
'app.user',
);
