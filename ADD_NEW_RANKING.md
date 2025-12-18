# 📝 添加新榜单类目指南

本文档说明如何在项目中添加一个新的产品榜单类目。

---

## 🎯 概述

添加新榜单需要完成以下步骤：

1. ✅ 在 Google Sheets 创建新工作表
2. ✅ 修改同步脚本配置
3. ✅ 添加前端路由
4. ✅ 运行同步并测试

**预计时间：** 10-15 分钟

---

## 📋 详细步骤

### 步骤 1：在 Google Sheets 创建新工作表

1. **打开 Google Sheets**
   ```
   https://docs.google.com/spreadsheets/d/1BXwuRvEldz0ceifKjLOdo5zPTvqelVd0_FwjlXRV9HQ/edit
   ```

2. **创建新工作表**
   - 点击左下角的 ➕ 按钮
   - 命名工作表（例如：`car-vacuum`）

   **命名规则：**
   - ✅ 使用小写字母
   - ✅ 单词之间用连字符 `-` 分隔
   - ✅ 简洁明了
   - ❌ 不要使用空格或特殊字符

   **示例：**
   - ✅ `car-vacuum`
   - ✅ `phone-mount`
   - ✅ `car-charger`
   - ❌ `Car Vacuum`
   - ❌ `car_vacuum`

3. **设置表头（第一行）**

   **必须按顺序使用以下表头：**
   ```
   ID | Brand | Title | ASIN | Image | Rating | Reviews | Price | Score | Features | Pros | Cons
   ```

   **表头说明：**

   | 列 | 字段 | 说明 | 示例 |
   |---|------|------|------|
   | A | ID | 排名序号 | 1, 2, 3... |
   | B | Brand | 品牌名称 | WOLFBOX, Anker |
   | C | Title | 产品标题 | 4000A Jump Starter |
   | D | ASIN | Amazon 产品 ID | B0CRRKRJ2S |
   | E | Image | 产品图片 URL | https://m.media-amazon.com/... |
   | F | Rating | 评分 (1-5) | 4.8 |
   | G | Reviews | 评论数量 | 2865 |
   | H | Price | 价格（数字，不带 $） | 159.99 |
   | I | Score | 专家评分 | 9.8 |
   | J | Features | 功能特点（分号分隔） | 见下方示例 |
   | K | Pros | 优点（分号分隔） | 见下方示例 |
   | L | Cons | 缺点（分号分隔） | 见下方示例 |

4. **填充产品数据（从第 2 行开始）**

   **Features 示例：**
   ```
   4000A peak current;160PSI air compressor;65W USB-C fast charging;IP64 waterproof
   ```

   **Pros 示例：**
   ```
   Powerful starting capability;Built-in air compressor;Fast charging support
   ```

   **Cons 示例：**
   ```
   Higher price point;Heavier than competitors
   ```

   ⚠️ **注意：** 使用分号 `;` 分隔多个项目，不要使用逗号！

---

### 步骤 2：修改同步脚本配置

编辑 `scripts/sync-sheets.js` 文件：

#### 2.1 添加到 CATEGORIES 数组

**位置：** 第 11 行

**修改前：**
```javascript
const CATEGORIES = ['jump-starter', 'tire-inflator', 'dash-cam', 'air-duster'];
```

**修改后：**
```javascript
const CATEGORIES = ['jump-starter', 'tire-inflator', 'dash-cam', 'air-duster', 'car-vacuum'];
```

💡 **提示：** 在数组末尾添加新类目，注意用逗号分隔。

---

#### 2.2 添加显示名称

**位置：** 第 212-217 行（`formatCategoryName` 函数）

**修改前：**
```javascript
function formatCategoryName(category) {
  const names = {
    'jump-starter': 'Jump Starters',
    'tire-inflator': 'Tire Inflators',
    'dash-cam': 'Dash Cams',
    'air-duster': 'Air Dusters',
  };
  return names[category] || category;
}
```

**修改后：**
```javascript
function formatCategoryName(category) {
  const names = {
    'jump-starter': 'Jump Starters',
    'tire-inflator': 'Tire Inflators',
    'dash-cam': 'Dash Cams',
    'air-duster': 'Air Dusters',
    'car-vacuum': 'Car Vacuums',  // 👈 新增这一行
  };
  return names[category] || category;
}
```

💡 **提示：**
- 键名（key）：与 Google Sheets 工作表名称完全一致
- 值（value）：用户看到的显示名称，建议使用复数形式

