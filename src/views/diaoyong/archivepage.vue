<template>
    <div class="compact-list-page" style="padding: 20px;">
      <PageHeaderCard
        title="调用档案查询"
        description="按单号、调用类型和归档进度检索历史调用档案，并可直接查看详情。"
      >
        <template slot="extra">
          <a-button class="soft-action" @click="resetFilters">重置</a-button>
          <a-button class="violet-action" @click="exportMonthReport">生成月报</a-button>
          <a-button class="sunset-action" @click="exportArchives">导出档案</a-button>
        </template>
      </PageHeaderCard>
  
      <a-row :gutter="16" class="summary-row">
        <a-col v-for="card in summaryCards" :key="card.label" :xl="6" :md="12" :xs="24">
          <a-card :bordered="false" class="page-card archive-card">
            <div class="summary-label">{{ card.label }}</div>
            <div class="summary-value">{{ card.value }}</div>
            <div class="summary-meta">{{ card.meta }}</div>
          </a-card>
        </a-col>
      </a-row>
  
      <a-card class="page-card list-filter-card" :bordered="false">
        <a-row :gutter="16">
          <a-col :xl="6" :md="12">
            <a-input v-model="filters.recordNo" placeholder="单号 / 关键字" />
          </a-col>
          <a-col :xl="5" :md="12">
            <a-select v-model="filters.loanType" allow-clear placeholder="调用类型" style="width: 100%">
              <a-select-option value="internal">馆内</a-select-option>
              <a-select-option value="external">馆外</a-select-option>
            </a-select>
          </a-col>
          <a-col :xl="5" :md="12">
            <a-select v-model="filters.archiveStatus" allow-clear placeholder="归档状态" style="width: 100%">
              <a-select-option value="pending">待归档</a-select-option>
              <a-select-option value="transferring">流转中</a-select-option>
              <a-select-option value="archived">已归档</a-select-option>
            </a-select>
          </a-col>
          <a-col :xl="5" :md="12">
            <a-input v-model="filters.unitName" placeholder="调用单位" />
          </a-col>
          <a-col :xl="3" :md="12">
            <a-button type="primary" block icon="search">查询</a-button>
          </a-col>
        </a-row>
      </a-card>
  
      <a-card class="page-card table-fill-card" :bordered="false">
        <div class="page-toolbar">
          <div class="page-toolbar-left soft-text">
            当前命中 {{ filteredRecords.length }} 条档案记录，可直接跳转查看调用详情。
          </div>
        </div>
  
        <a-table
          row-key="recordNo"
          :data-source="filteredRecords"
          :columns="columns"
          :pagination="{ pageSize: 8, showSizeChanger: true, showQuickJumper: true, showTotal: (total) => `共${total}条`, pageSizeOptions: ['8', '16', '24'] }"
          :scroll="{ x: 1680 }"
        >
          <template slot="index" slot-scope="text, record, index">
            {{ index + 1 }}
          </template>
          <template slot="loanType" slot-scope="text">
            <a-tag :color="text === 'internal' ? 'blue' : 'purple'">{{ loanTypeLabel(text) }}</a-tag>
          </template>
          <template slot="archiveStatus" slot-scope="text">
            <a-tag :color="archiveColor(text)">{{ archiveLabel(text) }}</a-tag>
          </template>
          <template slot="approvalStatus" slot-scope="text">
            <a-tag :color="approvalColor(text)">{{ approvalLabel(text) }}</a-tag>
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
  import { collectionCallRecords } from "@/mock/collectionCallRecords";
  
  export default {
    name: "CollectionCallArchive",
    components: {
      PageHeaderCard
    },
    data() {
      return {
        filters: {
          recordNo: "",
          loanType: undefined,
          archiveStatus: undefined,
          unitName: ""
        },
        columns: [
          { title: "序号", key: "index", width: 70, scopedSlots: { customRender: "index" } },
          { title: "单号", dataIndex: "recordNo", width: 190 },
          { title: "类型", dataIndex: "loanType", width: 90, scopedSlots: { customRender: "loanType" } },
          { title: "调用单位", dataIndex: "unitName", width: 190 },
          { title: "调用部门", dataIndex: "department", width: 180 },
          { title: "调用人", dataIndex: "applicant", width: 130 },
          { title: "馆内对接人", dataIndex: "internalContact", width: 140 },
          { title: "调用原因", dataIndex: "reason", width: 300 },
          { title: "调用时间", dataIndex: "loanDate", width: 120 },
          { title: "预计归还", dataIndex: "expectedReturnDate", width: 140 },
          { title: "库房管理员", dataIndex: "storeKeeper", width: 130 },
          { title: "拟定出库", dataIndex: "plannedOutDate", width: 140 },
          { title: "审核状态", dataIndex: "approvalStatus", width: 110, scopedSlots: { customRender: "approvalStatus" } },
          { title: "归档状态", dataIndex: "archiveStatus", width: 110, scopedSlots: { customRender: "archiveStatus" } },
          { title: "操作", key: "action", fixed: "right", width: 240, scopedSlots: { customRender: "action" } }
        ],
        sourceData: collectionCallRecords
      };
    },
    computed: {
      filteredRecords() {
        return this.sourceData.filter((item) => {
          return (
            this.includes(item.recordNo, this.filters.recordNo) &&
            this.includes(item.unitName, this.filters.unitName) &&
            this.equals(item.loanType, this.filters.loanType) &&
            this.equals(item.archiveStatus, this.filters.archiveStatus)
          );
        });
      },
      summaryCards() {
        return [
          { label: "已归档", value: this.sourceData.filter((item) => item.archiveStatus === "archived").length, meta: "已完成装箱、归还和归档的历史记录。" },
          { label: "待归档", value: this.sourceData.filter((item) => item.archiveStatus === "pending").length, meta: "已审批通过但仍待档案室接收归档。" },
          { label: "流转中", value: this.sourceData.filter((item) => item.archiveStatus === "transferring").length, meta: "仍在归还或交接流程中的调用单。" },
          { label: "本月导出", value: 12, meta: "含档案包、调用清单和典藏登记报表。" }
        ];
      }
    },
    methods: {
      includes(source, keyword) {
        return !keyword || String(source).toLowerCase().indexOf(String(keyword).toLowerCase()) > -1;
      },
      equals(source, target) {
        return !target || source === target;
      },
      loanTypeLabel(type) {
        return type === "internal" ? "馆内" : "馆外";
      },
      approvalLabel(status) {
        return {
          pending: "待审核",
          reviewing: "审核中",
          approved: "已通过",
          archived: "已归档"
        }[status] || status;
      },
      archiveLabel(status) {
        return {
          pending: "待归档",
          transferring: "流转中",
          archived: "已归档"
        }[status] || status;
      },
      resetFilters() {
        this.filters = {
          recordNo: "",
          loanType: undefined,
          archiveStatus: undefined,
          unitName: ""
        };
      },
      archiveColor(status) {
        return {
          pending: "gold",
          transferring: "processing",
          archived: "green"
        }[status] || "default";
      },
      approvalColor(status) {
        return {
          pending: "gold",
          reviewing: "processing",
          approved: "green",
          archived: "cyan"
        }[status] || "default";
      },
      goView(record) {
        this.$router.push({ path: "/collections/call", query: { mode: "view", record: record.recordNo, from: "archive" } });
      },
      openTrace(record) {
        this.$message.success(`已打开 ${record.recordNo} 的流转轨迹。`);
      },
      exportSingle(record) {
        this.$message.success(`已开始导出 ${record.recordNo} 的档案。`);
      },
      exportArchives() {
        this.$message.success("档案导出任务已创建。");
      },
      exportMonthReport() {
        this.$message.success("月度档案报表生成中。");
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
      radial-gradient(circle at top right, rgba(255, 149, 92, 0.18), transparent 30%),
      linear-gradient(145deg, #ffffff 0%, #fff8f3 100%);
  }
  
  .summary-label {
    color: #7e6a63;
    font-size: 13px;
  }
  
  .summary-value {
    margin-top: 14px;
    color: #76452e;
    font-size: 30px;
    font-weight: 700;
  }
  
  .summary-meta {
    margin-top: 10px;
    color: #8d7a73;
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
    color: #fff;
  }
  
  .ocean-action {
    border: 0;
    color: #fff;
    background: linear-gradient(135deg, #2f80ed 0%, #42b7ff 100%);
  }
  
  .mint-action {
    border: 0;
    color: #fff;
    background: linear-gradient(135deg, #19b47b 0%, #4fd1a1 100%);
  }
  
  .amber-action {
    border: 0;
    color: #fff;
    background: linear-gradient(135deg, #ff8a34 0%, #ffb44f 100%);
  }
  
  .violet-action {
    border: 0;
    color: #fff;
    background: linear-gradient(135deg, #6f59ff 0%, #9f7bff 100%);
  }
  
  .sunset-action {
    border: 0;
    color: #fff;
    background: linear-gradient(135deg, #ff6b6b 0%, #ff8f5a 100%);
  }
  
  .soft-action {
    color: #31567f;
    border-color: #c8d7eb;
    background: linear-gradient(135deg, #ffffff 0%, #eef5ff 100%);
  }
  </style>
  