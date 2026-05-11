<template>
    <div class="collection-statistics-page">
        <el-card shadow="never" class="filter-card">
            <el-form :model="filters" label-width="88px" class="page-form">
                <el-row :gutter="16">
                    <el-col :xl="12" :lg="12" :md="24" :sm="24">
                        <el-form-item label="范围">
                            <el-select v-model="filters.regions" multiple collapse-tags clearable placeholder="请选择统计范围"
                                style="width: 100%">
                                <el-option v-for="item in regionOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <!-- <el-col :xl="4" :lg="6" :md="12" :sm="24">
              <el-form-item label="藏品类别">
                <el-select v-model="filters.category" clearable placeholder="点击选择" style="width: 100%">
                  <el-option v-for="item in categoryOptions" :key="item" :label="item" :value="item" />
                </el-select>
              </el-form-item>
            </el-col> -->
                    <el-col :xl="4" :lg="6" :md="12" :sm="24">
                        <el-form-item label="创作年代">
                            <div class="range-row">
                                <el-input v-model="filters.creationYearStart" placeholder="yyyymm" />
                                <span class="range-divider">~</span>
                                <el-input v-model="filters.creationYearEnd" placeholder="yyyymm" />
                            </div>
                        </el-form-item>
                    </el-col>
                    <el-col :xl="4" :lg="6" :md="12" :sm="24">
                        <el-form-item label="来源">
                            <el-select v-model="filters.source" clearable placeholder="请选择" style="width: 100%">
                                <el-option v-for="item in sourceOptions" :key="item.value" :label="item.label"
                                    :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>

                    <el-col :xl="4" :lg="6" :md="12" :sm="24">
                        <el-form-item label="入藏日期">
                            <div class="range-row">
                                <el-input v-model="filters.storageDateStart" placeholder="yyyymm" />
                                <span class="range-divider">~</span>
                                <el-input v-model="filters.storageDateEnd" placeholder="yyyymm" />
                            </div>
                        </el-form-item>
                    </el-col>
                    <el-col :xl="4" :lg="6" :md="12" :sm="24">
                        <el-form-item label="价值级别">
                            <el-select v-model="filters.valueLevel" clearable placeholder="请选择" style="width: 100%">
                                <el-option v-for="item in valueLevelOptions" :key="item.value" :label="item.label"
                                    :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :xl="8" :lg="12" :md="24" :sm="24" class="filter-actions-col">
                        <div class="filter-actions">
                            <el-button type="primary" @click="handleSearch">查询</el-button>
                            <el-button @click="resetFilters">重置</el-button>
                            <el-button type="warning" plain @click="handlePrint">打印 / 保存统计图</el-button>
                        </div>
                    </el-col>
                </el-row>
            </el-form>
        </el-card>

        <el-card shadow="never" class="chart-card">
            <div class="chart-toolbar">
                <div class="chart-total">总数：{{ totalCount }}</div>
            </div>
            <div ref="chart" class="statistics-chart"></div>
        </el-card>
    </div>
</template>

<script>
import * as echarts from "echarts";

