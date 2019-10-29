// 选择型号，支付页面
const { extendsPage } = require('../../utils/pageUtil');
const config = require('../../config');

Page(extendsPage({
  data: {
    version: config.version,
    name: config.name
  }
}));
