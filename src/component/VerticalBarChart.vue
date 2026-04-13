<template>
  <a-card class="page-card chart-card" :bordered="false">
    <div class="chart-head">
      <div>
        <div class="chart-title">{{ title }}</div>
        <div v-if="subtitle" class="chart-subtitle">{{ subtitle }}</div>
      </div>
      <div class="chart-unit">{{ unit }}</div>
    </div>

    <div ref="chart" class="echarts-bar"></div>
  </a-card>
</template>

<script>
import * as echarts from "echarts";

const BAR_COLORS = [
  ["#4f6fe8", "#6b88f2"],
  ["#5475eb", "#7694ff"],
  ["#4d6be0", "#6f8cf4"],
  ["#5778ef", "#7f9cff"]
];

export default {
  name: "VerticalBarChart",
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

      const seriesData = this.items.map((item, index) => {
        const colors = BAR_COLORS[index % BAR_COLORS.length];
        return {
          value: Number(item.value) || 0,
          itemStyle: {
            borderRadius: [6, 6, 0, 0],
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: colors[1] },
              { offset: 1, color: colors[0] }
            ]),
            shadowBlur: 18,
            shadowColor: `${colors[0]}33`,
            shadowOffsetY: 8
          }
        };
      });

      this.chart.setOption(
        {
          animationDuration: 700,
          animationEasing: "cubicOut",
          grid: {
            left: 72,
            right: 14,
            top: 18,
            bottom: 54
          },
          tooltip: {
            trigger: "axis",
            axisPointer: {
              type: "shadow",
              shadowStyle: {
                color: "rgba(79, 111, 232, 0.08)"
              }
            },
            backgroundColor: "rgba(18, 31, 51, 0.92)",
            borderWidth: 0,
            textStyle: {
              color: "#ffffff"
            },
            formatter: (params) => {
              const current = params[0] || {};
              return `${current.name}<br/>${this.unit}：${this.formatValue(current.value)}`;
            }
          },
          xAxis: {
            type: "category",
            data: this.items.map((item) => item.label),
            axisLine: {
              lineStyle: {
                color: "rgba(132, 154, 184, 0.82)"
              }
            },
            axisTick: {
              show: false
            },
            axisLabel: {
              color: "#2d3a4b",
              fontSize: 12,
              interval: 0
            }
          },
          yAxis: {
            type: "value",
            splitNumber: 5,
            axisLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            axisLabel: {
              color: "#7b8ca3",
              fontSize: 12,
              formatter: (value) => this.formatValue(value)
            },
            splitLine: {
              lineStyle: {
                color: "rgba(204, 214, 229, 0.72)"
              }
            }
          },
          series: [
            {
              type: "bar",
              data: seriesData,
              barWidth: 42,
              emphasis: {
                focus: "series"
              }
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
.chart-card {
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

.echarts-bar {
  min-height: 330px;
  width: 100%;
}

@media (max-width: 768px) {
  .echarts-bar {
    min-height: 300px;
  }
}
</style>