const statisticsDataset = [
    { label: "浙江美术馆", value: 36601, source: "捐赠", valueLevel: "一级", category: "绘画", year: "201201", storageDate: "202101" },
    { label: "叶浅予艺术馆", value: 42, source: "购买", valueLevel: "二级", category: "书法篆刻", year: "200501", storageDate: "202006" },
    { label: "中国美术学院美术馆", value: 113, source: "项目征集", valueLevel: "三级", category: "绘画", year: "201401", storageDate: "202008" },
    { label: "中国美术学院民艺博物馆", value: 743, source: "购买", valueLevel: "一级", category: "工艺美术", year: "201003", storageDate: "202003" },
    { label: "温州市美术馆", value: 1387, source: "捐赠", valueLevel: "二级", category: "摄影", year: "201112", storageDate: "202012" },
    { label: "温州市工艺美术研究院", value: 1729, source: "项目征集", valueLevel: "三级", category: "工艺美术", year: "201502", storageDate: "202104" },
    { label: "福州画院", value: 50, source: "捐赠", valueLevel: "二级", category: "绘画", year: "200801", storageDate: "201911" },
    { label: "桐乡丰子恺纪念馆", value: 212, source: "购买", valueLevel: "一级", category: "文献图片", year: "201601", storageDate: "202107" },
    { label: "绍兴鲁迅纪念馆", value: 2114, source: "项目征集", valueLevel: "一级", category: "文献图片", year: "199901", storageDate: "202009" },
    { label: "绍兴市上虞书画院", value: 728, source: "捐赠", valueLevel: "二级", category: "书法篆刻", year: "201701", storageDate: "202111" },
    { label: "绍兴市徐渭艺术馆", value: 1220, source: "购买", valueLevel: "三级", category: "绘画", year: "201301", storageDate: "202001" },
    { label: "湖州市陆俨少艺术馆", value: 248, source: "捐赠", valueLevel: "二级", category: "绘画", year: "201101", storageDate: "202010" },
    { label: "吴昌硕纪念馆", value: 227, source: "项目征集", valueLevel: "一级", category: "书法篆刻", year: "200901", storageDate: "202103" },
    { label: "衢州美术馆", value: 866, source: "捐赠", valueLevel: "三级", category: "摄影", year: "201801", storageDate: "202201" },
    { label: "金华市婺州窑博物馆", value: 388, source: "购买", valueLevel: "二级", category: "工艺美术", year: "201205", storageDate: "202009" },
    { label: "阿克苏地区文博院", value: 214, source: "项目征集", valueLevel: "一级", category: "文献图片", year: "201901", storageDate: "202204" },
    { label: "阿坝州美术馆", value: 1942, source: "捐赠", valueLevel: "一级", category: "绘画", year: "201702", storageDate: "202205" },
    { label: "四川美术馆", value: 334, source: "购买", valueLevel: "三级", category: "雕塑", year: "201001", storageDate: "202112" },
    { label: "陕西省美术博物馆", value: 19962, source: "项目征集", valueLevel: "一级", category: "绘画", year: "201601", storageDate: "202304" },
    { label: "青海美术馆", value: 240, source: "捐赠", valueLevel: "二级", category: "摄影", year: "201301", storageDate: "202210" },
    { label: "海西州文化馆", value: 5, source: "购买", valueLevel: "三级", category: "文献图片", year: "200701", storageDate: "202002" },
    { label: "上饶美术馆", value: 4919, source: "捐赠", valueLevel: "一级", category: "绘画", year: "201401", storageDate: "202303" },
    { label: "河北美术馆", value: 1967, source: "项目征集", valueLevel: "一级", category: "书法篆刻", year: "201501", storageDate: "202211" },
    { label: "江西赣州美术馆", value: 1632, source: "购买", valueLevel: "二级", category: "绘画", year: "201203", storageDate: "202109" }
];

const categoryOptions = ["绘画", "书法篆刻", "雕塑", "工艺美术", "文献图片", "摄影"];
const regionOptions = statisticsDataset.map((item) => item.label);
const barColors = ["#3c78ff", "#26c6da", "#ff9f43", "#9b6bff", "#36d399", "#ff6b81", "#4ecdc4", "#f7b731"];

function createDefaultFilters() {
    return {
        regions: regionOptions.slice(0, 12),
        category: "",
        creationYearStart: "",
        creationYearEnd: "",
        source: "",
        storageDateStart: "",
        storageDateEnd: "",
        valueLevel: ""
    };
}

