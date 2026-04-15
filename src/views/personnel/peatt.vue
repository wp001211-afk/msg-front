<template>
  <div class="person-access-attachment-page">
    <el-card class="person-access-attachment-card" shadow="never">
      <div class="person-access-attachment-toolbar">
        <div class="person-access-attachment-toolbar__actions">
          <el-button type="primary" @click="openSelectedRecord">修改附件</el-button>
        </div>

        <el-form
          :inline="true"
          :model="filters"
          class="person-access-attachment-toolbar__filters"
          @submit.native.prevent
        >
          <el-form-item label="单号">
            <el-input
              v-model.trim="filters.recordNo"
              clearable
              placeholder="请输入关键字"
              @keyup.enter.native="handleSearch"
            />
          </el-form-item>

          <el-form-item label="事由">
            <el-input
              v-model.trim="filters.reason"
              clearable
              placeholder="请输入关键字"
              @keyup.enter.native="handleSearch"
            />
          </el-form-item>

          <el-form-item class="person-access-attachment-toolbar__search">
            <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table
        ref="listTable"
        :data="pagedRows"
        style="height: calc(100vh - 282px)"
        class="person-access-attachment-table"
        empty-text="暂无补附件记录"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="52" align="center" />

        <el-table-column label="序号" width="72" align="center">
          <template slot-scope="scope">
            {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
          </template>
        </el-table-column>

        <el-table-column prop="recordNo" label="调用单号" min-width="220" show-overflow-tooltip />
        <el-table-column prop="personName" label="入库人员" min-width="130" show-overflow-tooltip />
        <el-table-column prop="reason" label="事由" min-width="240" show-overflow-tooltip />
        <el-table-column prop="entryTime" label="进库时间" width="120" align="center" />
        <el-table-column prop="leaveTime" label="离库时间" width="120" align="center" />
        <el-table-column prop="departmentOpinion" label="典藏部意见" min-width="180" show-overflow-tooltip />
        <el-table-column prop="leaderApproval" label="分管领导审批" min-width="140" show-overflow-tooltip />
        <el-table-column prop="directorApproval" label="馆长审批" min-width="120" show-overflow-tooltip />
        <el-table-column label="状态" width="110" align="center">
          <template slot-scope="scope">
            <el-tag :type="scope.row.attachmentStatus === '已补齐' ? 'success' : 'warning'" effect="plain">
              {{ scope.row.attachmentStatus }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <div class="person-access-attachment-pagination">
        <el-pagination
          :current-page="currentPage"
          :page-size="pageSize"
          :page-sizes="pageSizes"
          :total="filteredRows.length"
          background
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handleCurrentChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <el-dialog
      :visible.sync="dialogVisible"
      :close-on-click-modal="false"
      custom-class="person-access-attachment-dialog"
      title="人员进出库申请补附件"
      top="36px"
      width="980px"
      @closed="resetDialog"
    >
      <div v-if="activeRecord" class="person-access-attachment-dialog__content">
        <el-form class="person-access-attachment-form" label-width="96px">
          <div class="person-access-attachment-form__grid">
            <el-form-item label="单号">
              <el-input :value="activeRecord.recordNo" disabled />
            </el-form-item>

            <el-form-item label="入库人员">
              <el-input :value="activeRecord.personName" disabled />
            </el-form-item>

            <el-form-item label="进库时间">
              <el-input :value="activeRecord.entryTime" disabled />
            </el-form-item>

            <el-form-item label="离库时间">
              <el-input :value="activeRecord.leaveTime" disabled />
            </el-form-item>
          </div>

          <el-form-item label="事由">
            <el-input :value="activeRecord.reason" :rows="4" disabled type="textarea" />
          </el-form-item>

          <div class="person-access-attachment-form__opinions">
            <el-form-item label="典藏部意见">
              <el-input :value="activeRecord.departmentOpinion" :rows="3" disabled type="textarea" />
            </el-form-item>

            <el-form-item label="分管领导审批">
              <el-input :value="activeRecord.leaderApproval" :rows="3" disabled type="textarea" />
            </el-form-item>

            <el-form-item label="馆长审批">
              <el-input :value="activeRecord.directorApproval" :rows="3" disabled type="textarea" />
            </el-form-item>
          </div>
        </el-form>

        <div class="person-access-attachment-panel">
          <div class="person-access-attachment-panel__header">
            <div class="person-access-attachment-panel__title">附件材料</div>
            <el-upload
              action="#"
              :before-upload="handleBeforeUpload"
              :show-file-list="false"
              class="person-access-attachment-upload"
            >
              <el-button type="primary" plain icon="el-icon-upload2">上传附件</el-button>
            </el-upload>
          </div>

          <el-table
            :data="modalAttachments"
            border
            class="person-access-attachment-file-table"
            empty-text="暂无附件"
          >
            <el-table-column prop="name" label="文件名称" min-width="260" show-overflow-tooltip />
            <el-table-column prop="type" label="附件类型" width="140" align="center" />
            <el-table-column prop="size" label="大小" width="120" align="center" />
            <el-table-column prop="uploadedAt" label="上传时间" width="180" align="center" />
            <el-table-column label="操作" width="90" align="center">
              <template slot-scope="scope">
                <el-button type="text" class="attachment-delete-button" @click="removeAttachment(scope.row.uid)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <div slot="footer" class="person-access-attachment-dialog__footer">
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="primary" @click="saveAttachments">保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  getApprovedPersonAccessApplications,
  savePersonAccessAttachments
} from "@/mock/personnelAccessData";

export default {
  name: "PersonAccessAttachments",
  data() {
    return {
      filters: {
        recordNo: "",
        reason: ""
      },
      rows: [],
      selectedRecordNos: [],
      currentPage: 1,
      pageSize: 20,
      pageSizes: [20, 50, 100],
      dialogVisible: false,
      activeRecord: null,
      modalAttachments: []
    };
  },
  computed: {
    filteredRows() {
      return this.rows.filter((item) => {
        return (
          this.includes(item.recordNo, this.filters.recordNo) &&
          this.includes(item.reason, this.filters.reason)
        );
      });
    },
    pagedRows() {
      const start = (this.currentPage - 1) * this.pageSize;
      return this.filteredRows.slice(start, start + this.pageSize);
    }
  },
  created() {
    this.loadRows();
  },
  methods: {
    loadRows() {
      this.rows = getApprovedPersonAccessApplications();
      this.syncCurrentPage();
    },
    includes(source, keyword) {
      return !keyword || String(source || "").toLowerCase().includes(String(keyword).toLowerCase());
    },
    syncCurrentPage() {
      const total = this.filteredRows.length;
      const maxPage = Math.max(1, Math.ceil(total / this.pageSize));
      if (this.currentPage > maxPage) {
        this.currentPage = maxPage;
      }
    },
    clearTableSelection() {
      this.selectedRecordNos = [];
      if (this.$refs.listTable) {
        this.$refs.listTable.clearSelection();
      }
    },
    handleSelectionChange(selection) {
      this.selectedRecordNos = selection.map((item) => item.recordNo);
    },
    handleSearch() {
      this.currentPage = 1;
      this.clearTableSelection();
      this.$message.success("已按当前条件筛选人员进出库补附件记录");
    },
    handleCurrentChange(page) {
      this.currentPage = page;
      this.clearTableSelection();
    },
    handleSizeChange(size) {
      this.pageSize = size;
      this.currentPage = 1;
      this.clearTableSelection();
      this.syncCurrentPage();
    },
    openSelectedRecord() {
      if (this.selectedRecordNos.length !== 1) {
        this.$message.warning("请选择一条审批通过的数据后再修改附件");
        return;
      }

      const record = this.rows.find((item) => item.recordNo === this.selectedRecordNos[0]);
      if (!record) {
        this.$message.warning("未找到对应的补附件记录");
        return;
      }

      this.activeRecord = { ...record };
      this.modalAttachments = (record.attachments || []).map((item) => ({ ...item }));
      this.dialogVisible = true;
    },
    closeDialog() {
      this.dialogVisible = false;
    },
    resetDialog() {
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
      this.currentPage = 1;
      this.loadRows();
      this.clearTableSelection();
      this.closeDialog();
      this.$message.success("附件信息已更新");
    }
  }
};
</script>

<style scoped>
.person-access-attachment-page {
  min-height: calc(100vh - 84px);
  padding: 20px;
  background: #f5f7fa;
  box-sizing: border-box;
}

.person-access-attachment-card {
  border: 1px solid #d9e1ec;
  border-radius: 8px;
  background: #ffffff;
}

.person-access-attachment-card /deep/ .el-card__body {
  padding: 18px 20px 20px;
}

.person-access-attachment-toolbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.person-access-attachment-toolbar__actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.person-access-attachment-toolbar__filters {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px 0;
  flex: 1;
  flex-wrap: wrap;
}

.person-access-attachment-toolbar__filters /deep/ .el-form-item {
  margin-bottom: 0;
  margin-left: 12px;
}

.person-access-attachment-toolbar__filters /deep/ .el-form-item__label {
  padding-right: 10px;
  color: #17365d;
  font-weight: 600;
}

.person-access-attachment-toolbar__filters /deep/ .el-input {
  width: 240px;
}

.person-access-attachment-toolbar__search {
  margin-left: 4px;
}

.person-access-attachment-table /deep/ th,
.person-access-attachment-file-table /deep/ th {
  background: #f7faff;
  color: #17365d;
}

.person-access-attachment-table /deep/ td,
.person-access-attachment-table /deep/ th,
.person-access-attachment-file-table /deep/ td,
.person-access-attachment-file-table /deep/ th {
  padding: 10px 0;
}

.person-access-attachment-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.person-access-attachment-pagination /deep/ .el-pagination {
  padding: 0;
}

.person-access-attachment-page /deep/ .person-access-attachment-dialog {
  border-radius: 8px;
  overflow: hidden;
}

.person-access-attachment-page /deep/ .person-access-attachment-dialog .el-dialog__header {
  padding: 16px 20px;
  border-bottom: 1px solid #d9e1ec;
}

.person-access-attachment-page /deep/ .person-access-attachment-dialog .el-dialog__title {
  color: #17365d;
  font-size: 18px;
  font-weight: 600;
}

.person-access-attachment-page /deep/ .person-access-attachment-dialog .el-dialog__body {
  padding: 20px 20px 12px;
}

.person-access-attachment-page /deep/ .person-access-attachment-dialog .el-dialog__footer {
  padding: 12px 20px 18px;
  border-top: 1px solid #d9e1ec;
  background: #ffffff;
}

.person-access-attachment-form /deep/ .el-form-item__label {
  color: #17365d;
  font-weight: 600;
}

.person-access-attachment-form__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 18px;
}

