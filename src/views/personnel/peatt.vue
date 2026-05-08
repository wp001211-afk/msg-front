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
                <el-button size="mini" type="primary" @click="openDialog(scope.row)">补附件</el-button>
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
              :http-request="uploadAttachmentFile"
              :show-file-list="false"
              class="person-access-attachment-upload"
            >
              <el-button type="primary" plain icon="el-icon-upload2">上传附件</el-button>
            </el-upload>
          </div>
          <div class="person-access-attachment-panel__tip">上传后点击保存，附件才会正式写入当前单据。</div>

          <el-table
            :data="modalAttachments"
            border
            class="person-access-attachment-file-table"
            empty-text="暂无附件"
          >
            <el-table-column label="状态" width="100" align="center">
              <template slot-scope="scope">
                <el-tag :type="scope.row.pending ? 'warning' : 'success'" effect="plain">
                  {{ scope.row.statusLabel }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="文件名称" min-width="240" show-overflow-tooltip />
            <el-table-column prop="type" label="附件类型" width="160" align="center" show-overflow-tooltip />
            <el-table-column prop="size" label="大小" width="120" align="center" />
            <el-table-column prop="uploadedAt" label="上传时间" width="180" align="center" />
            <el-table-column label="操作" width="120" align="center">
              <template slot-scope="scope">
                <el-button type="text" size="mini" @click="handleAttachmentPreview(scope.row)">查看</el-button>
                <el-button type="text" size="mini" class="attachment-delete-button" @click="removeAttachment(scope.row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <div slot="footer" class="person-access-attachment-dialog__footer">
        <el-button @click="closeDialog">取消</el-button>
        <el-button :loading="saveLoading" type="primary" @click="saveAttachments">保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  collectionFileDelete,
  collectionFileListUnbound,
  collectionFileUpload,
  personAccessList,
  personAccessSaveAttachments
} from "@/api/yewu/sumapi";
import {
  getCurrentUserFileQuery,
  includesText,
  normalizeCollectionFileRows,
  previewCollectionFile
} from "../common/attachmentSupplement";

const PERSON_ACCESS_ATTACHMENT_BIZ_TYPE = "rycrkfj";

