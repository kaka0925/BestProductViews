# 榜单图片说明

这个目录用于存放榜单的**静态页首图片**。

## 📁 文件命名规则

文件名必须与榜单 ID 完全一致：

```
/images/products/{榜单ID}.jpg
```

## 📋 当前榜单列表

根据最新的配置，以下是所有榜单的 ID 和对应的图片文件名：

| 榜单 ID | 文件名 | 显示名称 | 大类 |
|---------|--------|----------|------|
| `jump-starter` | `jump-starter.jpg` | Jump Starters | Automotive |
| `tire-inflator` | `tire-inflator.jpg` | Tire Inflators | Automotive |
| `dash-cam` | `dash-cam.jpg` | Dash Cams | Automotive |
| `car-vacuum` | `car-vacuum.jpg` | Car Vacuums | Electronics |
| `robot-vacuum` | `robot-vacuum.jpg` | Robot Vacuums | Home & Kitchen |
| `air-purifiers` | `air-purifiers.jpg` | Air Purifiers | Home & Kitchen |
| `golf-huning-laser-rangefinder` | `golf-huning-laser-rangefinder.jpg` | Golf Hunting Laser Rangefinders | Sports & Outdoors |

## 🎨 图片要求

- **格式**：JPG（推荐）或 PNG
- **尺寸建议**：400x300 像素（宽x高）
- **文件大小**：< 200KB（优化后）
- **内容**：榜单相关的产品或场景图片

## 🔄 Fallback 机制

系统会**自动处理**图片加载失败的情况：

1. **优先使用**：本地静态图片 `/images/products/{榜单ID}.jpg`
2. **Fallback**：如果本地图片不存在或加载失败，自动使用榜单中排名第一的产品图片（topProductImage）

这样即使没有上传本地图片，页面也能正常显示。

## 🆕 添加新榜单图片

当你在 Google Sheets 中添加新榜单后：

1. 运行 `node scripts/sync-sheets.js` 同步数据
2. 查看控制台输出，找到新榜单的 ID（URL slug）
3. 准备一张图片，命名为 `{榜单ID}.jpg`
4. 将图片放到 `/frontend/public/images/products/` 目录
5. 刷新页面，图片会自动显示

## 示例

如果你添加了一个名为 `wireless-charger` 的新榜单：

```bash
# 1. 同步数据
node scripts/sync-sheets.js

# 2. 准备图片
frontend/public/images/products/wireless-charger.jpg

# 3. 完成！
```

---

**注意**：如果不提供本地图片，系统会自动使用榜单中排名第一的产品图片作为封面。
