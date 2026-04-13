<template>
    <div class="compact-list-page"  style="padding: 20px;">
      <PageHeaderCard
        title="征集审核列表"
        description="集中处理征集项目审核、退回与催办，按照征集方式分支推进后续协议、证书和归档工作。"
      >
        <template slot="extra">
          <a-button class="soft-action" @click="resetFilters">重置</a-button>
          <a-button class="sunset-action" @click="exportList">导出</a-button>
          <a-button type="primary" class="ocean-action" @click="$router.push('/acquisition/create')">新增单子</a-button>
        </template>
      </PageHeaderCard>
  
      <a-row :gutter="16" class="summary-row">
        <a-col v-for="card in summaryCards" :key="card.label" :xl="6" :md="12" :xs="24">
          <a-card class="page-card summary-card" :bordered="false">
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
            <a-select v-model="filters.approvalStatus" allow-clear placeholder="审核状态" style="width: 100%">
              <a-select-option value="待审核">待审核</a-select-option>
              <a-select-option value="审核中">审核中</a-select-option>
              <a-select-option value="已通过">已通过</a-select-option>
              <a-select-option value="已退回">已退回</a-select-option>
              <a-select-option value="已归档">已归档</a-select-option>
            </a-select>
          </a-col>
          <a-col :xl="5" :md="12">
            <a-input v-model="filters.manager" placeholder="项目负责人 / 部门" />
          </a-col>
          <a-col :xl="3" :md="12">
            <a-button type="primary" block icon="search">查询</a-button>
          </a-col>
          <a-col :xl="2" :md="12">
            <a-button block class="violet-action" @click="refreshList">刷新</a-button>
          </a-col>
        </a-row>
      </a-card>
  
      <a-card class="page-card table-fill-card" :bordered="false">
        <div class="page-toolbar">
          <div class="page-toolbar-left soft-text">
            当前命中 {{ filteredProjects.length }} 条审核记录，优先处理“待审核”和“审核中”的项目。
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
              <a-button
                size="small"
                class="table-button mint-action"
                :disabled="record.approvalStatus === '已归档'"
                @click="approve(record)"
              >
                通过
              </a-button>
              <a-button
                size="small"
                class="table-button amber-action"
                :disabled="record.approvalStatus === '已归档'"
                @click="reject(record)"
              >
                退回
              </a-button>
              <a-button size="small" class="table-button violet-action" @click="remind(record)">催办</a-button>
            </div>
          </template>
        </a-table>
      </a-card>
    </div>
  </template>
  
  <script>
  import PageHeaderCard from "@/component/PageHeaderCard.vue";
  import {
    acquisitionMethodOptions,
    getAcquisitionProjects,
    saveAcquisitionProject,
    advanceAcquisitionProject,
    rejectAcquisitionProject
  } from "../../mock/acquisitionData";
  
  export default {
    name: "AcquisitionProjectApproval",
    components: {
      PageHeaderCard
    },
    data() {
      return {
        methodOptions: acquisitionMethodOptions,
        filters: {
          keyword: "",
          method: undefined,
          approvalStatus: undefined,
          manager: ""
        },
        projects: [],
        columns: [
          { title: "项目编号", dataIndex: "code", width: 170 },
          { title: "项目名称", dataIndex: "name", width: 220, scopedSlots: { customRender: "name" } },
          { title: "征集方式", dataIndex: "method", width: 110 },
          { title: "项目负责人", dataIndex: "manager", width: 110 },
          { title: "归口部门", dataIndex: "department", width: 120 },
          { title: "当前办理节点", dataIndex: "approvalNode", width: 150 },
          { title: "当前任务", dataIndex: "currentTask", width: 260 },
          { title: "审核状态", dataIndex: "approvalStatus", width: 110, scopedSlots: { customRender: "approvalStatus" } },
          { title: "归档状态", dataIndex: "archiveStatus", width: 110, scopedSlots: { customRender: "archiveStatus" } },
          { title: "最近更新", dataIndex: "updatedAt", width: 120 },
          { title: "操作", key: "action", width: 320, fixed: "right", scopedSlots: { customRender: "action" } }
        ]
      };
    },
    computed: {
      filteredProjects() {
        return this.projects.filter((item) => {
          return (
            this.includesAny([item.name, item.code], this.filters.keyword) &&
            this.equals(item.method, this.filters.method) &&
            this.equals(item.approvalStatus, this.filters.approvalStatus) &&
            this.includesAny([item.manager, item.department], this.filters.manager)
          );
        });
      },
      summaryCards() {
        return [
          { label: "待审核", value: this.projects.filter((item) => item.approvalStatus === "待审核").length, meta: "重点关注刚提交的征集申请和附件完整性。" },
          { label: "审核中", value: this.projects.filter((item) => item.approvalStatus === "审核中").length, meta: "通常处于立项、专家评估或主管审批阶段。" },
          { label: "待归档", value: this.projects.filter((item) => item.archiveStatus === "待归档").length, meta: "已通过项目仍需补齐协议、证书与签收材料。" },
          { label: "本周新增", value: this.projects.filter((item) => String(item.updatedAt).startsWith("2026-03")).slice(0, 5).length, meta: "新增单子会先进入此列表，再流转到档案管理。" }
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
          approvalStatus: undefined,
          manager: ""
        };
      },
      refreshList() {
        this.loadProjects();
        this.$message.success("审核列表已刷新");
      },
      goView(record) {
        this.$router.push({ path: "/acquisition/detail", query: { code: record.code, from: "review" } });
      },
      approve(record) {
        const next = advanceAcquisitionProject(record);
        saveAcquisitionProject(next);
        this.loadProjects();
        this.$message.success(`项目 ${record.code} 已推进到“${next.stage}”`);
      },
      reject(record) {
        const next = rejectAcquisitionProject(record);
        saveAcquisitionProject(next);
        this.loadProjects();
        this.$message.warning(`项目 ${record.code} 已退回补充材料`);
      },
      remind(record) {
        this.$message.success(`已向 ${record.manager} 发送催办提醒`);
      },
      exportList() {
        this.$message.success("征集审核列表导出任务已创建");
      }
    }
  };
  </script>
  
  <style scoped>
  .summary-row {
    margin-bottom: 16px;
  }
  
  .summary-card {
    overflow: hidden;
    border-radius: 9px;
    background:
      radial-gradient(circle at top right, rgba(96, 170, 255, 0.17), transparent 28%),
      linear-gradient(145deg, #ffffff 0%, #f6faff 100%);
  }
  
  .summary-label {
    color: #6d7f99;
    font-size: 13px;
  }
  
  .summary-value {
    margin-top: 10px;
    color: #153c69;
    font-size: 28px;
    font-weight: 700;
  }
  
  .summary-meta {
    margin-top: 8px;
    color: #7b8da8;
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
  