---

### 步骤 3：添加前端路由

编辑 `frontend/src/router/index.js` 文件：

**位置：** 在现有榜单路由之后（约第 48 行）

**添加新路由：**
```javascript
  {
    path: '/air-duster',
    name: 'AirDuster',
    component: ProductRanking,
    props: { category: 'air-duster' }
  },
  {
    path: '/car-vacuum',        // 👈 URL 路径
    name: 'CarVacuum',          // 👈 路由名称（驼峰命名）
    component: ProductRanking,  // 👈 使用相同的组件
    props: { category: 'car-vacuum' }  // 👈 传递类目参数
  },
  {
    path: '/terms',
```

**路由配置说明：**

| 字段 | 格式 | 示例 | 说明 |
|------|------|------|------|
| path | `/kebab-case` | `/car-vacuum` | URL 路径，与类目名称一致 |
| name | `PascalCase` | `CarVacuum` | 路由名称，驼峰命名 |
| component | - | `ProductRanking` | 固定使用此组件 |
| props.category | `kebab-case` | `car-vacuum` | 类目标识，与工作表名一致 |

---

### 步骤 4：运行同步并测试

#### 4.1 运行同步脚本

```bash
cd /Users/kaka/VC项目/BestProductviews
npm run sync
```

**预期输出：**
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🧪 Testing Build Plugin Sync (Local)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔗 Connected to Google Sheets
📋 Sheet ID: 1BXwuRvEldz0ceifKj...

📥 Syncing car-vacuum...
   📋 Preserved: buyingGuide (0 sections), FAQs (0 items), comparisonTable (0 products)
   ✅ 10 products synced → car-vacuum.json

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ Sync Complete: 40 products across 5 categories
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

#### 4.2 验证生成的 JSON 文件

```bash
ls -lh frontend/public/data/car-vacuum.json
cat frontend/public/data/car-vacuum.json | head -30
```

**检查文件是否包含：**
- ✅ pageTitle
- ✅ heading
- ✅ products 数组
- ✅ buyingGuide
- ✅ faqs
- ✅ comparisonTable

#### 4.3 启动开发服务器测试

```bash
npm run dev
```

**访问新榜单：**
```
http://localhost:5173/car-vacuum
```

**检查要点：**
- ✅ 页面正常加载，无错误
- ✅ 产品列表显示正确
- ✅ 产品卡片信息完整（图片、标题、价格、评分等）
- ✅ Amazon 链接可以点击
- ✅ 页面标题正确显示

---

## 🎨 可选：自定义对比表格

新榜单的对比表格默认使用通用字段。如果需要自定义，可以手动编辑 JSON 文件：

### 编辑对比表格

**文件位置：** `frontend/public/data/car-vacuum.json`

**找到 comparisonTable 部分：**
```json
{
  "comparisonTable": {
    "title": "Quick Comparison",
    "specs": [
      { "key": "peakPower", "label": "Peak Power" },
      { "key": "batteryCapacity", "label": "Battery Capacity" },
      { "key": "rating", "label": "Rating" },
      { "key": "price", "label": "Price" }
    ],
    "products": []
  }
}
```

**自定义为车载吸尘器的对比字段：**
```json
{
  "comparisonTable": {
    "title": "Top 5 Car Vacuums Comparison",
    "specs": [
      { "key": "suctionPower", "label": "Suction Power" },
      { "key": "batteryLife", "label": "Battery Life" },
      { "key": "weight", "label": "Weight" },
      { "key": "cordless", "label": "Cordless" },
      { "key": "price", "label": "Price" },
      { "key": "score", "label": "Expert Score" }
    ],
    "products": [
      {
        "id": 1,
        "suctionPower": "6000PA",
        "batteryLife": "30 min",
        "weight": "1.2 lbs",
        "cordless": "Yes",
        "price": "$79.99",
        "score": "9.5/10"
      },
      {
        "id": 2,
        "suctionPower": "5500PA",
        "batteryLife": "25 min",
        "weight": "1.5 lbs",
        "cordless": "Yes",
        "price": "$69.99",
        "score": "9.2/10"
      }
      // ... 最多 5 个产品
    ]
  }
}
```

**⚠️ 重要：**
- 对比表格的产品数据是**手动维护**的
- 运行 `npm run sync` 时会**保留**现有的 comparisonTable
- 只会更新主产品列表（products）

---

## 📝 添加购买指南和 FAQ

