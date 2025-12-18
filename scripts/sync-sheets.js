/**
 * Google Sheets 数据同步脚本
 * 自动读取父类目信息并生成配置文件
 */

require('dotenv').config();
const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

// 🆕 不再需要手动维护 CATEGORIES 数组，自动从 Google Sheets 读取所有 sheet

// 固定的大类列表（与 frontend/src/config/parentCategories.js 保持一致）
const ALLOWED_PARENT_CATEGORIES = [
  'Automotive',
  'Electronics',
  'Home & Kitchen',
  'Sports & Outdoors',
  'Health & Beauty',
  'Tools & Home'
];

/**
 * 将 sheet 名称转换为 URL 友好的 slug 格式
 * 例如：'Golf&Huning laser-Rangefinder' → 'golf-hunting-laser-rangefinder'
 */
function toUrlSlug(sheetName) {
  return sheetName
    .toLowerCase()
    .replace(/&/g, '-')           // & 替换为 -
    .replace(/\s+/g, '-')          // 空格替换为 -
    .replace(/[^a-z0-9-]/g, '')    // 移除其他特殊字符
    .replace(/-+/g, '-')           // 多个连字符合并为一个
    .replace(/^-|-$/g, '');        // 移除首尾的连字符
}

/**
 * 智能匹配父类目名称
 * 自动处理大小写、空格、拼写错误等问题
 */
function matchParentCategory(inputCategory) {
  if (!inputCategory) return 'Automotive'; // 默认值

  const input = inputCategory.trim();

  // 1. 精确匹配（忽略大小写）
  const exactMatch = ALLOWED_PARENT_CATEGORIES.find(
    cat => cat.toLowerCase() === input.toLowerCase()
  );
  if (exactMatch) return exactMatch;

  // 2. 模糊匹配（处理 & 前后的空格问题）
  const normalizedInput = input
    .replace(/\s*&\s*/g, ' & ')  // 统一 & 前后的空格
    .toLowerCase();

  const fuzzyMatch = ALLOWED_PARENT_CATEGORIES.find(
    cat => cat.toLowerCase() === normalizedInput
  );
  if (fuzzyMatch) return fuzzyMatch;

  // 3. 关键词匹配（处理常见拼写错误）
  const keywordMap = {
    'automotive': 'Automotive',
    'auto': 'Automotive',
    'car': 'Automotive',
    'electronics': 'Electronics',
    'electronic': 'Electronics',
    'home': 'Home & Kitchen',
    'kitchen': 'Home & Kitchen',
    'kichen': 'Home & Kitchen',  // 常见拼写错误
    'sports': 'Sports & Outdoors',
    'outdoor': 'Sports & Outdoors',
    'sport': 'Sports & Outdoors',
    'health': 'Health & Beauty',
    'beauty': 'Health & Beauty',
    'tools': 'Tools & Home',
    'tool': 'Tools & Home'
  };

  // 尝试从输入中提取关键词
  const inputLower = input.toLowerCase().replace(/[&\s]/g, '');
  for (const [keyword, category] of Object.entries(keywordMap)) {
    if (inputLower.includes(keyword)) {
      console.log(`   💡 Auto-corrected "${input}" → "${category}"`);
      return category;
    }
  }

  // 4. 无法匹配，返回默认值并警告
  console.log(`   ⚠️  Warning: ParentCategory "${input}" could not be matched.`);
  console.log(`   ℹ️  Allowed categories: ${ALLOWED_PARENT_CATEGORIES.join(', ')}`);
  console.log(`   ℹ️  Using default: Automotive`);
  return 'Automotive';
}

// 存储所有类目的元数据
const categoriesMetadata = [];

