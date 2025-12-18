<template>
  <div>
    <!-- Navigation -->
    <Navbar />

    <!-- Hero Banner -->
    <section class="hero-banner">
      <div class="container">
        <div class="hero-content">
          <h1>Search. Compare. Choose.</h1>
          <p>We analyze the top products in every category so you can compare what truly matters and choose the best for you.</p>
          <div class="search-box">
          <input
            type="text"
            v-model="searchQuery"
            @input="handleSearch"
            @keypress.enter="performSearch"
            placeholder="Search for products..."
            autocomplete="off"
          >
          <button @click="performSearch">Search</button>
          <div class="search-suggestions" :class="{ active: showSuggestions }">
            <div
              v-for="item in searchResults"
              :key="item.url"
              class="suggestion-item"
              @click="navigateTo(item.url)"
            >
              <div class="suggestion-title">{{ item.title }}</div>
              <div class="suggestion-category">{{ item.category }}</div>
            </div>
            <div v-if="searchQuery && searchResults.length === 0" class="suggestion-item">
              <div class="suggestion-title">No results found</div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>

    <!-- Popular Categories -->
    <div class="container">
      <section class="popular-section">
        <h2 class="section-title">Popular Rankings</h2>
        <div class="popular-grid">
          <router-link
            v-for="ranking in popularRankings"
            :key="ranking.id"
            :to="ranking.route"
            class="category-card"
          >
            <img
              class="category-card-bg"
              :src="getRankingImage(ranking)"
              :alt="ranking.displayName"
              @error="handleImageError($event, ranking)"
            >
            <div class="category-card-content">
              <div class="category-card-title">{{ ranking.displayName }}</div>
              <div class="category-card-desc">{{ getRankingDescription(ranking) }}</div>
            </div>
          </router-link>
        </div>
      </section>
    </div>

    <!-- Categories Section -->
    <section class="categories-section" id="categories">
      <div class="container">
        <div class="categories-content">
          <h2 class="section-title">Browse by Category</h2>
          <div class="categories-grid-browse">
            <div
              v-for="cat in parentCategories"
              :key="cat.id"
              class="category-item"
              @click="navigateToCategory(cat.slug)"
            >
              <div class="category-icon" v-html="cat.icon"></div>
              <div class="category-name">{{ cat.name }}</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <Footer id="about" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { getAllCategories } from '../config/categories.js';
import { getAllParentCategories } from '../config/parentCategories.js';
import { categoryPageData } from '../config/categoryPageData.js';
import Navbar from '../components/Navbar.vue';
import Footer from '../components/Footer.vue';

const router = useRouter();
const searchQuery = ref('');
const showSuggestions = ref(false);

// 获取所有大类
const parentCategories = computed(() => getAllParentCategories());

// 获取所有榜单（用于首页展示），并添加 topProductImage
const allRankings = getAllCategories().map(ranking => {
  // 从 categoryPageData 中查找对应的 ranking 以获取 topProductImage
  let topProductImage = null;
  for (const category of Object.values(categoryPageData)) {
    const found = category.rankings?.find(r => r.id === ranking.id);
    if (found) {
      topProductImage = found.topProductImage;
      break;
    }
  }
  return {
    ...ranking,
    topProductImage
  };
});

// 首页展示的热门榜单（只显示 6 个，两行三列）
const popularRankings = computed(() => {
  return allRankings.slice(0, 6); // 显示前 6 个榜单
});

// 自动从类目配置生成搜索索引
const rankings = allRankings.map(cat => ({
  title: cat.displayName,
  category: cat.parentCategory,
  url: cat.route,
  keywords: [
    cat.name.toLowerCase(),
    cat.displayName.toLowerCase(),
    cat.description,
    ...cat.name.toLowerCase().split(' ')
  ]
}));

// 获取榜单图片：优先使用本地静态图片，如果不存在则 fallback 到产品图片
const getRankingImage = (ranking) => {
  // 返回本地图片路径（格式：/images/products/榜单id.jpg）
  return `/images/products/${ranking.id}.jpg`;
};

// 图片加载失败时的 fallback
const handleImageError = (event, ranking) => {
  // 如果本地图片不存在，使用排名第一的产品图片
  if (ranking.topProductImage) {
    event.target.src = ranking.topProductImage;
  }
};

// 获取榜单描述
const getRankingDescription = (ranking) => {
  // 如果有自定义描述，使用自定义描述，否则生成默认描述
  return ranking.description || `Best ${ranking.displayName.toLowerCase()} for 2025`;
};

const searchResults = computed(() => {
  const query = searchQuery.value.toLowerCase().trim();
  if (!query) return [];

  return rankings.filter(item => {
    return item.title.toLowerCase().includes(query) ||
           item.category.toLowerCase().includes(query) ||
           item.keywords.some(keyword => keyword.includes(query));
  });
});

const handleSearch = () => {
  showSuggestions.value = searchQuery.value.length > 0;
};

const performSearch = () => {
  const query = searchQuery.value.toLowerCase().trim();
  if (!query) return;

  const match = rankings.find(item => {
    return item.title.toLowerCase().includes(query) ||
           item.keywords.some(keyword => keyword.includes(query));
  });

  if (match) {
    router.push(match.url);
  }
};

const navigateTo = (url) => {
  router.push(url);
  showSuggestions.value = false;
  searchQuery.value = '';
};

const navigateToCategory = (slug) => {
  router.push(`/category/${slug}`);
};

// Close suggestions when clicking outside
const handleClickOutside = (e) => {
  if (!e.target.closest('.search-box')) {
    showSuggestions.value = false;
  }
};

// 🔐 Secret Admin Access - 快捷键：Ctrl + Shift + L
const handleKeyDown = (e) => {
  // 检测 Ctrl + Shift + L 组合键
  if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'l') {
    e.preventDefault(); // 防止默认行为
    console.log('🔓 Admin access granted!');
    router.push('/admin');
  }
};

// 组件挂载后添加事件监听
onMounted(() => {
  console.log('🔑 管理后台快捷键已激活：Ctrl + Shift + L');
  document.addEventListener('click', handleClickOutside);
  document.addEventListener('keydown', handleKeyDown);
});

// 组件卸载时移除事件监听
onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
  document.removeEventListener('keydown', handleKeyDown);
});
</script>

<style scoped>
/* Styles are in index.html - copied here for Vue */
</style>