新榜单的 buyingGuide 和 faqs 默认为空。可以手动编辑 JSON 文件添加内容：

### 添加购买指南

**参考 jump-starter.json 的结构：**
```json
{
  "buyingGuide": {
    "title": "Complete Buying Guide",
    "sections": [
      {
        "title": "Key Features to Consider",
        "content": "When choosing a car vacuum, consider suction power, battery life, attachments, and portability..."
      },
      {
        "title": "Types of Car Vacuums",
        "content": "There are corded and cordless models. Cordless vacuums offer more flexibility..."
      }
    ]
  }
}
```

### 添加 FAQ

```json
{
  "faqs": [
    {
      "question": "How much suction power do I need?",
      "answer": "For general car cleaning, 4000-6000PA is sufficient. For heavy-duty cleaning, look for 8000PA or higher."
    },
    {
      "question": "Are cordless car vacuums worth it?",
      "answer": "Yes, cordless models offer greater flexibility and ease of use, especially for quick cleanups."
    }
  ]
}
```

---

## ✅ 完成检查清单

添加新榜单后，确认以下项目：

- [ ] Google Sheets 工作表已创建并填充数据
- [ ] `scripts/sync-sheets.js` 中 CATEGORIES 数组已更新
- [ ] `scripts/sync-sheets.js` 中 formatCategoryName 已添加显示名称
- [ ] `frontend/src/router/index.js` 中已添加新路由
- [ ] 运行 `npm run sync` 成功生成 JSON 文件
- [ ] JSON 文件包含完整的产品数据
- [ ] 本地测试页面显示正常
- [ ] 产品图片加载正常
- [ ] Amazon 链接正确
- [ ] （可选）已添加自定义对比表格
- [ ] （可选）已添加购买指南和 FAQ

---

## 🚀 快速参考

### 完整操作命令

```bash
# 1. 编辑同步脚本
vim scripts/sync-sheets.js
# 修改第 11 行和第 216 行

# 2. 编辑路由配置
vim frontend/src/router/index.js
# 在第 48 行后添加新路由

# 3. 运行同步
npm run sync

# 4. 测试
npm run dev
# 访问 http://localhost:5173/your-new-category
```

### 文件修改位置速查

| 文件 | 位置 | 修改内容 |
|------|------|----------|
| `scripts/sync-sheets.js` | 第 11 行 | 添加到 CATEGORIES 数组 |
| `scripts/sync-sheets.js` | 第 216 行 | 添加显示名称映射 |
| `frontend/src/router/index.js` | 第 48 行后 | 添加新路由配置 |
| Google Sheets | 新工作表 | 创建并填充产品数据 |

---

## 🛠️ 故障排除

### 问题 1：同步时报错 "No data found"

**原因：** Google Sheets 工作表为空或表头不正确

**解决：**
1. 确认工作表名称与 CATEGORIES 中的名称完全一致（区分大小写）
2. 确认第一行包含正确的表头
3. 确认至少有一行产品数据（第 2 行）

---

### 问题 2：页面显示 404

**原因：** 路由未正确配置

**解决：**
1. 检查 `router/index.js` 中是否添加了路由
2. 确认 `path` 和 `props.category` 与类目名称一致
3. 重启开发服务器：`Ctrl+C` 后重新运行 `npm run dev`

---

### 问题 3：JSON 文件生成但数据为空

**原因：** Google Sheets 数据格式不正确

**解决：**
1. 检查 ID、Brand、Title 列是否有值（这三列是必需的）
2. 检查 ASIN 列格式是否正确
3. 查看同步日志中的具体错误信息

---

## 📚 相关文档

- [UPDATE_DATA.md](./UPDATE_DATA.md) - 数据更新指南
- [README.md](./README.md) - 项目总览

---

## 💡 最佳实践

1. **命名规范**
   - 类目名称使用 `kebab-case`（小写 + 连字符）
   - 保持简洁，2-3 个单词为佳

2. **数据质量**
   - 至少添加 5-10 个产品
   - 确保图片 URL 有效
   - ASIN 准确无误
   - Features 详细描述产品特点

3. **测试充分**
   - 本地测试所有功能正常后再部署
   - 检查不同屏幕尺寸的显示效果
   - 验证所有链接可点击

4. **文档更新**
   - 在 README.md 中添加新榜单的说明
   - 更新导航菜单（如果有）

---

**创建时间：** 2025-12-17
**最后更新：** 2025-12-17
**版本：** 1.0