function normalizeSavedAttachmentRows(rows) {
  return (rows || []).map((item) => ({
    id: item.id || null,
    uid: item.uid || "",
    sourceFileId: null,
    name: item.name || "",
    type: item.type || "",
    size: item.size || "",
    url: item.url || "",
    uploadedAt: item.uploadedAt || "",
    pending: false,
    statusLabel: "已保存"
  }));
}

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
      savedAttachments: [],
      pendingAttachments: [],
      saveLoading: false
    };
  },
  computed: {
    attachmentStatusOptions() {
      return Array.from(new Set(this.rows.map((item) => item.attachmentStatus).filter(Boolean)));
    },
    filteredRows() {
      return this.rows.filter((item) => {
        return (
          includesText(item.recordNo, this.filters.recordNo) &&
          includesText(item.personName, this.filters.personName) &&
          includesText(item.reason, this.filters.reason) &&
          (!this.filters.attachmentStatus || item.attachmentStatus === this.filters.attachmentStatus)
        );
      });
    },
    pagedRows() {
      const start = (this.currentPage - 1) * this.pageSize;
      return this.filteredRows.slice(start, start + this.pageSize);
    },
    modalAttachments() {
      return [...this.pendingAttachments, ...this.savedAttachments];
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
        this.rows = (response && response.rows) || [];
        this.syncCurrentPage();
      } catch (error) {
        this.$message.error("加载数据失败");
        this.rows = [];
      }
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
        this.$message.info("请直接点击表格中的“补附件”进行操作");
        return;
      }

      this.openDialog(this.filteredRows[0]);
    },
    async openDialog(record) {
      if (!record) {
        return;
      }

      this.activeRecord = { ...record };
      this.savedAttachments = normalizeSavedAttachmentRows(record.attachments || []);
      this.dialogVisible = true;
      await this.loadPendingAttachments();
    },
    closeDialog() {
      this.dialogVisible = false;
    },
    resetDialog() {
      this.activeRecord = null;
      this.savedAttachments = [];
      this.pendingAttachments = [];
      this.saveLoading = false;
    },
    async loadPendingAttachments() {
      const query = getCurrentUserFileQuery();
      if (!query.createPeopleId && !query.createPeopleName) {
        this.pendingAttachments = [];
        return;
      }
      try {
        const response = await collectionFileListUnbound({
          bizType: PERSON_ACCESS_ATTACHMENT_BIZ_TYPE,
          ...query
        });
        this.pendingAttachments = normalizeCollectionFileRows((response && response.data) || [], {
          pending: true,
          statusLabel: "待保存"
        }).map((item) => ({
          ...item,
          name: item.fileName,
          type: item.mimeType,
          size: item.fileSize,
          url: item.fileUrl
        }));
      } catch (error) {
        this.pendingAttachments = [];
      }
    },
    async uploadAttachmentFile(option) {
      const formData = new FormData();
      formData.append("file", option.file);
      formData.append("bizType", PERSON_ACCESS_ATTACHMENT_BIZ_TYPE);
      try {
        const response = await collectionFileUpload(formData);
        if (!response || response.code !== 200) {
          throw new Error((response && response.msg) || "附件上传失败");
        }
        this.$message.success(response.msg || "附件上传成功");
        await this.loadPendingAttachments();
        option.onSuccess(response);
      } catch (error) {
        this.$message.error(error.message || "附件上传失败");
        option.onError(error);
      }
    },
    async handleAttachmentPreview(row) {
      if (!row) {
        return;
      }
      if (!row.pending && row.url) {
        window.open(row.url, "_blank");
        return;
      }
      await previewCollectionFile(this, {
        id: row.sourceFileId || row.id,
        fileUrl: row.url,
        fileSuffix: row.fileSuffix
      });
    },
    async removeAttachment(row) {
      if (!row) {
        return;
      }

      if (!row.pending) {
        this.savedAttachments = this.savedAttachments.filter((item) => item.id !== row.id);
        return;
      }

      try {
        await this.$confirm("确定删除当前待保存附件吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        });
        await collectionFileDelete({ fileIds: [row.sourceFileId || row.id] });
        this.$message.success("附件删除成功");
        await this.loadPendingAttachments();
      } catch (error) {
        if (error !== "cancel" && error !== "close") {
          this.$message.error("附件删除失败");
        }
      }
    },
    async saveAttachments() {
      if (!this.activeRecord) {
        return;
      }

      const attachments = [
        ...this.savedAttachments.map((item) => ({
          id: item.id,
          recordNo: this.activeRecord.recordNo,
          uid: item.uid || (item.id ? String(item.id) : ""),
          name: item.name,
          type: item.type,
          size: item.size,
          url: item.url,
          uploadedAt: item.uploadedAt
        })),
        ...this.pendingAttachments.map((item) => ({
          sourceFileId: item.sourceFileId || item.id,
          recordNo: this.activeRecord.recordNo,
          uid: item.sourceFileId || item.id ? String(item.sourceFileId || item.id) : "",
          name: item.name,
          type: item.type,
          size: item.size,
          url: item.url,
          uploadedAt: item.uploadedAt
        }))
      ];

      this.saveLoading = true;
      try {
        await personAccessSaveAttachments({
          recordNo: this.activeRecord.recordNo,
          attachments
        });

        this.currentPage = 1;
        await this.loadRows();
        this.closeDialog();
        this.$message.success("附件信息已更新");
      } catch (error) {
        this.$message.error("保存附件失败");
      } finally {
        this.saveLoading = false;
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
  margin-top: 4px;
}

.person-access-attachment-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.person-access-attachment-panel__title {
  color: #17365d;
  font-size: 15px;
  font-weight: 600;
}

.person-access-attachment-panel__tip {
  margin-bottom: 10px;
  color: #8a94a6;
  font-size: 13px;
}

.attachment-delete-button {
  color: #f56c6c;
}
</style>