async function testSync() {
  console.log('');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🧪 Google Sheets Data Sync (Auto-discovery)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('');

  // 检查环境变量
  if (!process.env.GOOGLE_CREDENTIALS) {
    console.error('❌ Missing GOOGLE_CREDENTIALS environment variable');
    process.exit(1);
  }
  if (!process.env.GOOGLE_SHEET_ID) {
    console.error('❌ Missing GOOGLE_SHEET_ID environment variable');
    process.exit(1);
  }

  try {
    // 认证
    const credentials = JSON.parse(process.env.GOOGLE_CREDENTIALS);
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    });

    const sheets = google.sheets({ version: 'v4', auth });
    const spreadsheetId = process.env.GOOGLE_SHEET_ID;

    console.log(`🔗 Connected to Google Sheets`);
    console.log(`📋 Sheet ID: ${spreadsheetId.substring(0, 20)}...`);
    console.log('');

    // 🆕 自动获取所有 sheet 标签名称
    console.log('🔍 Auto-discovering all sheets...');
    const spreadsheet = await sheets.spreadsheets.get({
      spreadsheetId,
    });

    const allSheets = spreadsheet.data.sheets || [];
    const CATEGORIES = allSheets
      .map(sheet => sheet.properties.title)
      .filter(title => {
        // 跳过以下类型的 sheet：
        // 1. 以 _ 开头的（如 _config、_template）
        // 2. 空白名称
        return title && !title.startsWith('_');
      });

    console.log(`✅ Found ${CATEGORIES.length} sheets to sync:`);
    CATEGORIES.forEach((cat, index) => {
      console.log(`   ${index + 1}. ${cat}`);
    });
    console.log('');

    // 确保输出目录存在
    const outputDir = path.join(__dirname, '..', 'frontend', 'public', 'data');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
      console.log(`📁 Created directory: ${outputDir}`);
    }

    let totalProducts = 0;

    // 同步所有类目
    for (const sheetName of CATEGORIES) {
      try {
        // 生成 URL 友好的 slug（用于文件名和路由）
        const categorySlug = toUrlSlug(sheetName);

        console.log(`📥 Syncing ${sheetName}...`);
        if (sheetName !== categorySlug) {
          console.log(`   🔗 URL slug: ${categorySlug}`);
        }

        // 读取 Google Sheets 数据（包含表头和对比字段）
        const response = await sheets.spreadsheets.values.get({
          spreadsheetId,
          range: `${sheetName}!A1:Z100`, // 使用原始 sheet 名称读取数据
        });

        const allRows = response.data.values || [];

        if (allRows.length === 0) {
          console.log(`   ⚠️  No data found, skipping`);
          continue;
        }

        // 第一行是表头
        const headers = allRows[0];
        const dataRows = allRows.slice(1); // 从第 2 行开始是数据

        if (dataRows.length === 0) {
          console.log(`   ⚠️  No data rows found, skipping`);
          continue;
        }

        // 提取父类目信息（从表头中查找 ParentCategory 列）
        const parentCategoryIndex = headers.findIndex(h =>
          h && h.trim().toLowerCase() === 'parentcategory'
        );

        let parentCategory = 'Automotive'; // 默认值
        if (parentCategoryIndex !== -1 && dataRows[0] && dataRows[0][parentCategoryIndex]) {
          const rawParentCategory = dataRows[0][parentCategoryIndex].trim();
          parentCategory = matchParentCategory(rawParentCategory);

          // 只有在完全匹配时才显示简洁的成功消息
          if (rawParentCategory === parentCategory) {
            console.log(`   📂 Parent Category: ${parentCategory}`);
          }
        } else {
          console.log(`   ⚠️  ParentCategory not found, using default: ${parentCategory}`);
        }

        // 转换主产品数据（A-L 列）
        const products = dataRows
          .filter(row => row[0] && row[1] && row[2]) // 至少要有 ID, Brand, Title
          .map((row, index) => ({
            id: parseInt(row[0]) || index + 1,
            rank: parseInt(row[0]) || index + 1,
            brand: row[1] || '',
            title: row[2] || '',
            image: row[4] || 'https://via.placeholder.com/220',
            rating: parseFloat(row[5]) || 4.5,
            reviews: parseInt(row[6]) || 0,
            price: row[7] ? `$${row[7]}` : '$0.00',
            expertScore: parseFloat(row[8]) || 9.0,
            amazonLink: row[3] || '#', // 直接读取完整的 Amazon 链接
            features: row[9] ? row[9].split(';').map(f => f.trim()).filter(Boolean) : [],
            pros: row[10] ? row[10].split(';').map(p => p.trim()).filter(Boolean) : [],
            cons: row[11] ? row[11].split(';').map(c => c.trim()).filter(Boolean) : [],
          }));

        // 提取对比表格数据（M 列开始，但要排除 ParentCategory 列）
        const comparisonTable = extractComparisonTable(headers, dataRows, products, parentCategoryIndex);

        // 保存类目元数据
        if (products.length > 0) {
          categoriesMetadata.push({
            id: categorySlug,  // 使用 slug 作为 ID
            name: formatCategoryName(sheetName).slice(0, -1), // 去掉复数 s
            displayName: formatCategoryName(sheetName),
            parentCategory: parentCategory,
            description: getCategoryDescription(sheetName),
            icon: getCategoryIcon(sheetName),
            route: `/${categorySlug}`,  // 使用 slug 作为路由
            productCount: products.length,
            topProductImage: products[0].image
          });
        }

        // 读取现有 JSON 文件（如果存在），保留 buyingGuide 和 faqs
        const outputPath = path.join(outputDir, `${categorySlug}.json`);  // 使用 slug 作为文件名
        let existingData = {
          buyingGuide: {
            title: 'Complete Buying Guide',
            sections: [],
          },
          faqs: [],
        };

        if (fs.existsSync(outputPath)) {
          try {
            const existing = JSON.parse(fs.readFileSync(outputPath, 'utf8'));
            // 保留现有的 buyingGuide 和 faqs
            if (existing.buyingGuide) {
              existingData.buyingGuide = existing.buyingGuide;
            }
            if (existing.faqs) {
              existingData.faqs = existing.faqs;
            }
            console.log(`   📋 Preserved: buyingGuide (${existing.buyingGuide?.sections?.length || 0} sections), FAQs (${existing.faqs?.length || 0} items)`);
          } catch (error) {
            console.log(`   ⚠️  Could not read existing data, using defaults`);
          }
        }

        // 显示对比表格信息
        if (comparisonTable && comparisonTable.specs && comparisonTable.specs.length > 0) {
          console.log(`   📊 ComparisonTable: ${comparisonTable.specs.length} specs, ${comparisonTable.products.length} products`);
        }

        // 构建完整数据（只更新 products，其他数据保留）
        const pageData = {
          pageTitle: `Best ${formatCategoryName(sheetName)} 2025 - Expert Reviews`,
          heading: `Top ${products.length} ${formatCategoryName(sheetName)}`,
          subtitle: 'Expert reviews, detailed comparisons, and comprehensive buying guide',
          lastUpdated: new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
          products,
          comparisonTable,
          buyingGuide: existingData.buyingGuide,
          faqs: existingData.faqs,
        };

        // 写入 JSON 文件
        fs.writeFileSync(outputPath, JSON.stringify(pageData, null, 2));

        totalProducts += products.length;
        console.log(`   ✅ ${products.length} products synced → ${path.basename(outputPath)}`);

      } catch (error) {
        console.log(`   ❌ Error: ${error.message}`);
      }
    }

    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`✅ Sync Complete: ${totalProducts} products across ${CATEGORIES.length} categories`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');
    console.log('📂 Generated files:');
    CATEGORIES.forEach(cat => {
      const filePath = path.join(outputDir, `${cat}.json`);
      if (fs.existsSync(filePath)) {
        const stats = fs.statSync(filePath);
        console.log(`   ${cat}.json (${(stats.size / 1024).toFixed(2)} KB)`);
      }
    });
    console.log('');

    // 生成配置文件
    console.log('🔧 Generating configuration files...');
    generateCategoriesConfig();
    generateCategoryPageData();
    console.log('✅ Configuration files updated');
    console.log('');

  } catch (error) {
    console.error('');
    console.error('❌ Sync failed:', error.message);
    console.error('');
    process.exit(1);
  }
}

