<template>
  <div class="person-access-attachment-page">
    <el-card class="person-access-attachment-filter-card" shadow="never">
      <el-form
        :inline="true"
        :model="filters"
        class="person-access-attachment-filter-form"
        @submit.native.prevent
      >
        <el-form-item label="单号">
          <el-input
            v-model.trim="filters.recordNo"
            clearable
            placeholder="单号 / 关键字"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="filters.attachmentStatus" clearable placeholder="状态">
            <el-option
              v-for="item in attachmentStatusOptions"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="人员">
          <el-input
            v-model.trim="filters.personName"
            clearable
            placeholder="入库人员"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>

        <el-form-item label="事由">
          <el-input
            v-model.trim="filters.reason"
            clearable
            placeholder="事由关键词"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>

        <el-form-item class="person-access-attachment-filter-form__submit">
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="person-access-attachment-table-card" shadow="never">
      <div class="person-access-attachment-table-card__toolbar">
        <div class="person-access-attachment-table-card__summary">
          当前总共 {{ filteredRows.length }} 条记录，可直接查看并维护人员进出库附件信息。
        </div>
        <el-button type="primary" icon="el-icon-folder-add" @click="openQuickEdit">修改附件</el-button>
      </div>

      <div class="person-access-attachment-table-wrap">
        <el-table
          :data="pagedRows"
          class="person-access-attachment-table"
          empty-text="暂无附件记录"
          style="height: calc(100vh - 352px)"
        >
          <el-table-column label="序号" width="72" align="center">
            <template slot-scope="scope">
              {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
            </template>
          </el-table-column>

          <el-table-column prop="recordNo" label="单号" min-width="210" show-overflow-tooltip />
          <el-table-column prop="personName" label="入库人员" min-width="120" show-overflow-tooltip />
          <el-table-column prop="entryTime" label="进库时间" width="120" align="center" />
          <el-table-column prop="leaveTime" label="离库时间" width="120" align="center" />
          <el-table-column prop="reason" label="事由" min-width="140" show-overflow-tooltip />
          <el-table-column prop="departmentOpinion" label="馆藏部意见" min-width="140" show-overflow-tooltip />
          <el-table-column prop="leaderApproval" label="分管领导审批" min-width="140" show-overflow-tooltip />
          <el-table-column prop="directorApproval" label="馆长审批" min-width="120" show-overflow-tooltip />

          <el-table-column label="状态" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="attachmentTagType(scope.row)" effect="plain">
                {{ scope.row.attachmentStatus || "--" }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="180" align="center">
            <template slot-scope="scope">
              <div class="person-access-attachment-table-actions">
                <el-button size="mini" type="primary" @click="handleView(scope.row)">查看</el-button>
                <el-button size="mini" plain type="primary" @click="openDialog(scope.row)">补附件</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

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
      title="人员进出库附件"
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
            <el-form-item label="馆藏部意见">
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
  personAccessList,
  personAccessSaveAttachments
} from "@/api/yewu/sumapi";

export default {
  name: "PersonAccessAttachments",
  data() {
    return {
      filters: {
        recordNo: "",
        attachmentStatus: "",
        personName: "",
        reason: ""
      },
      rows: [],
      currentPage: 1,
      pageSize: 20,
      pageSizes: [20, 50, 100],
      dialogVisible: false,
      activeRecord: null,
      modalAttachments: []
    };
  },
  computed: {
    attachmentStatusOptions() {
      return Array.from(new Set(this.rows.map((item) => item.attachmentStatus).filter(Boolean)));
    },
    filteredRows() {
      return this.rows.filter((item) => {
        return (
          this.includes(item.recordNo, this.filters.recordNo) &&
          this.includes(item.personName, this.filters.personName) &&
          this.includes(item.reason, this.filters.reason) &&
          this.equals(item.attachmentStatus, this.filters.attachmentStatus)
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
    async loadRows() {
      try {
        const response = await personAccessList({
          approvalStatus: "已通过"
        });
        if (response && response.rows) {
          this.rows = response.rows;
        } else {
          this.rows = [];
        }
        this.syncCurrentPage();
      } catch (error) {
        console.error("加载数据失败:", error);
        this.$message.error("加载数据失败");
        this.rows = [];
      }
    },
    includes(source, keyword) {
      return !keyword || String(source || "").toLowerCase().includes(String(keyword).toLowerCase());
    },
    equals(source, target) {
      return !target || source === target;
    },
    attachmentTagType(record) {
      return record && record.attachments && record.attachments.length ? "success" : "warning";
    },
    syncCurrentPage() {
      const total = this.filteredRows.length;
      const maxPage = Math.max(1, Math.ceil(total / this.pageSize));
      if (this.currentPage > maxPage) {
        this.currentPage = maxPage;
      }
    },
    handleSearch() {
      this.currentPage = 1;
      this.syncCurrentPage();
    },
    handleCurrentChange(page) {
      this.currentPage = page;
    },
    handleSizeChange(size) {
      this.pageSize = size;
      this.currentPage = 1;
      this.syncCurrentPage();
    },
    openQuickEdit() {
      if (!this.filteredRows.length) {
        this.$message.warning("当前没有可维护的附件记录");
        return;
      }

      if (this.filteredRows.length > 1) {
        this.$message.info("请直接点击表格中的“查看”或“补附件”进行操作");
        return;
      }

      this.openDialog(this.filteredRows[0]);
    },
    handleView(record) {
      this.openDialog(record);
    },
    openDialog(record) {
      if (!record) {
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
    async saveAttachments() {
      if (!this.activeRecord) {
        return;
      }

      try {
        await personAccessSaveAttachments({
          recordNo: this.activeRecord.recordNo,
          attachments: this.modalAttachments
        });

        this.currentPage = 1;
        await this.loadRows();
        this.closeDialog();
        this.$message.success("附件信息已更新");
      } catch (error) {
        console.error("保存附件失败:", error);
        this.$message.error("保存附件失败");
      }
    }
  }
};
</script>

<style scoped>
.person-access-attachment-page {
  min-height: calc(100vh - 84px);
  padding: 15px;
  background: #eef4fb;
  box-sizing: border-box;
}

.person-access-attachment-filter-card,
.person-access-attachment-table-card {
  border: 1px solid #d9e1ec;
  border-radius: 10px;
  background: #ffffff;
}

.person-access-attachment-filter-card {
  margin-bottom: 16px;
}

.person-access-attachment-filter-card /deep/ .el-card__body,
.person-access-attachment-table-card /deep/ .el-card__body {
  padding: 18px 20px;
}

.person-access-attachment-filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 0;
}

.person-access-attachment-filter-form /deep/ .el-form-item {
  margin-bottom: 0;
  margin-right: 14px;
}

.person-access-attachment-filter-form /deep/ .el-form-item__label {
  padding-right: 10px;
  color: #17365d;
  font-weight: 600;
}

.person-access-attachment-filter-form /deep/ .el-input,
.person-access-attachment-filter-form /deep/ .el-select {
  width: 210px;
}

.person-access-attachment-filter-form__submit {
  margin-right: 0;
}

.person-access-attachment-table-card__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.person-access-attachment-table-card__summary {
  flex: 1;
  min-width: 260px;
  color: #667085;
  line-height: 1.6;
}

.person-access-attachment-table-wrap {
  overflow-x: auto;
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

.person-access-attachment-table-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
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
  .person-access-attachment-table-card__toolbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .person-access-attachment-filter-form {
    display: block;
  }

  .person-access-attachment-form__opinions {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .person-access-attachment-page {
    padding: 12px;
  }

  .person-access-attachment-filter-card /deep/ .el-card__body,
  .person-access-attachment-table-card /deep/ .el-card__body {
    padding: 14px;
  }

  .person-access-attachment-filter-form {
    display: block;
    width: 100%;
  }

  .person-access-attachment-filter-form /deep/ .el-form-item {
    display: block;
    width: 100%;
    margin: 0 0 12px;
  }

  .person-access-attachment-filter-form /deep/ .el-form-item__content,
  .person-access-attachment-filter-form /deep/ .el-input,
  .person-access-attachment-filter-form /deep/ .el-select {
    width: 100%;
  }

  .person-access-attachment-table-actions {
    flex-direction: column;
  }

  .person-access-attachment-table-card__summary {
    min-width: 100%;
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
