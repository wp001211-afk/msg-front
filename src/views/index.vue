<template>
  <div class="dashboard-overview">
    <div class="summary-grid dashboard-summary-grid">
      <div v-for="item in stats" :key="item.label" class="summary-card">
        <div class="label">{{ item.label }}</div>
        <div class="value">{{ item.value }}</div>
        <div class="meta">{{ item.meta }}</div>
      </div>
    </div>

    <a-row :gutter="16" class="dashboard-row">
      <a-col :xl="14" :lg="24" class="dashboard-col">
        <VerticalBarChart
          title="浙江省美术藏品分类统计表"
          subtitle="参考示意图重做为标准坐标轴柱状图，分类信息更直观。"
          :items="categoryStats"
          unit="件"
        />
      </a-col>
      <a-col :xl="10" :lg="24" class="dashboard-col">
        <PieChartCard
          title="浙江美术馆年度征集统计表"
          subtitle="通过专题占比查看当年征集结构，环图与图例保持整齐对齐。"
          :items="yearlyAcquisitionStats"
          unit="件"
        />
      </a-col>
    </a-row>

    <a-row :gutter="16" class="dashboard-row">
      <a-col :xl="12" :lg="24" class="dashboard-col">
        <a-card class="page-card dashboard-panel dashboard-table-card" :bordered="false">
          <div class="page-section-title">地区馆藏排行</div>
          <a-table :data-source="regionalRanking" :columns="regionalColumns" :pagination="false" size="mini" row-key="key" />
        </a-card>
      </a-col>
      <a-col :xl="12" :lg="24" class="dashboard-col">
        <a-card class="page-card dashboard-panel dashboard-table-card" :bordered="false">
          <div class="page-section-title">馆际活跃度排行</div>
          <a-table :data-source="museumRanking" :columns="museumColumns" :pagination="false" size="mini" row-key="key" />
        </a-card>
      </a-col>
    </a-row>

    <a-card class="page-card dashboard-panel dashboard-actions-card" :bordered="false">
      <div class="page-section-title">快捷工作区</div>
      <div class="action-grid">
        <div v-for="item in quickActions" :key="item.title" class="action-card" @click="go(item.path)">
          <div class="action-card-title">{{ item.title }}</div>
          <div class="action-card-desc">{{ item.desc }}</div>
        </div>
      </div>
    </a-card>
  </div>
</template>

<script>
import VerticalBarChart from "@/component/VerticalBarChart.vue";
import PieChartCard from "@/component/PieChartCard.vue";
import {
  dashboardStats,
  categoryStats,
  yearlyAcquisitionStats,
  regionalRanking,
  museumRanking,
  quickActions
} from "@/mock/data";

export default {
  name: "DashboardOverview",
  components: {
    VerticalBarChart,
    PieChartCard
  },
  data() {
    return {
      stats: dashboardStats,
      categoryStats,
      yearlyAcquisitionStats,
      regionalRanking,
      museumRanking,
      quickActions,
      regionalColumns: [
        { title: "地区", dataIndex: "region" },
        { title: "馆藏总量", dataIndex: "total" },
        { title: "同比增长", dataIndex: "growth" }
      ],
      museumColumns: [
        { title: "馆名", dataIndex: "museum" },
        { title: "在办项目", dataIndex: "projects" },
        { title: "当前借调", dataIndex: "outbound" }
      ]
    };
  },
  methods: {
    go(path) {
      this.$router.push(path);
    }
  }
};
</script>

<style scoped>
.dashboard-overview {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
}

.dashboard-summary-grid {
  margin-bottom: 0;
}

.dashboard-row {
  margin-top: 0 !important;
  margin-bottom: 0;
}

.dashboard-col {
  display: flex;
}

.dashboard-col > * {
  width: 100%;
}

.dashboard-overview :deep(.page-card) {
  margin-bottom: 0;
}

.dashboard-overview :deep(.ant-card-body) {
  height: 100%;
  padding: 18px;
}

.dashboard-overview :deep(.chart-card .ant-card-body),
.dashboard-overview :deep(.pie-card .ant-card-body) {
  padding: 16px 16px 14px;
}

.dashboard-panel {
  width: 100%;
  height: 100%;
}

.dashboard-table-card :deep(.ant-card-body) {
  display: flex;
  flex-direction: column;
}

.dashboard-table-card :deep(.ant-table-wrapper) {
  flex: 1;
}

.dashboard-summary-grid .summary-card {
  min-height: 108px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 16px;
}

.dashboard-summary-grid .summary-card .value {
  margin-top: 10px;
  font-size: 28px;
}

.dashboard-summary-grid .summary-card .meta {
  margin-top: 10px;
  line-height: 1.6;
}

.dashboard-actions-card .action-grid {
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 14px;
}

.dashboard-actions-card .action-card {
  min-height: 104px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 16px;
}

.dashboard-actions-card .action-card-desc {
  margin-top: 10px;
  line-height: 1.65;
}

@media (max-width: 768px) {
  .dashboard-overview {
    gap: 12px;
  }

  .dashboard-overview :deep(.ant-card-body) {
    padding: 14px;
  }

  .dashboard-summary-grid .summary-card,
  .dashboard-actions-card .action-card {
    min-height: auto;
  }
}
</style>
