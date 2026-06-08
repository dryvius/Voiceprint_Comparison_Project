<script setup lang="ts">
import { RouterLink } from 'vue-router';

const navItems = [
  { label: '首页', to: '/' },
  { label: '声纹注册', to: '/register' },
  { label: '声纹验证', to: '/verify' },
  { label: '双段比对', to: '/compare' },
] as const;
</script>

<template>
  <header class="page-header">
    <div class="page-header__brand">
      <span class="page-header__logo">VP</span>
      <div>
        <h1 class="page-header__title">声纹比对系统</h1>
        <p class="page-header__subtitle">Vue3 + ERes2NetV2 ONNX</p>
      </div>
    </div>

    <nav class="page-header__nav">
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="page-header__link"
        active-class="page-header__link--active"
      >
        {{ item.label }}
      </RouterLink>
    </nav>
  </header>
</template>

<style scoped>
.page-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 28px;
}

.page-header__brand {
  display: flex;
  align-items: center;
  gap: 14px;
}

.page-header__logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  color: #fff;
  font-weight: 700;
}

.page-header__title {
  margin: 0;
  font-size: 22px;
}

.page-header__subtitle {
  margin: 4px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
}

.page-header__nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.page-header__link {
  padding: 8px 14px;
  border-radius: 999px;
  color: var(--text-secondary);
  text-decoration: none;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.page-header__link:hover {
  background: var(--accent-soft);
  color: var(--accent-color);
}

.page-header__link--active {
  background: var(--accent-color);
  color: #fff;
}
</style>
