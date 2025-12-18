// 类目配置文件
// 统一管理所有产品类目信息
// ⚠️ 此文件由 scripts/sync-sheets.js 自动生成，请勿手动修改

export const CATEGORIES = {
  "jump-starter": {
    "id": "jump-starter",
    "name": "Jump Starter",
    "displayName": "Jump Starters",
    "parentCategory": "Automotive",
    "description": "",
    "icon": "🔋",
    "route": "/jump-starter",
    "topProductImage": "https://m.media-amazon.com/images/I/71OT6wxukVL._AC_SL1500_.jpg"
  },
  "tire-inflator": {
    "id": "tire-inflator",
    "name": "Tire Inflator",
    "displayName": "Tire Inflators",
    "parentCategory": "Automotive",
    "description": "",
    "icon": "🚗",
    "route": "/tire-inflator",
    "topProductImage": "https://m.media-amazon.com/images/I/71+j-5VbB+L._AC_SL1500_.jpg"
  },
  "dash-cam": {
    "id": "dash-cam",
    "name": "Dash Cam",
    "displayName": "Dash Cams",
    "parentCategory": "Automotive",
    "description": "",
    "icon": "📹",
    "route": "/dash-cam",
    "topProductImage": "https://m.media-amazon.com/images/I/716yL7ENIjL._AC_SL1500_.jpg"
  },
  "car-vacuum": {
    "id": "car-vacuum",
    "name": "Car Vacuum",
    "displayName": "Car Vacuums",
    "parentCategory": "Electronics",
    "description": "",
    "icon": "🧹",
    "route": "/car-vacuum",
    "topProductImage": "https://m.media-amazon.com/images/I/71RtsMmOqsL._AC_SL1500_.jpg"
  },
  "robot-vacuum": {
    "id": "robot-vacuum",
    "name": "Robot Vacuum",
    "displayName": "Robot Vacuums",
    "parentCategory": "Home & Kitchen",
    "description": "",
    "icon": "📦",
    "route": "/robot-vacuum",
    "topProductImage": "https://m.media-amazon.com/images/I/61w1FiJuA1L._AC_SL1500_.jpg"
  },
  "air-purifiers": {
    "id": "air-purifiers",
    "name": "Air Purifier",
    "displayName": "Air Purifiers",
    "parentCategory": "Home & Kitchen",
    "description": "",
    "icon": "📦",
    "route": "/air-purifiers",
    "topProductImage": "https://m.media-amazon.com/images/I/71zfD5vuHwL._AC_SL1500_.jpg"
  },
  "golf-huning-laser-rangefinder": {
    "id": "golf-huning-laser-rangefinder",
    "name": "Golf Huning Laser Rangefinder",
    "displayName": "Golf Huning Laser Rangefinders",
    "parentCategory": "Sports & Outdoors",
    "description": "",
    "icon": "📦",
    "route": "/golf-huning-laser-rangefinder",
    "topProductImage": "https://m.media-amazon.com/images/I/81L1P-4UI0L._AC_SL1500_.jpg"
  }
};

// 获取类目信息
export function getCategoryInfo(categoryId) {
  return CATEGORIES[categoryId] || null;
}

// 获取所有类目
export function getAllCategories() {
  return Object.values(CATEGORIES);
}

// 根据父类目获取子类目列表
export function getCategoriesByParent(parentCategory) {
  return Object.values(CATEGORIES).filter(
    cat => cat.parentCategory === parentCategory
  );
}

// 获取所有父类目
export function getParentCategories() {
  const parents = [...new Set(Object.values(CATEGORIES).map(cat => cat.parentCategory))];
  return parents;
}
