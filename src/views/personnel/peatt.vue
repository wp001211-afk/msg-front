<template>
    <div class="compact-list-page person-access-page" style="padding: 20px;">
      <a-card class="page-card table-fill-card" :bordered="false">
        <div class="person-access-toolbar">
          <div class="person-access-toolbar__actions">
            <a-button class="ocean-action" @click="openSelectedRecord">修改附件</a-button>
          </div>
  
          <div class="person-access-toolbar__filters">
            <div class="person-access-filter">
              <span class="person-access-filter__label">单号</span>
              <a-input v-model="filters.recordNo" placeholder="请输入关键字" />
            </div>
            <div class="person-access-filter">
              <span class="person-access-filter__label">事由</span>
              <a-input v-model="filters.reason" placeholder="请输入关键字" />
            </div>
            <a-button type="primary" class="ocean-action" icon="search" @click="handleSearch">查询</a-button>
          </div>
        </div>
  
        <a-table
          :columns="columns"
          :data-source="filteredRows"
          :row-selection="rowSelection"
          :pagination="paginationConfig"
          :row-key="recordKey"
        >
          <template slot="indexCell" slot-scope="text, record, index">
            {{ index + 1 + (currentPage - 1) * pageSize }}
          </template>
          <template slot="statusCell" slot-scope="text">
            <a-tag :color="text === '已补齐' ? 'green' : 'orange'">{{ text }}</a-tag>
          </template>
        </a-table>
      </a-card>
  
      <a-modal
        :visible="modalVisible"
        title="人员进出库申请补附件"
        :width="980"
        :footer="null"
        @cancel="closeModal"
      >
        <div v-if="activeRecord" class="attachment-modal">
          <a-row :gutter="16">
            <a-col :xl="12" :md="12" :sm="24">
              <div class="field-block field-block--stack">
                <label>单号</label>
                <a-input :value="activeRecord.recordNo" disabled />
              </div>
            </a-col>
            <a-col :xl="12" :md="12" :sm="24">
              <div class="field-block field-block--stack">
                <label>入库人员</label>
                <a-input :value="activeRecord.personName" disabled />
              </div>
            </a-col>
            <a-col :xl="12" :md="12" :sm="24">
              <div class="field-block field-block--stack">
                <label>进库时间</label>
                <a-input :value="activeRecord.entryTime" disabled />
              </div>
            </a-col>
            <a-col :xl="12" :md="12" :sm="24">
              <div class="field-block field-block--stack">
                <label>离库时间</label>
                <a-input :value="activeRecord.leaveTime" disabled />
              </div>
            </a-col>
            <a-col :span="24">
              <div class="field-block field-block--stack">
                <label>事由</label>
                <a-textarea :value="activeRecord.reason" :rows="4" disabled />
              </div>
            </a-col>
            <a-col :xl="8" :md="12" :sm="24">
              <div class="field-block field-block--stack">
                <label>典藏部意见</label>
                <a-textarea :value="activeRecord.departmentOpinion" :rows="3" disabled />
              </div>
            </a-col>
            <a-col :xl="8" :md="12" :sm="24">
              <div class="field-block field-block--stack">
                <label>分管领导审批</label>
                <a-textarea :value="activeRecord.leaderApproval" :rows="3" disabled />
              </div>
            </a-col>
            <a-col :xl="8" :md="12" :sm="24">
              <div class="field-block field-block--stack">
                <label>馆长审批</label>
                <a-textarea :value="activeRecord.directorApproval" :rows="3" disabled />
              </div>
            </a-col>
          </a-row>
  
          <a-card class="page-card attachment-table-card" :bordered="false">
            <div class="attachment-toolbar">
              <div class="page-section-title">附件材料</div>
              <a-upload :show-upload-list="false" :before-upload="handleBeforeUpload">
                <a-button class="violet-action" icon="upload">上传附件</a-button>
              </a-upload>
            </div>
  
            <a-table :columns="attachmentColumns" :data-source="modalAttachments" :pagination="false" row-key="uid">
              <template slot="attachmentAction" slot-scope="text, record">
                <a class="action-link action-link--danger" @click="removeAttachment(record.uid)">删除</a>
              </template>
            </a-table>
          </a-card>
  
          <div class="attachment-modal__footer">
            <a-button class="soft-action" @click="closeModal">取消</a-button>
            <a-button type="primary" class="ocean-action" @click="saveAttachments">保存</a-button>
          </div>
        </div>
      </a-modal>
    </div>
  </template>
  
  <script>
  import { getApprovedPersonAccessApplications, savePersonAccessAttachments } from "../../mock/personnelAccessData";
  
  export default {
    name: "PersonAccessAttachments",
    data() {
      return {
        filters: {
          recordNo: "",
          reason: ""
        },
        rows: [],
        selectedRowKeys: [],
        currentPage: 1,
        pageSize: 20,
        modalVisible: false,
        activeRecord: null,
        modalAttachments: [],
        columns: [
          { title: "序", key: "index", width: 70, scopedSlots: { customRender: "indexCell" } },
          { title: "调用单号", dataIndex: "recordNo", width: 220 },
          { title: "入库人员", dataIndex: "personName", width: 140 },
          { title: "事由", dataIndex: "reason", width: 280 },
          { title: "进库时间", dataIndex: "entryTime", width: 120 },
          { title: "离库时间", dataIndex: "leaveTime", width: 120 },
          { title: "典藏部意见", dataIndex: "departmentOpinion", width: 180 },
          { title: "分管领导审批", dataIndex: "leaderApproval", width: 140 },
          { title: "馆长审批", dataIndex: "directorApproval", width: 120 },
          { title: "状态", dataIndex: "attachmentStatus", width: 110, scopedSlots: { customRender: "statusCell" } }
        ],
        attachmentColumns: [
          { title: "文件名称", dataIndex: "name" },
          { title: "附件类型", dataIndex: "type", width: 140 },
          { title: "大小", dataIndex: "size", width: 120 },
          { title: "上传时间", dataIndex: "uploadedAt", width: 180 },
          { title: "操作", key: "attachmentAction", width: 90, scopedSlots: { customRender: "attachmentAction" } }
        ]
      };
    },
    computed: {
      filteredRows() {
        return this.rows.filter((item) => {
          return this.includes(item.recordNo, this.filters.recordNo) && this.includes(item.reason, this.filters.reason);
        });
      },
      rowSelection() {
        return {
          selectedRowKeys: this.selectedRowKeys,
          onChange: (keys) => {
            this.selectedRowKeys = keys;
          }
        };
      },
      paginationConfig() {
        return {
          current: this.currentPage,
          pageSize: this.pageSize,
          total: this.filteredRows.length,
          showSizeChanger: true,
          showQuickJumper: true,
          pageSizeOptions: ["20", "50", "100"],
          showTotal: (total) => `共 ${total} 条`,
          onChange: (page, pageSize) => {
            this.currentPage = page;
            this.pageSize = pageSize;
          },
          onShowSizeChange: (page, pageSize) => {
            this.currentPage = 1;
            this.pageSize = pageSize;
          }
        };
      }
    },
    created() {
      this.loadRows();
    },
    methods: {
      loadRows() {
        this.rows = getApprovedPersonAccessApplications();
      },
      recordKey(record) {
        return record.recordNo;
      },
      includes(source, keyword) {
        return !keyword || String(source || "").toLowerCase().includes(String(keyword).toLowerCase());
      },
      handleSearch() {
        this.currentPage = 1;
        this.$message.success("已按当前条件筛选人员进出库补附件记录");
      },
      openSelectedRecord() {
        if (this.selectedRowKeys.length !== 1) {
          this.$message.warning("请选择一条审批通过的数据后再修改附件");
          return;
        }
        const record = this.rows.find((item) => item.recordNo === this.selectedRowKeys[0]);
        if (!record) {
          this.$message.warning("未找到对应的补附件记录");
          return;
        }
        this.activeRecord = { ...record };
        this.modalAttachments = (record.attachments || []).map((item) => ({ ...item }));
        this.modalVisible = true;
      },
      closeModal() {
        this.modalVisible = false;
        this.activeRecord = null;
        this.modalAttachments = [];
      },
      handleBeforeUpload(file) {
        this.modalAttachments = [
          ...this.modalAttachments,
          {
            uid: `${Date.now()}-${file.name}`,
            name: file.name,
            type: "补充附件",
            size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
            uploadedAt: new Date().toLocaleString("zh-CN", { hour12: false })
          }
        ];
        return false;
      },
      removeAttachment(uid) {
        this.modalAttachments = this.modalAttachments.filter((item) => item.uid !== uid);
      },
      saveAttachments() {
        if (!this.activeRecord) {
          return;
        }
        savePersonAccessAttachments(this.activeRecord.recordNo, this.modalAttachments);
        this.loadRows();
        this.selectedRowKeys = [];
        this.closeModal();
        this.$message.success("附件信息已更新");
      }
    }
  };
  </script>
  
  <style scoped>
  .person-access-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 12px;
  }
  
  .person-access-toolbar__actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  
  .person-access-toolbar__filters {
    display: grid;
    grid-template-columns: 280px 280px auto;
    gap: 10px;
    align-items: center;
    flex: 1;
    justify-content: end;
  }
  
  .person-access-filter {
    display: grid;
    grid-template-columns: 48px minmax(0, 1fr);
    align-items: center;
    gap: 8px;
  }
  
  .person-access-filter__label {
    color: #17365d;
    font-weight: 700;
    text-align: right;
  }
  
  .attachment-table-card {
    margin-top: 12px;
  }
  
  .attachment-toolbar {
    margin-bottom: 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  
  .attachment-modal__footer {
    margin-top: 16px;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }
  
  .action-link {
    color: var(--brand-color);
  }
  
  .action-link--danger {
    color: #ff4d6d;
  }
  
  @media (max-width: 1500px) {
    .person-access-toolbar {
      flex-direction: column;
      align-items: stretch;
    }
  
    .person-access-toolbar__filters {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  
  @media (max-width: 768px) {
    .person-access-toolbar__filters,
    .person-access-filter {
      grid-template-columns: minmax(0, 1fr);
    }
  
    .person-access-filter__label {
      text-align: left;
    }
  }
  </style>
  