.person-access-attachment-form__grid /deep/ .el-form-item {
  margin-bottom: 18px;
}

.person-access-attachment-form__opinions {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0 16px;
}

.person-access-attachment-panel {
  margin-top: 12px;
  border: 1px solid #d9e1ec;
  border-radius: 8px;
  padding: 16px;
  background: #fbfdff;
}

.person-access-attachment-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.person-access-attachment-panel__title {
  color: #17365d;
  font-size: 16px;
  font-weight: 600;
}

.attachment-delete-button {
  color: #f56c6c;
}

.person-access-attachment-dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

@media (max-width: 1200px) {
  .person-access-attachment-toolbar {
    flex-direction: column;
  }

  .person-access-attachment-toolbar__filters {
    justify-content: flex-start;
  }

  .person-access-attachment-toolbar__filters /deep/ .el-form-item {
    margin-left: 0;
    margin-right: 12px;
  }

  .person-access-attachment-form__opinions {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .person-access-attachment-page {
    padding: 12px;
  }

  .person-access-attachment-card /deep/ .el-card__body {
    padding: 14px;
  }

  .person-access-attachment-toolbar__actions {
    width: 100%;
  }

  .person-access-attachment-toolbar__actions .el-button {
    flex: 1;
  }

  .person-access-attachment-toolbar__filters {
    display: block;
    width: 100%;
  }

  .person-access-attachment-toolbar__filters /deep/ .el-form-item {
    display: block;
    width: 100%;
    margin: 0 0 12px;
  }

  .person-access-attachment-toolbar__filters /deep/ .el-form-item__content,
  .person-access-attachment-toolbar__filters /deep/ .el-input {
    width: 100%;
  }

  .person-access-attachment-form__grid,
  .person-access-attachment-form__opinions {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }

  .person-access-attachment-panel__header {
    flex-direction: column;
    align-items: stretch;
  }

  .person-access-attachment-upload /deep/ .el-upload,
  .person-access-attachment-upload .el-button {
    width: 100%;
  }

  .person-access-attachment-page /deep/ .person-access-attachment-dialog {
    width: calc(100vw - 24px) !important;
    margin-top: 8vh !important;
  }
}
</style>
