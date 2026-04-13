<template>
  <span class="recursive-menu-items">
    <template v-for="item in items">
      <a-sub-menu v-if="item.children && item.children.length" :key="item.key || item.path">
        <span slot="title">
          <a-icon v-if="item.icon" :type="item.icon" />
          <span>{{ item.label }}</span>
        </span>
        <RecursiveMenuItems :items="item.children" />
      </a-sub-menu>
      <a-menu-item v-else :key="item.path">
        <router-link :to="item.path">
          <a-icon v-if="item.icon" :type="item.icon" />
          <span>{{ item.label }}</span>
        </router-link>
      </a-menu-item>
    </template>
  </span>
</template>

<script>
export default {
  name: "RecursiveMenuItems",
  props: {
    items: {
      type: Array,
      default: () => []
    }
  }
};
</script>

<style scoped>
.recursive-menu-items {
  display: contents;
}
</style>
