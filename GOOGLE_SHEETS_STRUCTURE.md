# Google Sheets 数据结构说明

## 📊 Sheet 结构

每个产品类目对应一个 Sheet，Sheet 名称就是类目 ID（如 `jump-starter`, `car-vacuum`）

### 列结构

| 列 | 字段名 | 说明 | 示例 |
|---|---|---|---|
| A | ID | 产品排名 | 1, 2, 3... |
| B | Brand | 品牌名称 | WOLFBOX, NOCO |
| C | Title | 产品标题 | 4000A Jump Starter |
| D | Amazon Link | 完整的 Amazon 链接 | https://www.amazon.com/dp/B0CRRKRJ2S |
| E | Image | 产品图片 URL | https://m.media-amazon.com/... |
| F | Rating | 评分 | 4.8 |
| G | Reviews | 评论数 | 2865 |
| H | Price | 价格（仅数字） | 107.99 |
| I | Expert Score | 专家评分 | 9.8 |
| J | Features | 产品特点（用分号分隔） | Feature 1;Feature 2;Feature 3 |
| K | Pros | 优点（用分号分隔） | Pro 1;Pro 2 |
| L | Cons | 缺点（用分号分隔） | Con 1;Con 2 |
| M-S | 对比规格 | 动态对比字段（前5个产品） | Peak Amps, Battery Capacity... |
| Z | ParentCategory | **父类目** | Electronics, Automotive |

### ⚠️ 重要说明

1. **第 1 行**：表头行
   - A1-L1: 基础字段表头
   - M1 往后: 对比规格的表头（如 "Peak Amps", "Battery Capacity"）
   - **Z1: 必须填 "ParentCategory"**

2. **第 2 行开始**：产品数据
   - A2-L2: 第一个产品的基础信息
   - M2 往后: 第一个产品的对比规格值
   - **Z2: 填写该榜单的父类目**（如 "Electronics"）

3. **Z3 及以后**：可以留空，系统会读取 Z2 的值作为整个 Sheet 的父类目

## 🎯 父类目选项

目前支持的父类目（必须使用这些值）：

| 父类目 | 英文值 | 包含的产品类型 |
|---|---|---|
| 汽车配件 | `Automotive` | Jump Starters, Tire Inflators, Dash Cams |
| 电子产品 | `Electronics` | Air Dusters, Car Vacuums, 蓝牙音箱等 |
| 家居厨房 | `Home & Kitchen` | 厨房用具、家居用品 |
| 运动户外 | `Sports & Outdoors` | 运动装备、户外用品 |
| 健康美容 | `Health & Beauty` | 美容仪器、健康产品 |
| 工具家装 | `Tools & Home` | 电动工具、家装用品 |

## 📝 示例：car-vacuum Sheet

```
行1: ID | Brand | Title | Amazon Link | Image | Rating | ... | ParentCategory
行2: 1  | 品牌A  | 标题A  | https://...  | https://... | 4.5 | ... | Electronics
行3: 2  | 品牌B  | 标题B  | https://...  | https://... | 4.3 | ... |
行4: 3  | 品牌C  | 标题C  | https://...  | https://... | 4.8 | ... |
```

**注意**：只需要在 Z2 填写父类目，Z3、Z4... 可以留空

## 🔄 同步流程

运行 `npm run sync` 后，脚本会：

1. 读取每个 Sheet 的 Z2 单元格获取父类目
2. 自动更新 `frontend/src/config/categories.js`
3. 自动更新 `frontend/src/views/CategoryPage.vue`
4. 更新产品数据 JSON 文件

## ✅ 添加新榜单的步骤

1. 在 Google Sheets 创建新 Sheet（如 `bluetooth-speakers`）
2. 复制表头行（第1行）到新 Sheet
3. 确保 Z1 = "ParentCategory"
4. 在 Z2 填写父类目（如 "Electronics"）
5. 填写产品数据（A2 开始）
6. 更新 `scripts/sync-sheets.js` 的 CATEGORIES 数组
7. 添加路由到 `frontend/src/router/index.js`
8. 运行 `npm run sync`

完成！系统会自动处理分类关系。
