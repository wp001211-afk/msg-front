<template>
  <div class="call-attachment-page">
    <el-card class="call-attachment-filter-card" shadow="never">
      <el-form :inline="true" :model="filters" class="call-attachment-filter-form" @submit.native.prevent>
        <el-form-item label="单号">
          <el-input
            v-model.trim="filters.recordNo"
            clearable
            placeholder="单号 / 关键字"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>

        <el-form-item label="馆内/外">
          <el-select v-model="filters.requestType" clearable placeholder="馆内/外">
            <el-option label="馆内" value="inside" />
            <el-option label="馆外" value="outside" />
          </el-select>
        </el-form-item>

        <el-form-item label="调用单位">
          <el-input
            v-model.trim="filters.callingUnit"
            clearable
            placeholder="调用单位"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>

        <el-form-item label="调用人">
          <el-input
            v-model.trim="filters.caller"
            clearable
            placeholder="调用人"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>

        <el-form-item class="call-attachment-filter-form__submit">
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="call-attachment-table-card" shadow="never">
      <div class="call-attachment-table-card__toolbar">
        <div class="call-attachment-table-card__summary">
          当前共 {{ filteredRows.length }} 条已审核调用申请，可补录附件后点击保存。
        </div>
      </div>

      <div class="call-attachment-table-wrap">
        <el-table
          v-loading="loading"
          :data="pagedRows"
          class="call-attachment-table"
          empty-text="暂无数据"
          style="height: calc(100vh - 352px)"
        >
          <el-table-column label="序号" width="72" align="center">
            <template slot-scope="scope">
              {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
            </template>
          </el-table-column>
          <el-table-column prop="recordNo" label="单号" min-width="170" show-overflow-tooltip />
          <el-table-column label="馆内/外" width="100" align="center">
            <template slot-scope="scope">
              <el-tag :type="requestTypeTagType(scope.row.requestType)" effect="plain">
                {{ requestTypeLabel(scope.row.requestType) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="callingUnit" label="调用单位" min-width="150" show-overflow-tooltip />
          <el-table-column prop="caller" label="调用人" width="100" show-overflow-tooltip />
          <el-table-column prop="handler" label="经办人" width="100" show-overflow-tooltip />
          <el-table-column prop="callTime" label="调用时间" width="120" align="center" />
          <el-table-column prop="expectedInTime" label="预计入库" width="120" align="center" />
          <el-table-column prop="selectedInventoryName" label="来源清单" min-width="180" show-overflow-tooltip />
          <el-table-column prop="reason" label="调用原因" min-width="180" show-overflow-tooltip />
          <el-table-column label="状态" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="approvalTagType(scope.row.approvalStatus)" effect="plain">
                {{ approvalStatusLabel(scope.row.approvalStatus) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" align="center" fixed="right">
            <template slot-scope="scope">
              <el-button size="mini" type="primary" @click="openDialog(scope.row)">补附件</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="call-attachment-pagination">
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
      custom-class="call-attachment-dialog"
      title="调用申请附件"
      top="4vh"
      width="1380px"
      @closed="resetDialog"
    >
      <div v-loading="dialogLoading" class="call-attachment-dialog__content">
        <div v-if="activeRecord">
          <el-form class="call-attachment-detail-form" label-width="96px">
            <div class="call-attachment-detail-form__grid">
              <el-form-item label="单号">
                <el-input :value="activeRecord.recordNo" disabled />
              </el-form-item>
              <el-form-item label="馆内/外">
                <el-input :value="requestTypeLabel(activeRecord.requestType)" disabled />
              </el-form-item>
              <el-form-item label="调用单位">
                <el-input :value="activeRecord.callingUnit" disabled />
              </el-form-item>
              <el-form-item label="调用人">
                <el-input :value="activeRecord.caller" disabled />
              </el-form-item>
              <el-form-item label="经办人">
                <el-input :value="activeRecord.handler" disabled />
              </el-form-item>
              <el-form-item label="调用时间">
                <el-input :value="activeRecord.callTime" disabled />
              </el-form-item>
              <el-form-item label="预计入库">
                <el-input :value="activeRecord.expectedInTime" disabled />
              </el-form-item>
              <el-form-item label="审批状态">
                <el-input :value="approvalStatusLabel(activeRecord.approvalStatus)" disabled />
              </el-form-item>
            </div>
            <el-form-item label="来源清单">
              <el-input :value="activeRecord.selectedInventoryName" disabled />
            </el-form-item>
            <el-form-item label="调用原因">
              <el-input :value="activeRecord.reason" :rows="3" disabled type="textarea" />
            </el-form-item>
          </el-form>

          <div class="call-attachment-block">
            <div class="call-attachment-block__header">
              <div class="call-attachment-block__title">藏品明细</div>
            </div>
            <el-table :data="detailRows" border class="call-attachment-detail-table" empty-text="暂无藏品数据">
              <el-table-column type="index" label="序号" width="60" align="center" />
              <el-table-column prop="name" label="藏品名称" min-width="180" show-overflow-tooltip />
              <el-table-column prop="category1" label="类别一级" width="110" show-overflow-tooltip />
              <el-table-column prop="category2" label="类别二级" width="110" show-overflow-tooltip />
              <el-table-column prop="category3" label="类别三级" width="110" show-overflow-tooltip />
              <el-table-column prop="year" label="创作年代" width="110" align="center" />
              <el-table-column prop="material" label="质地" width="100" show-overflow-tooltip />
              <el-table-column prop="size" label="尺寸" min-width="220" show-overflow-tooltip />
              <el-table-column prop="quantity" label="数量" width="80" align="center" />
              <el-table-column prop="code" label="藏品登记号" width="130" show-overflow-tooltip />
            </el-table>
          </div>

          <div class="call-attachment-block">
            <div class="call-attachment-block__header">
              <div class="call-attachment-block__title">附件材料</div>
              <el-upload
                :http-request="uploadAttachmentFile"
                :show-file-list="false"
                class="call-attachment-upload"
              >
                <el-button type="primary" plain icon="el-icon-upload2">上传附件</el-button>
              </el-upload>
            </div>
            <div class="call-attachment-block__tip">上传后点击保存，才会正式绑定到当前调用申请。</div>
            <el-table :data="attachmentRows" border class="call-attachment-detail-table" empty-text="暂无附件">
              <el-table-column type="index" label="序号" width="60" align="center" />
              <el-table-column label="状态" width="100" align="center">
                <template slot-scope="scope">
                  <el-tag :type="scope.row.pending ? 'warning' : 'success'" effect="plain">
                    {{ scope.row.statusLabel }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="mimeType" label="类型说明" min-width="160" show-overflow-tooltip />
              <el-table-column prop="fileName" label="文件名称" min-width="260" show-overflow-tooltip />
              <el-table-column prop="fileSuffix" label="后缀名" width="100" align="center" />
              <el-table-column prop="fileSize" label="大小" width="100" align="center" />
              <el-table-column prop="uploadedAt" label="上传时间" width="180" align="center" />
              <el-table-column label="操作" width="120" align="center">
                <template slot-scope="scope">
                  <el-button type="text" size="mini" @click="handleFilePreview(scope.row)">查看</el-button>
                  <el-button type="text" size="mini" class="danger-action" @click="handleFileDelete(scope.row)">
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>

      <div slot="footer" class="call-attachment-dialog__footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button :loading="saveLoading" type="primary" @click="saveAttachments">保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  collectionCallDetail,
  collectionCallList,
  collectionFileBind,
  collectionFileDelete,
  collectionFileList,
  collectionFileListUnbound,
  collectionFileUpload,
  inventoryDetail
} from "@/api/yewu/sumapi";
import {
  getCurrentUserFileQuery,
  includesText,
  mergeAttachmentRows,
  normalizeCollectionFileRows,
  previewCollectionFile
} from "../common/attachmentSupplement";

const CALL_ATTACHMENT_BIZ_TYPE = "cpdysq";
const APPROVED_STATUS_LIST = ["approved", "archived"];

function normalizeCallRows(rows) {
  return (rows || []).map((item) => ({
    ...item,
    id: item.id || null,
    recordNo: item.recordNo || "",
    requestType: item.requestType || "inside",
    callingUnit: item.callingUnit || "",
    caller: item.caller || "",
    handler: item.handler || "",
    callTime: item.callTime ? String(item.callTime).slice(0, 10) : "",
    expectedInTime: item.expectedInTime ? String(item.expectedInTime).slice(0, 10) : "",
    reason: item.reason || "",
    selectedInventoryName: item.selectedInventoryName || "",
    approvalStatus: item.approvalStatus || ""
  }));
}

function normalizeInventoryDetailRows(source) {
  const rows = Array.isArray(source) ? source : (source && Array.isArray(source.itemList) ? source.itemList : []);
  return rows.map((item) => {
    const detail = item.collectionDetail || item.item || item;
    return {
      id: detail.id || item.collectionDetailId || item.id || null,
      name: detail.name || detail.collectionName || "",
      category1: detail.category1 || detail.categoryLevel1 || "",
      category2: detail.category2 || detail.categoryLevel2 || "",
      category3: detail.category3 || detail.categoryLevel3 || "",
      year: detail.creationYear || detail.year || "",
      material: detail.material || "",
      size: detail.size || "",
      quantity:
        detail.actualCount ||
        detail.quantity ||
        detail.count ||
        item.actualCount ||
        item.quantity ||
        item.count ||
        1,
      code:
        detail.registerNo ||
        detail.collectionCode ||
        detail.displayCode ||
        detail.display_code ||
        detail.code ||
        ""
    };
  });
}

export default {
  name: "CollectionCallAttachments",
  data() {
    return {
      loading: false,
      dialogLoading: false,
      saveLoading: false,
      filters: {
        recordNo: "",
        requestType: "",
        callingUnit: "",
        caller: ""
      },
      rows: [],
      currentPage: 1,
      pageSize: 20,
      pageSizes: [20, 50, 100],
      dialogVisible: false,
      activeRecord: null,
      detailRows: [],
      savedFiles: [],
      pendingFiles: []
    };
  },
  computed: {
    filteredRows() {
      return this.rows.filter((item) => {
        return (
          APPROVED_STATUS_LIST.includes(item.approvalStatus) &&
          includesText(item.recordNo, this.filters.recordNo) &&
          includesText(item.callingUnit, this.filters.callingUnit) &&
          includesText(item.caller, this.filters.caller) &&
          (!this.filters.requestType || item.requestType === this.filters.requestType)
        );
      });
    },
    pagedRows() {
      const start = (this.currentPage - 1) * this.pageSize;
      return this.filteredRows.slice(start, start + this.pageSize);
    },
    attachmentRows() {
      return mergeAttachmentRows(this.savedFiles, this.pendingFiles);
    }
  },
  created() {
    this.loadRows();
  },
  methods: {
    requestTypeLabel(type) {
      return type === "outside" ? "馆外" : "馆内";
    },
    requestTypeTagType(type) {
      return type === "outside" ? "warning" : "success";
    },
    approvalStatusLabel(status) {
      return {
        draft: "草稿",
        pending: "待审核",
        reviewing: "审核中",
        approved: "已通过",
        archived: "已归档"
      }[status] || (status || "--");
    },
    approvalTagType(status) {
      return {
        draft: "info",
        pending: "warning",
        reviewing: "primary",
        approved: "success",
        archived: "success"
      }[status] || "info";
    },
    syncCurrentPage() {
      const total = this.filteredRows.length;
      const maxPage = Math.max(1, Math.ceil(total / this.pageSize));
      if (this.currentPage > maxPage) {
        this.currentPage = maxPage;
      }
    },
    async loadRows() {
      this.loading = true;
      try {
        const response = await collectionCallList({
          pageNum: 1,
          pageSize: 9999
        });
        this.rows = normalizeCallRows((response && response.rows) || []);
        this.syncCurrentPage();
      } catch (error) {
        this.rows = [];
        this.$message.error("调用申请列表加载失败");
      } finally {
        this.loading = false;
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
    async openDialog(record) {
      if (!record || !record.id) {
        this.$message.warning("调用申请不存在");
        return;
      }

      this.dialogVisible = true;
      this.dialogLoading = true;
      try {
        const response = await collectionCallDetail({ id: record.id });
        const data = (response && response.data) || {};
        this.activeRecord = {
          ...record,
          ...normalizeCallRows([data])[0]
        };
        if (data.selectedInventoryId) {
          const inventoryResponse = await inventoryDetail({ id: data.selectedInventoryId });
          this.detailRows = normalizeInventoryDetailRows((inventoryResponse && inventoryResponse.data) || inventoryResponse || {});
        } else {
          this.detailRows = [];
        }
        await Promise.all([this.loadSavedFiles(), this.loadPendingFiles()]);
      } catch (error) {
        this.$message.error("调用申请详情加载失败");
        this.dialogVisible = false;
      } finally {
        this.dialogLoading = false;
      }
    },
    resetDialog() {
      this.activeRecord = null;
      this.detailRows = [];
      this.savedFiles = [];
      this.pendingFiles = [];
      this.dialogLoading = false;
      this.saveLoading = false;
    },
    async loadSavedFiles() {
      if (!this.activeRecord || !this.activeRecord.id) {
        this.savedFiles = [];
        return;
      }
      const response = await collectionFileList({
        bizType: CALL_ATTACHMENT_BIZ_TYPE,
        bizId: String(this.activeRecord.id)
      });
      this.savedFiles = normalizeCollectionFileRows((response && response.data) || [], {
        pending: false,
        statusLabel: "已保存"
      });
    },
    async loadPendingFiles() {
      const query = getCurrentUserFileQuery();
      if (!query.createPeopleId && !query.createPeopleName) {
        this.pendingFiles = [];
        return;
      }
      const response = await collectionFileListUnbound({
        bizType: CALL_ATTACHMENT_BIZ_TYPE,
        ...query
      });
      this.pendingFiles = normalizeCollectionFileRows((response && response.data) || [], {
        pending: true,
        statusLabel: "待保存"
      });
    },
    async uploadAttachmentFile(option) {
      const formData = new FormData();
      formData.append("file", option.file);
      formData.append("bizType", CALL_ATTACHMENT_BIZ_TYPE);
      try {
        const response = await collectionFileUpload(formData);
        if (!response || response.code !== 200) {
          throw new Error((response && response.msg) || "附件上传失败");
        }
        this.$message.success(response.msg || "附件上传成功");
        await this.loadPendingFiles();
        option.onSuccess(response);
      } catch (error) {
        this.$message.error(error.message || "附件上传失败");
        option.onError(error);
      }
    },
    async handleFilePreview(row) {
      await previewCollectionFile(this, row);
    },
    async handleFileDelete(row) {
      if (!row || !row.id) {
        this.$message.warning("附件不存在");
        return;
      }
      try {
        await this.$confirm("确定删除当前附件吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        });
        await collectionFileDelete({ fileIds: [row.id] });
        this.$message.success("附件删除成功");
        if (row.pending) {
          await this.loadPendingFiles();
        } else {
          await this.loadSavedFiles();
        }
      } catch (error) {
        if (error !== "cancel" && error !== "close") {
          this.$message.error("附件删除失败");
        }
      }
    },
    async saveAttachments() {
      if (!this.activeRecord || !this.activeRecord.id) {
        return;
      }
      const fileIds = this.pendingFiles.map((item) => item.id).filter(Boolean);
      if (!fileIds.length) {
        this.$message.info("当前没有待保存的附件");
        return;
      }

      this.saveLoading = true;
      try {
        await collectionFileBind({
          bizType: CALL_ATTACHMENT_BIZ_TYPE,
          bizId: String(this.activeRecord.id),
          fileIds
        });
        await Promise.all([this.loadSavedFiles(), this.loadPendingFiles(), this.loadRows()]);
        this.$message.success("附件保存成功");
      } catch (error) {
        this.$message.error("附件保存失败");
      } finally {
        this.saveLoading = false;
      }
    }
  }
};
</script>

<style scoped>
.call-attachment-page {
  min-height: calc(100vh - 84px);
  padding: 15px;
  background: #eef4fb;
  box-sizing: border-box;
}

.call-attachment-filter-card,
.call-attachment-table-card {
  border: 1px solid #d9e1ec;
  border-radius: 10px;
  background: #ffffff;
}

.call-attachment-filter-card {
  margin-bottom: 16px;
}

.call-attachment-filter-card /deep/ .el-card__body,
.call-attachment-table-card /deep/ .el-card__body {
  padding: 18px 20px;
}

.call-attachment-filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 0;
}

.call-attachment-filter-form /deep/ .el-form-item {
  margin-bottom: 0;
  margin-right: 14px;
}

.call-attachment-filter-form /deep/ .el-form-item__label {
  padding-right: 10px;
  color: #17365d;
  font-weight: 600;
}

.call-attachment-filter-form /deep/ .el-input,
.call-attachment-filter-form /deep/ .el-select {
  width: 210px;
}

.call-attachment-table-card__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.call-attachment-table-card__summary {
  flex: 1;
  min-width: 260px;
  color: #667085;
  line-height: 1.6;
}

.call-attachment-table-wrap {
  overflow-x: auto;
}

.call-attachment-table /deep/ th,
.call-attachment-detail-table /deep/ th {
  background: #f7faff;
  color: #17365d;
}

.call-attachment-table /deep/ td,
.call-attachment-table /deep/ th,
.call-attachment-detail-table /deep/ td,
.call-attachment-detail-table /deep/ th {
  padding: 10px 0;
}

.call-attachment-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.call-attachment-pagination /deep/ .el-pagination {
  padding: 0;
}

.call-attachment-page /deep/ .call-attachment-dialog {
  border-radius: 8px;
  overflow: hidden;
}

.call-attachment-page /deep/ .call-attachment-dialog .el-dialog__header {
  padding: 16px 20px;
  border-bottom: 1px solid #d9e1ec;
}

.call-attachment-page /deep/ .call-attachment-dialog .el-dialog__title {
  color: #17365d;
  font-size: 18px;
  font-weight: 600;
}

.call-attachment-page /deep/ .call-attachment-dialog .el-dialog__body {
  padding: 20px 20px 12px;
}

.call-attachment-page /deep/ .call-attachment-dialog .el-dialog__footer {
  padding: 12px 20px 18px;
  border-top: 1px solid #d9e1ec;
  background: #ffffff;
}

.call-attachment-detail-form /deep/ .el-form-item__label {
  color: #17365d;
  font-weight: 600;
}

.call-attachment-detail-form__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0 18px;
}

.call-attachment-block {
  margin-top: 18px;
}

.call-attachment-block__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.call-attachment-block__title {
  color: #17365d;
  font-size: 15px;
  font-weight: 600;
}

.call-attachment-block__tip {
  margin-bottom: 10px;
  color: #8a94a6;
  font-size: 13px;
}

.danger-action {
  color: #f56c6c;
}

@media (max-width: 1440px) {
  .call-attachment-detail-form__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
