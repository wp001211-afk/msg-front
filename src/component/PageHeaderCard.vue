<template>
  <a-card class="page-card header-card" :bordered="false">
    <div class="header-wrap">
      <div>
        <div class="title">{{ title }}</div>
        <div class="desc">{{ description }}</div>
      </div>
      <div class="extra">
        <slot name="extra" />
      </div>
    </div>
  </a-card>
</template>

<script>
export default {
  name: "PageHeaderCard",
  props: {
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      default: ""
    }
  }
};
</script>

<style scoped>
.header-card {
  position: relative;
  overflow: hidden;
  border-radius: 7px;
  border: 1px solid rgba(226, 234, 244, 0.96);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(247, 251, 255, 0.98) 100%);
  box-shadow: 0 12px 28px rgba(29, 53, 87, 0.05);
}

.header-wrap {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
}

.title {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.01em;
  line-height: 1.3;
}

.desc {
  margin-top: 4px;
  color: #73849a;
  line-height: 1.5;
  font-size: 12px;
}

.extra {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
}

@media (max-width: 900px) {
  .header-wrap {
    flex-direction: column;
  }

  .extra {
    justify-content: flex-start;
  }
}
</style>
