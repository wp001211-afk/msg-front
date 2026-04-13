<template>
    <div class="compact-list-page" style="padding: 20px;">
      <PageHeaderCard
        title="高清图像档案查询"
        description="按申请单号、调用单位和归档状态检索高清图像调用档案。"
      >
        <template slot="extra">
          <a-button class="soft-action" @click="resetFilters">重置</a-button>
          <a-button class="violet-action" @click="exportMonth">生成月报</a-button>
        </template>
      </PageHeaderCard>
  
      <a-card class="page-card list-filter-card" :bordered="false">
        <a-row :gutter="16">
          <a-col :xl="6" :md="12">
            <a-input v-model="filters.requestNo" placeholder="申请单号 / 关键字" />
          </a-col>
          <a-col :xl="5" :md="12">
            <a-select v-model="filters.archiveStatus" allow-clear placeholder="归档状态" style="width: 100%">
              <a-select-option value="待归档">待归档</a-select-option>
              <a-select-option value="流转中">流转中</a-select-option>
              <a-select-option value="已归档">已归档</a-select-option>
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
        <a-table
          row-key="requestNo"
          :data-source="filteredRecords"
          :columns="columns"
          :pagination="{ pageSize: 6, showSizeChanger: true, showQuickJumper: true, showTotal: (total) => `共${total}条`, pageSizeOptions: ['6', '12', '24'] }"
        >
          <template slot="archiveStatus" slot-scope="text">
            <a-tag :color="statusColor(text)">{{ text }}</a-tag>
          </template>
          <template slot="action" slot-scope="text, record">
            <div class="table-actions">
              <a-button size="small" class="ocean-action table-button" @click="goView(record)">查看</a-button>
              <a-button size="small" class="amber-action table-button" @click="exportRecord(record)">导出</a-button>
            </div>
          </template>
        </a-table>
      </a-card>
    </div>
  </template>
  
  <script>
  import PageHeaderCard from "@/component/PageHeaderCard.vue";
  import { imageCallRequests } from "@/mock/imageCallData";
  
  export default {
    name: "ImageCallArchive",
    components: {
      PageHeaderCard
    },
    data() {
      return {
        filters: {
          requestNo: "",
          archiveStatus: undefined,
          unitName: ""
        },
        columns: [
          { title: "申请单号", dataIndex: "requestNo" },
          { title: "调用单位", dataIndex: "unitName" },
          { title: "调用部门", dataIndex: "department" },
          { title: "申请人", dataIndex: "applicant" },
          { title: "申请时间", dataIndex: "requestedAt" },
          { title: "归档状态", dataIndex: "archiveStatus", scopedSlots: { customRender: "archiveStatus" } },
          { title: "操作", key: "action", width: 180, scopedSlots: { customRender: "action" } }
        ]
      };
    },
    computed: {
      filteredRecords() {
        return imageCallRequests.filter((item) => {
          return (
            (!this.filters.requestNo || item.requestNo.includes(this.filters.requestNo) || item.reason.includes(this.filters.requestNo)) &&
            (!this.filters.archiveStatus || item.archiveStatus === this.filters.archiveStatus) &&
            (!this.filters.unitName || item.unitName.includes(this.filters.unitName))
          );
        });
      }
    },
    methods: {
      resetFilters() {
        this.filters = {
          requestNo: "",
          archiveStatus: undefined,
          unitName: ""
        };
      },
      statusColor(status) {
        return {
          待归档: "gold",
          流转中: "processing",
          已归档: "green"
        }[status] || "default";
      },
      goView(record) {
        this.$router.push({ path: "/collections/image-call-apply", query: { mode: "view", requestNo: record.requestNo, from: "archive" } });
      },
      exportRecord(record) {
        this.$message.success(`档案 ${record.requestNo} 导出任务已创建。`);
      },
      exportMonth() {
        this.$message.success("高清图像档案月报生成中。");
      }
    }
  };
  </script>
  
  <style scoped>
  .table-actions {
    display: flex;
    gap: 8px;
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
  
  .soft-action {
    color: #31567f;
    border-color: #c8d7eb;
    background: linear-gradient(135deg, #ffffff 0%, #eef5ff 100%);
  }
  </style>
  