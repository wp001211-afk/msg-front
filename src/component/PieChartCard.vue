<template>
  <a-card class="page-card pie-card" :bordered="false">
    <div class="chart-head">
      <div>
        <div class="chart-title">{{ title }}</div>
        <div v-if="subtitle" class="chart-subtitle">{{ subtitle }}</div>
      </div>
      <div class="chart-unit">{{ unit }}</div>
    </div>

    <div class="pie-layout">
      <div class="pie-visual">
        <div ref="chart" class="echarts-pie"></div>
      </div>

      <div class="pie-legend">
        <div v-for="item in legendItems" :key="item.label" class="pie-legend__item">
          <span class="pie-legend__dot" :style="{ background: item.color }"></span>
          <div class="pie-legend__main">
            <div class="pie-legend__name">{{ item.label }}</div>
            <div class="pie-legend__percent">{{ item.percent }}%</div>
          </div>
          <div class="pie-legend__value">{{ formatValue(item.value) }}</div>
        </div>
      </div>
    </div>
  </a-card>
</template>

<script>
import * as echarts from "echarts";

const PIE_COLORS = ["#4f8cff", "#00b894", "#ff8a34", "#8b5cf6", "#ef476f", "#14b8a6", "#f59e0b", "#7c83fd"];

export default {
  name: "PieChartCard",
  props: {
    title: {
      type: String,
      required: true
    },
    subtitle: {
      type: String,
      default: ""
    },
    items: {
      type: Array,
      default: () => []
    },
    unit: {
      type: String,
      default: "\u6570\u91cf"
    }
  },
  data() {
    return {
      chart: null,
      resizeHandler: null
    };
  },
  computed: {
    total() {
      return this.items.reduce((sum, item) => sum + (Number(item.value) || 0), 0);
    },
    legendItems() {
      return this.items.map((item, index) => {
        const value = Number(item.value) || 0;
        const percent = this.total ? ((value / this.total) * 100).toFixed(value >= 100 ? 0 : 1) : "0";
        return Object.assign({}, item, {
          color: PIE_COLORS[index % PIE_COLORS.length],
          percent
        });
      });
    }
  },
  watch: {
    items: {
      deep: true,
      handler() {
        this.renderChart();
      }
    }
  },
  mounted() {
    this.initChart();
    this.resizeHandler = () => {
      if (this.chart) {
        this.chart.resize();
      }
    };
    window.addEventListener("resize", this.resizeHandler);
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.resizeHandler);
    if (this.chart) {
      this.chart.dispose();
      this.chart = null;
    }
  },
  methods: {
    initChart() {
      if (!this.$refs.chart) {
        return;
      }
      this.chart = echarts.init(this.$refs.chart);
      this.renderChart();
    },
    renderChart() {
      if (!this.chart) {
        return;
      }

      this.chart.setOption(
        {
          animationDuration: 700,
          animationEasing: "cubicOut",
          tooltip: {
            trigger: "item",
            backgroundColor: "rgba(18, 31, 51, 0.92)",
            borderWidth: 0,
            textStyle: {
              color: "#ffffff"
            },
            formatter: (params) => {
              return `${params.name}<br/>${this.unit}：${this.formatValue(params.value)}<br/>占比：${params.percent}%`;
            }
          },
          color: PIE_COLORS,
          graphic: [
            {
              type: "text",
              left: "center",
              top: "43%",
              style: {
                text: "\u603b\u91cf",
                fill: "#73849a",
                fontSize: 12,
                fontWeight: 500
              }
            },
            {
              type: "text",
              left: "center",
              top: "54%",
              style: {
                text: this.formatValue(this.total),
                fill: "#17375e",
                fontSize: 28,
                fontWeight: 700
              }
            }
          ],
          series: [
            {
              type: "pie",
              radius: ["58%", "78%"],
              center: ["50%", "50%"],
              avoidLabelOverlap: true,
              label: {
                show: false
              },
              labelLine: {
                show: false
              },
              itemStyle: {
                borderColor: "#ffffff",
                borderWidth: 2
              },
              emphasis: {
                scale: true,
                scaleSize: 6
              },
              data: this.legendItems.map((item) => ({
                name: item.label,
                value: Number(item.value) || 0
              }))
            }
          ]
        },
        true
      );
    },
    formatValue(value) {
      return Number(value || 0).toLocaleString("zh-CN");
    }
  }
};
</script>

<style scoped>
.pie-card {
  overflow: hidden;
  min-height: 420px;
}

.chart-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 18px;
}

.chart-title {
  font-size: 16px;
  font-weight: 700;
  color: #17375e;
}

.chart-subtitle {
  margin-top: 6px;
  color: #73849a;
  font-size: 12px;
}

.chart-unit {
  padding: 6px 10px;
  border-radius: 999px;
  color: #31567f;
  font-size: 12px;
  font-weight: 700;
  background: linear-gradient(135deg, #eef5ff 0%, #ffffff 100%);
}

.pie-layout {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 16px;
  align-items: center;
  min-height: 330px;
}

.pie-visual {
  display: flex;
  justify-content: center;
}

.echarts-pie {
  width: 190px;
  height: 190px;
}

.pie-legend {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  align-content: start;
}

.pie-legend__item {
  display: grid;
  grid-template-columns: 12px minmax(0, 1fr) auto;
  gap: 10px;
  align-items: center;
  min-height: 68px;
  padding: 10px 12px;
  border-radius: 10px;
  background: linear-gradient(135deg, #ffffff 0%, #f7fbff 100%);
  box-shadow: inset 0 0 0 1px rgba(228, 235, 244, 0.9);
}

.pie-legend__dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.pie-legend__name {
  color: #2d3a4b;
  font-size: 13px;
  font-weight: 600;
}

.pie-legend__percent {
  margin-top: 4px;
  color: #73849a;
  font-size: 12px;
}

.pie-legend__value {
  color: #17375e;
  font-weight: 700;
}

@media (max-width: 1200px) {
  .pie-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .pie-legend {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .pie-legend {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
