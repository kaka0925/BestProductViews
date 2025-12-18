<template>
  <div>
    <!-- Navigation -->
    <Navbar />

    <!-- Rankings in this Category -->
    <div class="container">
      <section class="rankings-in-category">
        <h2 class="section-title">{{ categoryInfo.title }} Rankings</h2>
        <div class="rankings-grid">
          <router-link
            v-for="ranking in categoryRankings"
            :key="ranking.id"
            :to="ranking.url"
            class="ranking-card"
          >
            <div class="ranking-image">
              <img
                :src="`/images/products/${ranking.id}.jpg`"
                :alt="ranking.title"
                @error="(event) => handleImageError(event, ranking)"
              >
            </div>
            <div class="ranking-info">
              <h3>{{ ranking.title }}</h3>
              <p>{{ ranking.description }}</p>
              <div class="ranking-meta">
                <span class="product-count">Top {{ ranking.productCount }} Products</span>
                <span class="arrow">→</span>
              </div>
            </div>
          </router-link>
        </div>
      </section>

      <!-- All Categories -->
      <section class="all-categories-section">
        <h2 class="section-title">Browse All Categories</h2>
        <div class="categories-grid-browse">
          <div
            v-for="cat in allCategories"
            :key="cat.id"
            class="category-item"
            @click="navigateToCategory(cat.slug)"
          >
            <div class="category-icon" v-html="cat.icon"></div>
            <div class="category-name">{{ cat.name }}</div>
          </div>
        </div>
      </section>
    </div>

    <!-- Footer -->
    <Footer />
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { categoryPageData } from '../config/categoryPageData.js';
import { getAllParentCategories } from '../config/parentCategories.js';
import Navbar from '../components/Navbar.vue';
import Footer from '../components/Footer.vue';

const route = useRoute();
const router = useRouter();
const categorySlug = computed(() => route.params.category);

// 使用自动生成的分类数据
const categories = categoryPageData;

const categoryInfo = computed(() => {
  return categories[categorySlug.value] || {
    title: 'Category Not Found',
    description: '',
    rankings: []
  };
});

const categoryRankings = computed(() => {
  return categoryInfo.value.rankings || [];
});

// 使用统一的大类配置
const allCategories = computed(() => getAllParentCategories());

const navigateToCategory = (slug) => {
  router.push(`/category/${slug}`);
};

// 图片加载失败时的 fallback
const handleImageError = (event, ranking) => {
  // 如果本地图片不存在，使用排名第一的产品图片
  if (ranking.topProductImage) {
    event.target.src = ranking.topProductImage;
  }
};
</script>

<style scoped>
/* Container override for compact layout */
.container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 40px 20px 0;
}

/* Rankings Grid */
.rankings-in-category {
  margin-bottom: 50px;
}

.section-title {
  font-size: 20px;
  margin-bottom: 20px;
  text-align: center;
}

.rankings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.ranking-card {
  background: white;
  border: 1px solid #e8e6e1;
  border-radius: 10px;
  overflow: hidden;
  transition: all 0.3s;
  text-decoration: none;
  color: inherit;
  box-shadow: 0 2px 6px rgba(0,0,0,0.05);
}

.ranking-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 16px rgba(0,0,0,0.08);
  border-color: #6b9bd1;
}

.ranking-image {
  height: 140px;
  background: #f8f6f3;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.ranking-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.ranking-info {
  padding: 16px;
}

.ranking-info h3 {
  font-size: 16px;
  font-weight: 600;
  color: #2c2c2c;
  margin-bottom: 6px;
  letter-spacing: -0.3px;
}

.ranking-info p {
  font-size: 13px;
  color: #5c5c5c;
  margin-bottom: 12px;
  line-height: 1.4;
}

.ranking-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-count {
  font-size: 12px;
  color: #6b9bd1;
  font-weight: 600;
}

.arrow {
  font-size: 18px;
  color: #6b9bd1;
  transition: transform 0.3s;
}

.ranking-card:hover .arrow {
  transform: translateX(4px);
}

/* All Categories Section */
.all-categories-section {
  background: white;
  padding: 40px 20px;
  margin: 0 -20px 40px -20px;
  border-top: 1px solid #e8e6e1;
  border-bottom: 1px solid #e8e6e1;
}

.all-categories-section .section-title {
  font-size: 18px;
  margin-bottom: 20px;
}

/* Responsive Design */
@media (max-width: 768px) {
  .container {
    max-width: 100%;
    padding: 30px 15px 0;
  }

  .section-title {
    font-size: 18px;
    margin-bottom: 16px;
  }

  .rankings-in-category {
    margin-bottom: 40px;
  }

  .rankings-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .ranking-card {
    border-radius: 8px;
  }

  .ranking-image {
    height: 120px;
  }

  .ranking-info {
    padding: 14px;
  }

  .ranking-info h3 {
    font-size: 15px;
    margin-bottom: 5px;
  }

  .ranking-info p {
    font-size: 12px;
    margin-bottom: 10px;
  }

  .product-count {
    font-size: 11px;
  }

  .arrow {
    font-size: 16px;
  }

  .all-categories-section {
    padding: 30px 15px;
    margin: 0 -15px 30px -15px;
  }

  .all-categories-section .section-title {
    font-size: 16px;
    margin-bottom: 16px;
  }

  .categories-grid-browse {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .category-item {
    padding: 24px 16px;
  }

  .category-icon {
    height: 36px;
    margin-bottom: 12px;
  }

  .category-icon svg {
    width: 34px;
    height: 34px;
  }

  .category-name {
    font-size: 11px;
    letter-spacing: 0.3px;
  }
}
</style>
