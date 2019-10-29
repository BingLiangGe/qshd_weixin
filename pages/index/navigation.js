/**
 * 导航逻辑
 */
const Amap = require('../../libs/amap-wx');
const config = require('../../config');

const amap = new Amap.AMapWX({ key: config.amapKey });

function getRidingRoute(log1, lat1, log2, lat2) {
	return new Promise((res, ret) => {
		amap.getRidingRoute({
			origin: `${log1},${lat1}`,
			destination: `${log2},${lat2}`,
			success(data) {
				const points = [];
				if (data.paths && data.paths[0] && data.paths[0].steps) {
					const steps = data.paths[0].steps;
					for (let i = 0; i < steps.length; i++) {
						const poLen = steps[i].polyline.split(';');
						for (let j = 0; j < poLen.length; j++) {
							points.push({
								longitude: parseFloat(poLen[j].split(',')[0]),
								latitude: parseFloat(poLen[j].split(',')[1])
							});
						}
					}
				}
				res({ points, data });
			},
			fail: ret
		});
	});
}

module.exports = { getRidingRoute };

