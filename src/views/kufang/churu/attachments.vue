<template>
  <div class="storage-attachment-page">
    <el-card class="storage-attachment-filter-card" shadow="never">
      <el-form :inline="true" :model="filters" class="storage-attachment-filter-form" @submit.native.prevent>
        <el-form-item label="单号">
          <el-input
            v-model.trim="filters.number"
            clearable
            placeholder="单号 / 关键字"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="filters.type" clearable placeholder="类型">
            <el-option label="调用" value="调用" />
            <el-option label="修复" value="修复" />
          </el-select>
        </el-form-item>
        <el-form-item label="接收单位">
          <el-input
            v-model.trim="filters.receiveOrg"
            clearable
            placeholder="接收单位"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>
        <el-form-item class="storage-attachment-filter-form__submit">
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="storage-attachment-table-card" shadow="never">
      <div class="storage-attachment-table-card__toolbar">
        <div class="storage-attachment-table-card__summary">
          当前共 {{ filteredRows.length }} 条已审核出库记录，可补录交接表和现状描述表附件。
        </div>
      </div>

      <div class="storage-attachment-table-wrap">
        <el-table
          v-loading="loading"
          :data="pagedRows"
          class="storage-attachment-table"
          empty-text="暂无数据"
          style="height: calc(100vh - 352px)"
        >
          <el-table-column label="序号" width="72" align="center">
            <template slot-scope="scope">
              {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
            </template>
          </el-table-column>
          <el-table-column prop="number" label="单号" min-width="180" show-overflow-tooltip />
          <el-table-column label="类型" width="90" align="center">
            <template slot-scope="scope">
              <el-tag :type="typeTagType(scope.row.type)" effect="plain">{{ scope.row.type || "--" }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="transferOrg" label="移交单位" min-width="130" show-overflow-tooltip />
          <el-table-column prop="receiveOrg" label="接收单位" min-width="130" show-overflow-tooltip />
          <el-table-column prop="receivePerson" label="接收人" width="100" show-overflow-tooltip />
          <el-table-column prop="transferPerson" label="经办人" width="100" show-overflow-tooltip />
          <el-table-column prop="outDate" label="出库时间" width="120" align="center" />
          <el-table-column prop="reason" label="出库原因" min-width="180" show-overflow-tooltip />
          <el-table-column label="状态" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="statusTagType(scope.row.status)" effect="plain">{{ scope.row.status || "--" }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" align="center" fixed="right">
            <template slot-scope="scope">
              <el-button size="mini" type="primary" @click="openDialog(scope.row)">补附件</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="storage-attachment-pagination">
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
      custom-class="storage-attachment-dialog"
      title="藏品出库补附件"
      top="4vh"
      width="1380px"
      @closed="resetDialog"
    >
      <div v-loading="dialogLoading" class="storage-attachment-dialog__content">
        <div v-if="dialogForm.id">
          <el-form class="storage-attachment-detail-form" label-width="96px">
            <div class="storage-attachment-detail-form__grid">
              <el-form-item label="出库单号">
                <el-input :value="dialogForm.number" disabled />
              </el-form-item>
              <el-form-item label="类型">
                <el-input :value="dialogForm.type" disabled />
              </el-form-item>
              <el-form-item label="移交单位">
                <el-input :value="dialogForm.transferOrg" disabled />
              </el-form-item>
              <el-form-item label="移交人">
                <el-input :value="dialogForm.transferPerson" disabled />
              </el-form-item>
              <el-form-item label="接收单位">
                <el-input :value="dialogForm.receiveOrg" disabled />
              </el-form-item>
              <el-form-item label="接收人">
                <el-input :value="dialogForm.receivePerson" disabled />
              </el-form-item>
              <el-form-item label="出库时间">
                <el-input :value="dialogForm.outDate" disabled />
              </el-form-item>
              <el-form-item label="预计入库">
                <el-input :value="dialogForm.inDate" disabled />
              </el-form-item>
            </div>
            <el-form-item label="出库原因">
              <el-input :value="dialogForm.reason" :rows="3" disabled type="textarea" />
            </el-form-item>
            <el-form-item label="备注">
              <el-input :value="dialogForm.remark" :rows="2" disabled type="textarea" />
            </el-form-item>
          </el-form>

          <div class="storage-attachment-block">
            <div class="storage-attachment-block__header">
              <div class="storage-attachment-block__title">出库单明细</div>
            </div>
            <el-table :data="dialogDetails" border class="storage-attachment-detail-table" empty-text="暂无明细数据">
              <el-table-column type="index" label="序号" width="60" align="center" />
              <el-table-column prop="name" label="藏品名称" min-width="160" show-overflow-tooltip />
              <el-table-column prop="year" label="创作年代" width="110" align="center" />
              <el-table-column prop="size" label="尺寸" min-width="220" show-overflow-tooltip />
              <el-table-column prop="quantity" label="数量" width="80" align="center" />
              <el-table-column prop="code" label="藏品登记号" width="130" show-overflow-tooltip />
              <el-table-column prop="form" label="形态形制" width="110" show-overflow-tooltip />
              <el-table-column prop="statusNote" label="现状备注" min-width="120" show-overflow-tooltip />
              <el-table-column prop="storageArea" label="库存区域" width="120" show-overflow-tooltip />
            </el-table>
          </div>

          <div class="storage-attachment-block">
            <div class="storage-attachment-block__header">
              <div class="storage-attachment-block__title">藏品出库交接表</div>
              <el-upload :http-request="uploadTransferFile" :show-file-list="false">
                <el-button type="primary" plain icon="el-icon-upload2">上传交接表</el-button>
              </el-upload>
            </div>
            <div class="storage-attachment-block__tip">上传后点击保存，附件才会正式绑定到当前出库单。</div>
            <el-table :data="transferAttachmentRows" border class="storage-attachment-detail-table" empty-text="暂无附件">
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
                  <el-button type="text" size="mini" class="danger-action" @click="handleTransferDelete(scope.row)">
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <div class="storage-attachment-block">
            <div class="storage-attachment-block__header">
              <div class="storage-attachment-block__title">重要藏品交接现状描述表</div>
              <el-upload :http-request="uploadConditionFile" :show-file-list="false">
                <el-button type="primary" plain icon="el-icon-upload2">上传现状描述表</el-button>
              </el-upload>
            </div>
            <div class="storage-attachment-block__tip">已兼容展示历史 `cpzyjj` / `cpzzjj` 附件，本次新增按当前页面统一保存。</div>
            <el-table :data="conditionAttachmentRows" border class="storage-attachment-detail-table" empty-text="暂无附件">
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
                  <el-button type="text" size="mini" class="danger-action" @click="handleConditionDelete(scope.row)">
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>

      <div slot="footer" class="storage-attachment-dialog__footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button :loading="saveLoading" type="primary" @click="saveAttachments">保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  collectionFileBind,
  collectionFileDelete,
  collectionFileList,
  collectionFileListUnbound,
  collectionFileUpload,
  storageMovementDetail,
  storageMovementList
} from "@/api/yewu/sumapi";
import {
  createOutboundDialogForm,
  mapMovementToOutboundForm,
  normalizeMovementDetailRows,
  normalizeMovementRows
} from "./storageMovement";
import {
  getCurrentUserFileQuery,
  includesText,
  mergeAttachmentRows,
  normalizeCollectionFileRows,
  previewCollectionFile
} from "../../common/attachmentSupplement";

const OUTBOUND_TRANSFER_ATTACHMENT_BIZ_TYPE = "cpckjj";
const OUTBOUND_CONDITION_ATTACHMENT_BIZ_TYPE = "cpzzjj";
const OUTBOUND_CONDITION_LEGACY_BIZ_TYPE = "cpzyjj";
const APPROVED_STATUS_LIST = ["已完成", "已归档"];

export default {
  name: "StorageOutboundAttachments",
  data() {
    return {
      loading: false,
      dialogLoading: false,
      saveLoading: false,
      filters: {
        number: "",
        type: "",
        receiveOrg: ""
      },
      rows: [],
      currentPage: 1,
      pageSize: 20,
      pageSizes: [20, 50, 100],
      dialogVisible: false,
      dialogForm: createOutboundDialogForm(),
      dialogDetails: [],
      savedTransferFiles: [],
      pendingTransferFiles: [],
      savedConditionFiles: [],
      pendingConditionFiles: []
    };
  },
  computed: {
    filteredRows() {
      return this.rows.filter((row) => {
        return (
          APPROVED_STATUS_LIST.includes(row.status) &&
          includesText(row.number, this.filters.number) &&
          includesText(row.receiveOrg, this.filters.receiveOrg) &&
          (!this.filters.type || row.type === this.filters.type)
        );
      });
    },
    pagedRows() {
      const start = (this.currentPage - 1) * this.pageSize;
      return this.filteredRows.slice(start, start + this.pageSize);
    },
    transferAttachmentRows() {
      return mergeAttachmentRows(this.savedTransferFiles, this.pendingTransferFiles);
    },
    conditionAttachmentRows() {
      return mergeAttachmentRows(this.savedConditionFiles, this.pendingConditionFiles);
    }
  },
  created() {
    this.loadRows();
  },
  methods: {
    typeTagType(type) {
      return {
        调用: "primary",
        修复: "warning"
      }[type] || "info";
    },
    statusTagType(status) {
      return {
        已完成: "success",
        已归档: "success"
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
        const response = await storageMovementList({
          pageNum: 1,
          pageSize: 9999,
          direction: "出库"
        });
        this.rows = normalizeMovementRows((response && response.rows) || []);
        this.syncCurrentPage();
      } catch (error) {
        this.rows = [];
        this.$message.error("出库列表加载失败");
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
    async openDialog(row) {
      if (!row || !row.id) {
        this.$message.warning("出库记录不存在");
        return;
      }
      this.dialogVisible = true;
      this.dialogLoading = true;
      try {
        const response = await storageMovementDetail({ id: row.id });
        const data = (response && response.data) || {};
        this.dialogForm = mapMovementToOutboundForm(data);
        this.dialogDetails = normalizeMovementDetailRows(data.itemList || []);
        await Promise.all([
          this.loadTransferSavedFiles(),
          this.loadTransferPendingFiles(),
          this.loadConditionSavedFiles(),
          this.loadConditionPendingFiles()
        ]);
      } catch (error) {
        this.$message.error("出库详情加载失败");
        this.dialogVisible = false;
      } finally {
        this.dialogLoading = false;
      }
    },
    resetDialog() {
      this.dialogForm = createOutboundDialogForm();
      this.dialogDetails = [];
      this.savedTransferFiles = [];
      this.pendingTransferFiles = [];
      this.savedConditionFiles = [];
      this.pendingConditionFiles = [];
      this.saveLoading = false;
      this.dialogLoading = false;
    },
    async loadTransferSavedFiles() {
      if (!this.dialogForm.id) {
        this.savedTransferFiles = [];
        return;
      }
      const response = await collectionFileList({
        bizType: OUTBOUND_TRANSFER_ATTACHMENT_BIZ_TYPE,
        bizId: String(this.dialogForm.id)
      });
      this.savedTransferFiles = normalizeCollectionFileRows((response && response.data) || [], {
        pending: false,
        statusLabel: "已保存"
      });
    },
    async loadTransferPendingFiles() {
      const query = getCurrentUserFileQuery();
      if (!query.createPeopleId && !query.createPeopleName) {
        this.pendingTransferFiles = [];
        return;
      }
      const response = await collectionFileListUnbound({
        bizType: OUTBOUND_TRANSFER_ATTACHMENT_BIZ_TYPE,
        ...query
      });
      this.pendingTransferFiles = normalizeCollectionFileRows((response && response.data) || [], {
        pending: true,
        statusLabel: "待保存"
      });
    },
    async loadConditionSavedFiles() {
      if (!this.dialogForm.id) {
        this.savedConditionFiles = [];
        return;
      }
      const [currentResponse, legacyResponse] = await Promise.all([
        collectionFileList({
          bizType: OUTBOUND_CONDITION_ATTACHMENT_BIZ_TYPE,
          bizId: String(this.dialogForm.id)
        }),
        collectionFileList({
          bizType: OUTBOUND_CONDITION_LEGACY_BIZ_TYPE,
          bizId: String(this.dialogForm.id)
        })
      ]);
      this.savedConditionFiles = normalizeCollectionFileRows(
        [...((currentResponse && currentResponse.data) || []), ...((legacyResponse && legacyResponse.data) || [])],
        {
          pending: false,
          statusLabel: "已保存"
        }
      );
    },
    async loadConditionPendingFiles() {
      const query = getCurrentUserFileQuery();
      if (!query.createPeopleId && !query.createPeopleName) {
        this.pendingConditionFiles = [];
        return;
      }
      const response = await collectionFileListUnbound({
        bizType: OUTBOUND_CONDITION_ATTACHMENT_BIZ_TYPE,
        ...query
      });
      this.pendingConditionFiles = normalizeCollectionFileRows((response && response.data) || [], {
        pending: true,
        statusLabel: "待保存"
      });
    },
    async uploadTransferFile(option) {
      await this.uploadByBizType(option, OUTBOUND_TRANSFER_ATTACHMENT_BIZ_TYPE, this.loadTransferPendingFiles);
    },
    async uploadConditionFile(option) {
      await this.uploadByBizType(option, OUTBOUND_CONDITION_ATTACHMENT_BIZ_TYPE, this.loadConditionPendingFiles);
    },
    async uploadByBizType(option, bizType, reloadMethod) {
      const formData = new FormData();
      formData.append("file", option.file);
      formData.append("bizType", bizType);
      try {
        const response = await collectionFileUpload(formData);
        if (!response || response.code !== 200) {
          throw new Error((response && response.msg) || "附件上传失败");
        }
        this.$message.success(response.msg || "附件上传成功");
        await reloadMethod.call(this);
        option.onSuccess(response);
      } catch (error) {
        this.$message.error(error.message || "附件上传失败");
        option.onError(error);
      }
    },
    async handleFilePreview(row) {
      await previewCollectionFile(this, row);
    },
    async handleTransferDelete(row) {
      await this.deleteAttachmentRow(row, row.pending ? this.loadTransferPendingFiles : this.loadTransferSavedFiles);
    },
    async handleConditionDelete(row) {
      await this.deleteAttachmentRow(row, row.pending ? this.loadConditionPendingFiles : this.loadConditionSavedFiles);
    },
    async deleteAttachmentRow(row, reloadMethod) {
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
        await reloadMethod.call(this);
      } catch (error) {
        if (error !== "cancel" && error !== "close") {
          this.$message.error("附件删除失败");
        }
      }
    },
    async saveAttachments() {
      if (!this.dialogForm.id) {
        return;
      }
      const transferFileIds = this.pendingTransferFiles.map((item) => item.id).filter(Boolean);
      const conditionFileIds = this.pendingConditionFiles.map((item) => item.id).filter(Boolean);
      if (!transferFileIds.length && !conditionFileIds.length) {
        this.$message.info("当前没有待保存的附件");
        return;
      }

      this.saveLoading = true;
      try {
        const requests = [];
        if (transferFileIds.length) {
          requests.push(
            collectionFileBind({
              bizType: OUTBOUND_TRANSFER_ATTACHMENT_BIZ_TYPE,
              bizId: String(this.dialogForm.id),
              fileIds: transferFileIds
            })
          );
        }
        if (conditionFileIds.length) {
          requests.push(
            collectionFileBind({
              bizType: OUTBOUND_CONDITION_ATTACHMENT_BIZ_TYPE,
              bizId: String(this.dialogForm.id),
              fileIds: conditionFileIds
            })
          );
        }
        await Promise.all(requests);
        await Promise.all([
          this.loadTransferSavedFiles(),
          this.loadTransferPendingFiles(),
          this.loadConditionSavedFiles(),
          this.loadConditionPendingFiles(),
          this.loadRows()
        ]);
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
.storage-attachment-page {
  min-height: calc(100vh - 84px);
  padding: 15px;
  background: #eef4fb;
  box-sizing: border-box;
}

.storage-attachment-filter-card,
.storage-attachment-table-card {
  border: 1px solid #d9e1ec;
  border-radius: 10px;
  background: #ffffff;
}

.storage-attachment-filter-card {
  margin-bottom: 16px;
}

.storage-attachment-filter-card /deep/ .el-card__body,
.storage-attachment-table-card /deep/ .el-card__body {
  padding: 18px 20px;
}

.storage-attachment-filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 0;
}

.storage-attachment-filter-form /deep/ .el-form-item {
  margin-bottom: 0;
  margin-right: 14px;
}

.storage-attachment-filter-form /deep/ .el-form-item__label {
  padding-right: 10px;
  color: #17365d;
  font-weight: 600;
}

.storage-attachment-filter-form /deep/ .el-input,
.storage-attachment-filter-form /deep/ .el-select {
  width: 210px;
}

.storage-attachment-table-card__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.storage-attachment-table-card__summary {
  flex: 1;
  min-width: 260px;
  color: #667085;
  line-height: 1.6;
}

.storage-attachment-table-wrap {
  overflow-x: auto;
}

.storage-attachment-table /deep/ th,
.storage-attachment-detail-table /deep/ th {
  background: #f7faff;
  color: #17365d;
}

.storage-attachment-table /deep/ td,
.storage-attachment-table /deep/ th,
.storage-attachment-detail-table /deep/ td,
.storage-attachment-detail-table /deep/ th {
  padding: 10px 0;
}

.storage-attachment-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.storage-attachment-pagination /deep/ .el-pagination {
  padding: 0;
}

.storage-attachment-page /deep/ .storage-attachment-dialog {
  border-radius: 8px;
  overflow: hidden;
}

.storage-attachment-page /deep/ .storage-attachment-dialog .el-dialog__header {
  padding: 16px 20px;
  border-bottom: 1px solid #d9e1ec;
}

.storage-attachment-page /deep/ .storage-attachment-dialog .el-dialog__title {
  color: #17365d;
  font-size: 18px;
  font-weight: 600;
}

.storage-attachment-page /deep/ .storage-attachment-dialog .el-dialog__body {
  padding: 20px 20px 12px;
}

.storage-attachment-page /deep/ .storage-attachment-dialog .el-dialog__footer {
  padding: 12px 20px 18px;
  border-top: 1px solid #d9e1ec;
  background: #ffffff;
}

.storage-attachment-detail-form /deep/ .el-form-item__label {
  color: #17365d;
  font-weight: 600;
}

.storage-attachment-detail-form__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0 18px;
}

.storage-attachment-block {
  margin-top: 18px;
}

.storage-attachment-block__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.storage-attachment-block__title {
  color: #17365d;
  font-size: 15px;
  font-weight: 600;
}

.storage-attachment-block__tip {
  margin-bottom: 10px;
  color: #8a94a6;
  font-size: 13px;
}

.danger-action {
  color: #f56c6c;
}

@media (max-width: 1440px) {
  .storage-attachment-detail-form__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