/**
 * 从 Google Sheets 提取对比表格数据
 *
 * @param {Array} headers - 表头数组（第一行）
 * @param {Array} dataRows - 数据行数组（第2行开始）
 * @param {Array} products - 已处理的产品列表
 * @param {number} parentCategoryIndex - ParentCategory 列索引（需要排除）
 * @returns {Object} 对比表格对象
 */
function extractComparisonTable(headers, dataRows, products, parentCategoryIndex) {
  // M 列是第 12 列（索引从 0 开始，所以是 headers[12]）
  const comparisonStartIndex = 12;

  // 提取对比字段定义（从 M 列开始的所有非空表头，但排除 ParentCategory）
  const comparisonHeaders = [];
  for (let i = comparisonStartIndex; i < headers.length; i++) {
    if (headers[i] && headers[i].trim() && i !== parentCategoryIndex) {
      const headerName = headers[i].trim();
      // 跳过 ParentCategory 列
      if (headerName.toLowerCase() !== 'parentcategory') {
        comparisonHeaders.push({
          index: i,
          key: headerName,
          label: formatHeaderLabel(headerName)
        });
      }
    }
  }

  // 如果没有对比字段，返回空对比表格
  if (comparisonHeaders.length === 0) {
    return {
      title: 'Quick Comparison',
      specs: [],
      products: []
    };
  }

  // 提取前 5 个产品的对比数据
  const comparisonProducts = [];
  const topProducts = dataRows.slice(0, 5);

  for (let i = 0; i < topProducts.length; i++) {
    const row = topProducts[i];
    if (!row[0] || !row[1] || !row[2]) continue; // 跳过无效行

    const productId = parseInt(row[0]) || i + 1;
    const compProduct = { id: productId };

    // 提取每个对比字段的值
    comparisonHeaders.forEach(header => {
      const value = row[header.index];
      compProduct[header.key] = value && value.trim() ? value.trim() : 'N/A';
    });

    comparisonProducts.push(compProduct);
  }

  return {
    title: 'Quick Comparison',
    specs: comparisonHeaders.map(h => ({ key: h.key, label: h.label })),
    products: comparisonProducts
  };
}

