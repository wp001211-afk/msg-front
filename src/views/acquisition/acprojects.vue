<template>
    <div class="compact-list-page"  style="padding: 20px;">
      <PageHeaderCard
        title="征集项目档案"
        description="统一查看征集项目归档状态、入库安排和材料完整度，已归档项目可直接进入详情查看全过程数据。"
      >
        <template slot="extra">
          <a-button class="soft-action" @click="resetFilters">重置</a-button>
          <a-button class="violet-action" @click="exportArchives">导出档案</a-button>
          <a-button type="primary" class="ocean-action" @click="$router.push('/acquisition/create')">新增单子</a-button>
        </template>
      </PageHeaderCard>
  
      <a-row :gutter="16" class="summary-row">
        <a-col v-for="card in summaryCards" :key="card.label" :xl="6" :md="12" :xs="24">
          <a-card class="page-card archive-card" :bordered="false">
            <div class="summary-label">{{ card.label }}</div>
            <div class="summary-value">{{ card.value }}</div>
            <div class="summary-meta">{{ card.meta }}</div>
          </a-card>
        </a-col>
      </a-row>
  
      <a-card class="page-card list-filter-card" :bordered="false">
        <a-row :gutter="16">
          <a-col :xl="6" :md="12">
            <a-input v-model="filters.keyword" placeholder="项目名称 / 项目编号" />
          </a-col>
          <a-col :xl="4" :md="12">
            <a-select v-model="filters.method" allow-clear placeholder="征集方式" style="width: 100%">
              <a-select-option v-for="item in methodOptions" :key="item" :value="item">{{ item }}</a-select-option>
            </a-select>
          </a-col>
          <a-col :xl="4" :md="12">
            <a-select v-model="filters.archiveStatus" allow-clear placeholder="归档状态" style="width: 100%">
              <a-select-option value="未归档">未归档</a-select-option>
              <a-select-option value="整理中">整理中</a-select-option>
              <a-select-option value="待归档">待归档</a-select-option>
              <a-select-option value="已归档">已归档</a-select-option>
            </a-select>
          </a-col>
          <a-col :xl="5" :md="12">
            <a-input v-model="filters.manager" placeholder="项目负责人 / 库房管理员" />
          </a-col>
          <a-col :xl="3" :md="12">
            <a-button type="primary" block icon="search">查询</a-button>
          </a-col>
          <a-col :xl="2" :md="12">
            <a-button block class="sunset-action" @click="refreshList">刷新</a-button>
          </a-col>
        </a-row>
      </a-card>
  
      <a-card class="page-card table-fill-card" :bordered="false">
        <div class="page-toolbar">
          <div class="page-toolbar-left soft-text">
            当前命中 {{ filteredProjects.length }} 条征集档案记录，可从档案页直接查看项目详情与材料清单。
          </div>
        </div>
  
        <a-table
          row-key="code"
          :data-source="filteredProjects"
          :columns="columns"
          :pagination="{ pageSize: 8, showSizeChanger: true, showQuickJumper: true, showTotal: (total) => `共${total}条`, pageSizeOptions: ['8', '16', '24'] }"
          :scroll="{ x: 1600 }"
        >
          <template slot="name" slot-scope="text, record">
            <a @click="goView(record)">{{ text }}</a>
          </template>
          <template slot="approvalStatus" slot-scope="text">
            <a-tag :color="approvalColor(text)">{{ text }}</a-tag>
          </template>
          <template slot="archiveStatus" slot-scope="text">
            <a-tag :color="archiveColor(text)">{{ text }}</a-tag>
          </template>
          <template slot="action" slot-scope="text, record">
            <div class="table-actions">
              <a-button size="small" class="table-button ocean-action" @click="goView(record)">查看</a-button>
              <a-button size="small" class="table-button mint-action" @click="openTrace(record)">轨迹</a-button>
              <a-button size="small" class="table-button amber-action" @click="exportSingle(record)">导出</a-button>
            </div>
          </template>
        </a-table>
      </a-card>
    </div>
  </template>
  
  <script>
  import PageHeaderCard from "@/component/PageHeaderCard.vue";
  import { acquisitionMethodOptions, getAcquisitionProjects } from "@/mock/acquisitionData";
  
  export default {
    name: "AcquisitionProjectList",
    components: {
      PageHeaderCard
    },
    data() {
      return {
        methodOptions: acquisitionMethodOptions,
        filters: {
          keyword: "",
          method: undefined,
          archiveStatus: undefined,
          manager: ""
        },
        projects: [],
        columns: [
          { title: "项目编号", dataIndex: "code", width: 170 },
          { title: "项目名称", dataIndex: "name", width: 220, scopedSlots: { customRender: "name" } },
          { title: "征集方式", dataIndex: "method", width: 110 },
          { title: "项目负责人", dataIndex: "manager", width: 110 },
          { title: "库房管理员", dataIndex: "storageManager", width: 120 },
          { title: "当前阶段", dataIndex: "stage", width: 150 },
          { title: "审核状态", dataIndex: "approvalStatus", width: 110, scopedSlots: { customRender: "approvalStatus" } },
          { title: "归档状态", dataIndex: "archiveStatus", width: 110, scopedSlots: { customRender: "archiveStatus" } },
          { title: "预计入库时间", dataIndex: "expectedStorageAt", width: 120 },
          { title: "最近更新", dataIndex: "updatedAt", width: 120 },
          { title: "操作", key: "action", width: 240, fixed: "right", scopedSlots: { customRender: "action" } }
        ]
      };
    },
    computed: {
      filteredProjects() {
        return this.projects.filter((item) => {
          return (
            this.includesAny([item.name, item.code], this.filters.keyword) &&
            this.equals(item.method, this.filters.method) &&
            this.equals(item.archiveStatus, this.filters.archiveStatus) &&
            this.includesAny([item.manager, item.storageManager], this.filters.manager)
          );
        });
      },
      summaryCards() {
        return [
          { label: "已归档", value: this.projects.filter((item) => item.archiveStatus === "已归档").length, meta: "纸质档案与电子档案均已完成移交。" },
          { label: "待归档", value: this.projects.filter((item) => item.archiveStatus === "待归档").length, meta: "通常处于协议、证书或签收材料补录阶段。" },
          { label: "整理中", value: this.projects.filter((item) => item.archiveStatus === "整理中").length, meta: "项目仍在审批链路中，档案尚未完整。" },
          { label: "待通知入库", value: this.projects.filter((item) => item.stage === "通知库房管理员").length, meta: "项目已接近完成，可通知库房管理员安排接收。" }
        ];
      }
    },
    created() {
      this.loadProjects();
    },
    methods: {
      loadProjects() {
        this.projects = getAcquisitionProjects();
      },
      includes(source, keyword) {
        return !keyword || String(source).toLowerCase().indexOf(String(keyword).toLowerCase()) > -1;
      },
      includesAny(sources, keyword) {
        return !keyword || sources.some((item) => this.includes(item, keyword));
      },
      equals(source, target) {
        return !target || source === target;
      },
      approvalColor(status) {
        return {
          待审核: "gold",
          审核中: "processing",
          已通过: "green",
          已退回: "red",
          已归档: "cyan",
          草稿: "default"
        }[status] || "default";
      },
      archiveColor(status) {
        return {
          未归档: "default",
          整理中: "processing",
          待归档: "gold",
          已归档: "green"
        }[status] || "default";
      },
      resetFilters() {
        this.filters = {
          keyword: "",
          method: undefined,
          archiveStatus: undefined,
          manager: ""
        };
      },
      refreshList() {
        this.loadProjects();
        this.$message.success("征集档案列表已刷新");
      },
      goView(record) {
        this.$router.push({ path: "/acquisition/detail", query: { code: record.code, from: "archive" } });
      },
      openTrace(record) {
        this.$message.success(`已打开 ${record.code} 的流转轨迹概览`);
      },
      exportSingle(record) {
        this.$message.success(`已开始导出 ${record.code} 的项目档案`);
      },
      exportArchives() {
        this.$message.success("征集档案导出任务已创建");
      }
    }
  };
  </script>
  
  <style scoped>
  .summary-row {
    margin-bottom: 16px;
  }
  
  .archive-card {
    overflow: hidden;
    border-radius: 9px;
    background:
      radial-gradient(circle at top right, rgba(255, 171, 64, 0.16), transparent 28%),
      linear-gradient(145deg, #ffffff 0%, #fff9f3 100%);
  }
  
  .summary-label {
    color: #7b6d64;
    font-size: 13px;
  }
  
  .summary-value {
    margin-top: 10px;
    color: #76432c;
    font-size: 28px;
    font-weight: 700;
  }
  
  .summary-meta {
    margin-top: 8px;
    color: #8b7a70;
    line-height: 1.6;
  }
  
  .table-actions {
    display: flex;
    gap: 8px;
    flex-wrap: nowrap;
    white-space: nowrap;
  }
  
  .table-button {
    border: 0;
  }
  </style>
  