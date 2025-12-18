// 固定的大类目配置
// 所有新榜单会自动匹配到这些固定的大类

export const PARENT_CATEGORIES = [
  {
    id: 1,
    name: 'Automotive',
    slug: 'automotive',
    description: 'Top-rated automotive products and accessories',
    icon: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5 13L3 15L5 17M19 13L21 15L19 17M9 5L7 9H17L15 5M4 9H20L18 14V19H6V14L4 9Z" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="8" cy="18" r="1.5" stroke-width="1.5"/>
            <circle cx="16" cy="18" r="1.5" stroke-width="1.5"/>
          </svg>`
  },
  {
    id: 2,
    name: 'Electronics',
    slug: 'electronics',
    description: 'Top-rated electronics products and accessories',
    icon: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="4" width="18" height="12" rx="2" stroke-width="1.5"/>
            <path d="M7 20H17M12 16V20" stroke-width="1.5" stroke-linecap="round"/>
          </svg>`
  },
  {
    id: 3,
    name: 'Home & Kitchen',
    slug: 'home-kitchen',
    description: 'Top-rated home and kitchen products',
    icon: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M9 22V12H15V22" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`
  },
  {
    id: 4,
    name: 'Sports & Outdoors',
    slug: 'sports-outdoors',
    description: 'Top-rated sports and outdoor products',
    icon: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="9" stroke-width="1.5"/>
            <path d="M12 3C8.5 3 6 8 6 12C6 16 8.5 21 12 21M12 3C15.5 3 18 8 18 12C18 16 15.5 21 12 21M12 3V21M3 12H21" stroke-width="1.5" stroke-linecap="round"/>
          </svg>`
  },
  {
    id: 5,
    name: 'Health & Beauty',
    slug: 'health-beauty',
    description: 'Top-rated health and beauty products',
    icon: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20.84 4.61C20.3292 4.099 19.7228 3.69364 19.0554 3.41708C18.3879 3.14052 17.6725 2.99817 16.95 2.99817C16.2275 2.99817 15.5121 3.14052 14.8446 3.41708C14.1772 3.69364 13.5708 4.099 13.06 4.61L12 5.67L10.94 4.61C9.9083 3.5783 8.50903 2.99872 7.05 2.99872C5.59096 2.99872 4.19169 3.5783 3.16 4.61C2.1283 5.6417 1.54871 7.04097 1.54871 8.5C1.54871 9.95903 2.1283 11.3583 3.16 12.39L4.22 13.45L12 21.23L19.78 13.45L20.84 12.39C21.351 11.8792 21.7564 11.2728 22.0329 10.6054C22.3095 9.93789 22.4518 9.2225 22.4518 8.5C22.4518 7.7775 22.3095 7.0621 22.0329 6.39464C21.7564 5.72718 21.351 5.12075 20.84 4.61Z" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`
  },
  {
    id: 6,
    name: 'Tools & Home',
    slug: 'tools-home',
    description: 'Top-rated tools and home improvement products',
    icon: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14.7 6.3C15.0833 5.91667 15.6167 5.725 16.3 5.725C17.6833 5.725 18.7833 6.825 18.7833 8.20833C18.7833 8.89167 18.5917 9.425 18.2083 9.80833L8.29167 19.725L2.29167 21.7083L4.275 15.7083L14.7 6.3Z" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M12.5 8.5L15.5 11.5" stroke-width="1.5" stroke-linecap="round"/>
          </svg>`
  }
];

// 获取所有大类目
export function getAllParentCategories() {
  return PARENT_CATEGORIES;
}

// 根据 slug 获取大类目信息
export function getParentCategoryBySlug(slug) {
  return PARENT_CATEGORIES.find(cat => cat.slug === slug);
}

// 根据名称获取大类目信息
export function getParentCategoryByName(name) {
  return PARENT_CATEGORIES.find(cat => cat.name === name);
}

// 父类目名称到 slug 的映射（用于面包屑等场景）
export const PARENT_CATEGORY_SLUG_MAP = PARENT_CATEGORIES.reduce((map, cat) => {
  map[cat.name] = cat.slug;
  return map;
}, {});