export default {
    name: "CollectionStatistics",
    dicts: ['sys_collection_provenance', 'sys_value_level'],
    data() {
        return {
            chart: null,
            resizeHandler: null,
            filters: createDefaultFilters(),
            regionOptions,
            categoryOptions,
            visibleItems: statisticsDataset.slice()
        };
    },
    computed: {
        sourceOptions() {
            const dictRows = (this.dict && this.dict.type && this.dict.type.sys_collection_provenance) || [];
            return dictRows.map((item) => ({
                label: item.label,
                value: item.label
            }));
        },
        valueLevelOptions() {
            const dictRows = (this.dict && this.dict.type && this.dict.type.sys_value_level) || [];
            return dictRows.map((item) => ({
                label: item.label,
                value: item.label
            }));
        },
        totalCount() {
            return this.visibleItems.reduce((sum, item) => sum + Number(item.value || 0), 0).toLocaleString("zh-CN");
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
        resetFilters() {
            this.filters = createDefaultFilters();
            this.visibleItems = statisticsDataset.slice();
            this.renderChart();
        },
        handleSearch() {
            this.visibleItems = statisticsDataset.filter((item) => {
                const regionMatched = !this.filters.regions.length || this.filters.regions.includes(item.label);
                const categoryMatched = !this.filters.category || item.category === this.filters.category;
                const sourceMatched = !this.filters.source || item.source === this.filters.source;
                const valueLevelMatched = !this.filters.valueLevel || item.valueLevel === this.filters.valueLevel;
                const yearMatched =
                    (!this.filters.creationYearStart || item.year >= this.filters.creationYearStart) &&
                    (!this.filters.creationYearEnd || item.year <= this.filters.creationYearEnd);
                const storageDateMatched =
                    (!this.filters.storageDateStart || item.storageDate >= this.filters.storageDateStart) &&
                    (!this.filters.storageDateEnd || item.storageDate <= this.filters.storageDateEnd);

                return regionMatched && categoryMatched && sourceMatched && valueLevelMatched && yearMatched && storageDateMatched;
            });
            this.renderChart();
        },
        handlePrint() {
            this.$message.success("统计图已准备完成，可直接打印或保存。");
        },
        initChart() {
            if (!this.$refs.chart) return;
            this.chart = echarts.init(this.$refs.chart);
            this.renderChart();
        },
        renderChart() {
            if (!this.chart) return;
            const seriesData = this.visibleItems.map((item, index) => ({
                value: item.value,
                itemStyle: {
                    color: barColors[index % barColors.length]
                }
            }));
            this.chart.setOption({
                animationDuration: 900,
                grid: {
                    left: 70,
                    right: 24,
                    top: 48,
                    bottom: 130
                },
                tooltip: {
                    trigger: "axis",
                    axisPointer: {
                        type: "shadow"
                    },
                    formatter: (params) => {
                        const current = params[0];
                        return `${current.name}<br/>数量：${Number(current.value).toLocaleString("zh-CN")}`;
                    }
                },
                legend: {
                    top: 0,
                    left: 14,
                    data: ["数量"],
                    icon: "roundRect"
                },
                xAxis: {
                    type: "category",
                    data: this.visibleItems.map((item) => item.label),
                    axisLabel: {
                        interval: 0,
                        rotate: 50,
                        color: "#304156",
                        margin: 20
                    },
                    axisLine: {
                        lineStyle: {
                            color: "#d6deeb"
                        }
                    },
                    axisTick: {
                        show: false
                    }
                },
                yAxis: {
                    type: "value",
                    axisLine: { show: false },
                    axisTick: { show: false },
                    axisLabel: {
                        color: "#607086",
                        formatter: (value) => Number(value).toLocaleString("zh-CN")
                    },
                    splitLine: {
                        lineStyle: {
                            color: "#edf2f8"
                        }
                    }
                },
                dataZoom: [
                    {
                        type: "inside",
                        start: 0,
                        end: this.visibleItems.length > 8 ? 45 : 100
                    },
                    {
                        type: "slider",
                        height: 18,
                        bottom: 18,
                        borderColor: "#dde7f4",
                        fillerColor: "rgba(60,120,255,0.12)",
                        handleStyle: {
                            color: "#3c78ff"
                        }
                    }
                ],
                series: [
                    {
                        name: "数量",
                        type: "bar",
                        barWidth: 22,
                        label: {
                            show: true,
                            position: "top",
                            color: "#334155",
                            formatter: ({ value }) => Number(value).toLocaleString("zh-CN")
                        },
                        itemStyle: {
                            borderRadius: [8, 8, 0, 0]
                        },
                        data: seriesData
                    }
                ]
            });
        }
    }
};
</script>

<style scoped>
.collection-statistics-page {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.filter-card,
.chart-card {
    border: 1px solid #e9edf5;
    border-radius: 10px;
}

.page-form :deep(.el-form-item) {
    margin-bottom: 14px;
}

.range-row {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 8px;
    align-items: center;
}

.range-divider {
    color: #9aa4b2;
}

.filter-actions-col {
    display: flex;
    align-items: flex-start;
}

.filter-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    width: 100%;
}

.chart-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
}

.chart-total {
    color: #17375e;
    font-size: 14px;
    font-weight: 700;
}

.statistics-chart {
    width: 100%;
    height: 640px;
}

@media (max-width: 1200px) {
    .statistics-chart {
        height: 540px;
    }
}

@media (max-width: 768px) {
    .chart-toolbar {
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
    }

    .filter-actions {
        justify-content: flex-start;
    }

    .statistics-chart {
        height: 480px;
    }
}
</style>