/**
 * 格式化表头标签
 * 将 camelCase 或 snake_case 转换为人类可读的格式
 */
function formatHeaderLabel(header) {
  // 如果已经是格式化的（包含空格），直接返回
  if (header.includes(' ')) {
    return header;
  }

  // 处理 camelCase: peakAmps -> Peak Amps
  const result = header
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .trim();

  return result;
}

/**
 * 格式化类目名称
 * 自动将 slug 或 sheet 名称转换为友好的显示名称
 */
function formatCategoryName(category) {
  // 预定义的映射（优先使用）
  const names = {
    'jump-starter': 'Jump Starters',
    'tire-inflator': 'Tire Inflators',
    'dash-cam': 'Dash Cams',
    'air-duster': 'Air Dusters',
    'car-vacuum': 'Car Vacuums',
    'robot-vacuum': 'Robot Vacuums',
    'air-purifiers': 'Air Purifiers',
  };

  if (names[category]) {
    return names[category];
  }

  // 智能格式化：将连字符/空格分隔的单词转换为首字母大写
  return category
    .replace(/[-_&]/g, ' ')       // 将 - _ & 替换为空格
    .split(' ')
    .map(word => {
      // 首字母大写
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ')
    + 's';  // 添加复数形式
}

/**
 * 获取类目图标
 */
function getCategoryIcon(category) {
  const icons = {
    'jump-starter': '🔋',
    'tire-inflator': '🚗',
    'dash-cam': '📹',
    'air-duster': '💨',
    'car-vacuum': '🧹',
  };
  return icons[category] || '📦';
}

/**
 * 获取类目描述
 */
function getCategoryDescription(category) {
  const descriptions = {
    'jump-starter': '汽车应急启动电源',
    'tire-inflator': '轮胎充气泵',
    'dash-cam': '行车记录仪',
    'air-duster': '电动吹尘器',
    'car-vacuum': '车载吸尘器',
  };
  return descriptions[category] || '';
}

/**
 * 生成 categories.js 配置文件
 */
function generateCategoriesConfig() {
  const configPath = path.join(__dirname, '..', 'frontend', 'src', 'config', 'categories.js');

  // 构建 CATEGORIES 对象
  const categoriesObj = {};
  categoriesMetadata.forEach(cat => {
    categoriesObj[cat.id] = {
      id: cat.id,
      name: cat.name,
      displayName: cat.displayName,
      parentCategory: cat.parentCategory,
      description: cat.description,
      icon: cat.icon,
      route: cat.route,
      topProductImage: cat.topProductImage // 用于图片 fallback
    };
  });

  const content = `// 类目配置文件
// 统一管理所有产品类目信息
// ⚠️ 此文件由 scripts/sync-sheets.js 自动生成，请勿手动修改

export const CATEGORIES = ${JSON.stringify(categoriesObj, null, 2)};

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
`;

  fs.writeFileSync(configPath, content, 'utf8');
  console.log(`   ✅ Generated: frontend/src/config/categories.js`);
}

/**
 * 生成 CategoryPage 数据
 */
function generateCategoryPageData() {
  // 按父类目分组
  const groupedByParent = {};

  categoriesMetadata.forEach(cat => {
    if (!groupedByParent[cat.parentCategory]) {
      groupedByParent[cat.parentCategory] = [];
    }
    groupedByParent[cat.parentCategory].push({
      id: cat.id,
      title: cat.displayName,
      description: `Best ${cat.displayName.toLowerCase()} for 2025`,
      url: cat.route,
      productCount: cat.productCount,
      topProductImage: cat.topProductImage
    });
  });

  // 构建 categories 对象（用于 CategoryPage.vue）
  const categoriesData = {};
  Object.keys(groupedByParent).forEach(parent => {
    const slug = parent.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-');
    categoriesData[slug] = {
      title: parent,
      description: `Top-rated ${parent.toLowerCase()} products and accessories`,
      rankings: groupedByParent[parent]
    };
  });

  // 生成 JS 内容（保留现有的 allCategories 和其他逻辑）
  const categoryPageDataPath = path.join(__dirname, '..', 'frontend', 'src', 'config', 'categoryPageData.js');

  const content = `// CategoryPage 数据配置
// ⚠️ 此文件由 scripts/sync-sheets.js 自动生成，请勿手动修改

export const categoryPageData = ${JSON.stringify(categoriesData, null, 2)};
`;

  fs.writeFileSync(categoryPageDataPath, content, 'utf8');
  console.log(`   ✅ Generated: frontend/src/config/categoryPageData.js`);

  // 显示生成的大类信息
  const generatedCategories = Object.keys(categoriesData);
  console.log(`   📊 Generated ${generatedCategories.length} parent categories: ${generatedCategories.join(', ')}`);
}

// 运行测试
testSync();
