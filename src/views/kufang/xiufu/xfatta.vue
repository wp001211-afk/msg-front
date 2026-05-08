<template>
  <div class="restoration-attachment-page">
    <el-card class="restoration-attachment-filter-card" shadow="never">
      <el-form :inline="true" :model="filters" class="restoration-attachment-filter-form" @submit.native.prevent>
        <el-form-item label="单号">
          <el-input
            v-model.trim="filters.number"
            clearable
            placeholder="单号 / 关键字"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>
        <el-form-item label="出/入库">
          <el-select v-model="filters.direction" clearable placeholder="出/入库">
            <el-option label="出库" value="出库" />
            <el-option label="入库" value="入库" />
          </el-select>
        </el-form-item>
        <el-form-item label="申请人">
          <el-input
            v-model.trim="filters.applicant"
            clearable
            placeholder="申请人"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>
        <el-form-item class="restoration-attachment-filter-form__submit">
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="restoration-attachment-table-card" shadow="never">
      <div class="restoration-attachment-table-card__toolbar">
        <div class="restoration-attachment-table-card__summary">
          当前共 {{ filteredRows.length }} 条已审核修复申请，可补录修复图片和说明附件。
        </div>
      </div>

      <div class="restoration-attachment-table-wrap">
        <el-table
          v-loading="loading"
          :data="pagedRows"
          class="restoration-attachment-table"
          empty-text="暂无数据"
          style="height: calc(100vh - 352px)"
        >
          <el-table-column label="序号" width="72" align="center">
            <template slot-scope="scope">
              {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
            </template>
          </el-table-column>
          <el-table-column label="出/入库" width="90" align="center">
            <template slot-scope="scope">
              <el-tag :type="directionTagType(scope.row.direction)" effect="plain">
                {{ scope.row.direction || "--" }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="number" label="单号" min-width="170" show-overflow-tooltip />
          <el-table-column prop="projectName" label="项目名称" min-width="180" show-overflow-tooltip />
          <el-table-column prop="applicant" label="申请人" width="120" show-overflow-tooltip />
          <el-table-column prop="name" label="藏品名称" min-width="160" show-overflow-tooltip />
          <el-table-column prop="code" label="藏品编号" width="130" show-overflow-tooltip />
          <el-table-column prop="reason" label="修复原因" min-width="180" show-overflow-tooltip />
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

      <div class="restoration-attachment-pagination">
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
      custom-class="restoration-attachment-dialog"
      title="藏品修复补附件"
      top="4vh"
      width="1380px"
      @closed="resetDialog"
    >
      <div v-loading="dialogLoading" class="restoration-attachment-dialog__content">
        <div v-if="dialogForm.id">
          <el-form class="restoration-attachment-detail-form" label-width="96px">
            <div class="restoration-attachment-detail-form__grid">
              <el-form-item label="单号">
                <el-input :value="dialogForm.recordNo" disabled />
              </el-form-item>
              <el-form-item label="项目名称">
                <el-input :value="dialogForm.projectName" disabled />
              </el-form-item>
              <el-form-item label="申请人">
                <el-input :value="dialogForm.applicant" disabled />
              </el-form-item>
              <el-form-item label="出/入库">
                <el-input :value="dialogForm.direction" disabled />
              </el-form-item>
              <el-form-item label="藏品名称">
                <el-input :value="dialogForm.collectionName" disabled />
              </el-form-item>
              <el-form-item label="藏品编号">
                <el-input :value="dialogForm.collectionCode" disabled />
              </el-form-item>
              <el-form-item label="作者">
                <el-input :value="dialogForm.author" disabled />
              </el-form-item>
              <el-form-item label="形态形制">
                <el-input :value="dialogForm.form" disabled />
              </el-form-item>
            </div>
            <el-form-item label="修复原因">
              <el-input :value="dialogForm.reason" :rows="3" disabled type="textarea" />
            </el-form-item>
            <el-form-item label="修复方案">
              <el-input :value="dialogForm.plan" :rows="3" disabled type="textarea" />
            </el-form-item>
            <el-form-item label="备注">
              <el-input :value="dialogForm.remarks" :rows="2" disabled type="textarea" />
            </el-form-item>
          </el-form>

          <div class="restoration-attachment-block">
            <div class="restoration-attachment-block__header">
              <div class="restoration-attachment-block__title">修复图片</div>
              <el-upload :http-request="uploadImageFile" :show-file-list="false">
                <el-button type="primary" plain icon="el-icon-upload2">上传图片</el-button>
              </el-upload>
            </div>
            <div class="restoration-attachment-block__tip">上传后点击保存，图片才会正式绑定到当前修复申请。</div>
            <el-table :data="imageAttachmentRows" border class="restoration-attachment-detail-table" empty-text="暂无图片">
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
                  <el-button type="text" size="mini" class="danger-action" @click="handleImageDelete(scope.row)">
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <div class="restoration-attachment-block">
            <div class="restoration-attachment-block__header">
              <div class="restoration-attachment-block__title">修复附件</div>
              <el-upload :http-request="uploadAttachmentFile" :show-file-list="false">
                <el-button type="primary" plain icon="el-icon-upload2">上传附件</el-button>
              </el-upload>
            </div>
            <div class="restoration-attachment-block__tip">支持先上传图片/附件，再统一点击保存绑定。</div>
            <el-table :data="fileAttachmentRows" border class="restoration-attachment-detail-table" empty-text="暂无附件">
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
                  <el-button type="text" size="mini" class="danger-action" @click="handleAttachmentDelete(scope.row)">
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>

      <div slot="footer" class="restoration-attachment-dialog__footer">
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
  restorationApplyDetail,
  restorationApplyList
} from "@/api/yewu/sumapi";
import { createDialogForm, mapRestorationToDialogForm, normalizeRestorationRows } from "./restorationApply";
import {
  getCurrentUserFileQuery,
  includesText,
  mergeAttachmentRows,
  normalizeCollectionFileRows,
  previewCollectionFile
} from "../../common/attachmentSupplement";

const RESTORATION_IMAGE_ATTACHMENT_BIZ_TYPE = "cpxfjb";
const RESTORATION_ATTACHMENT_BIZ_TYPE = "cpxffj";
const APPROVED_STATUS_LIST = ["已完成", "已归档"];

export default {
  name: "StorageRestorationAttachments",
  data() {
    return {
      loading: false,
      dialogLoading: false,
      saveLoading: false,
      filters: {
        number: "",
        direction: "",
        applicant: ""
      },
      rows: [],
      currentPage: 1,
      pageSize: 20,
      pageSizes: [20, 50, 100],
      dialogVisible: false,
      dialogForm: createDialogForm("出库"),
      savedImageFiles: [],
      pendingImageFiles: [],
      savedAttachmentFiles: [],
      pendingAttachmentFiles: []
    };
  },
  computed: {
    filteredRows() {
      return this.rows.filter((row) => {
        return (
          APPROVED_STATUS_LIST.includes(row.status) &&
          includesText(row.number, this.filters.number) &&
          includesText(row.applicant, this.filters.applicant) &&
          (!this.filters.direction || row.direction === this.filters.direction)
        );
      });
    },
    pagedRows() {
      const start = (this.currentPage - 1) * this.pageSize;
      return this.filteredRows.slice(start, start + this.pageSize);
    },
    imageAttachmentRows() {
      return mergeAttachmentRows(this.savedImageFiles, this.pendingImageFiles);
    },
    fileAttachmentRows() {
      return mergeAttachmentRows(this.savedAttachmentFiles, this.pendingAttachmentFiles);
    }
  },
  created() {
    this.loadRows();
  },
  methods: {
    directionTagType(direction) {
      return direction === "入库" ? "success" : "primary";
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
        const response = await restorationApplyList({
          pageNum: 1,
          pageSize: 9999
        });
        this.rows = normalizeRestorationRows((response && response.rows) || []);
        this.syncCurrentPage();
      } catch (error) {
        this.rows = [];
        this.$message.error("修复申请列表加载失败");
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
        this.$message.warning("修复申请不存在");
        return;
      }
      this.dialogVisible = true;
      this.dialogLoading = true;
      try {
        const response = await restorationApplyDetail({ id: row.id });
        const data = normalizeRestorationRows([(response && response.data) || {}])[0] || {};
        this.dialogForm = mapRestorationToDialogForm(data);
        await Promise.all([
          this.loadSavedImageFiles(),
          this.loadPendingImageFiles(),
          this.loadSavedAttachmentFiles(),
          this.loadPendingAttachmentFiles()
        ]);
      } catch (error) {
        this.$message.error("修复申请详情加载失败");
        this.dialogVisible = false;
      } finally {
        this.dialogLoading = false;
      }
    },
    resetDialog() {
      this.dialogForm = createDialogForm("出库");
      this.savedImageFiles = [];
      this.pendingImageFiles = [];
      this.savedAttachmentFiles = [];
      this.pendingAttachmentFiles = [];
      this.saveLoading = false;
      this.dialogLoading = false;
    },
    async loadSavedImageFiles() {
      if (!this.dialogForm.id) {
        this.savedImageFiles = [];
        return;
      }
      const response = await collectionFileList({
        bizType: RESTORATION_IMAGE_ATTACHMENT_BIZ_TYPE,
        bizId: String(this.dialogForm.id)
      });
      this.savedImageFiles = normalizeCollectionFileRows((response && response.data) || [], {
        pending: false,
        statusLabel: "已保存"
      });
    },
    async loadPendingImageFiles() {
      const query = getCurrentUserFileQuery();
      if (!query.createPeopleId && !query.createPeopleName) {
        this.pendingImageFiles = [];
        return;
      }
      const response = await collectionFileListUnbound({
        bizType: RESTORATION_IMAGE_ATTACHMENT_BIZ_TYPE,
        ...query
      });
      this.pendingImageFiles = normalizeCollectionFileRows((response && response.data) || [], {
        pending: true,
        statusLabel: "待保存"
      });
    },
    async loadSavedAttachmentFiles() {
      if (!this.dialogForm.id) {
        this.savedAttachmentFiles = [];
        return;
      }
      const response = await collectionFileList({
        bizType: RESTORATION_ATTACHMENT_BIZ_TYPE,
        bizId: String(this.dialogForm.id)
      });
      this.savedAttachmentFiles = normalizeCollectionFileRows((response && response.data) || [], {
        pending: false,
        statusLabel: "已保存"
      });
    },
    async loadPendingAttachmentFiles() {
      const query = getCurrentUserFileQuery();
      if (!query.createPeopleId && !query.createPeopleName) {
        this.pendingAttachmentFiles = [];
        return;
      }
      const response = await collectionFileListUnbound({
        bizType: RESTORATION_ATTACHMENT_BIZ_TYPE,
        ...query
      });
      this.pendingAttachmentFiles = normalizeCollectionFileRows((response && response.data) || [], {
        pending: true,
        statusLabel: "待保存"
      });
    },
    async uploadImageFile(option) {
      await this.uploadByBizType(option, RESTORATION_IMAGE_ATTACHMENT_BIZ_TYPE, this.loadPendingImageFiles);
    },
    async uploadAttachmentFile(option) {
      await this.uploadByBizType(option, RESTORATION_ATTACHMENT_BIZ_TYPE, this.loadPendingAttachmentFiles);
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
    async handleImageDelete(row) {
      await this.deleteAttachmentRow(row, row.pending ? this.loadPendingImageFiles : this.loadSavedImageFiles);
    },
    async handleAttachmentDelete(row) {
      await this.deleteAttachmentRow(row, row.pending ? this.loadPendingAttachmentFiles : this.loadSavedAttachmentFiles);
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
      const imageFileIds = this.pendingImageFiles.map((item) => item.id).filter(Boolean);
      const attachmentFileIds = this.pendingAttachmentFiles.map((item) => item.id).filter(Boolean);
      if (!imageFileIds.length && !attachmentFileIds.length) {
        this.$message.info("当前没有待保存的附件");
        return;
      }

      this.saveLoading = true;
      try {
        const requests = [];
        if (imageFileIds.length) {
          requests.push(
            collectionFileBind({
              bizType: RESTORATION_IMAGE_ATTACHMENT_BIZ_TYPE,
              bizId: String(this.dialogForm.id),
              fileIds: imageFileIds
            })
          );
        }
        if (attachmentFileIds.length) {
          requests.push(
            collectionFileBind({
              bizType: RESTORATION_ATTACHMENT_BIZ_TYPE,
              bizId: String(this.dialogForm.id),
              fileIds: attachmentFileIds
            })
          );
        }
        await Promise.all(requests);
        await Promise.all([
          this.loadSavedImageFiles(),
          this.loadPendingImageFiles(),
          this.loadSavedAttachmentFiles(),
          this.loadPendingAttachmentFiles(),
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
.restoration-attachment-page {
  min-height: calc(100vh - 84px);
  padding: 15px;
  background: #eef4fb;
  box-sizing: border-box;
}

.restoration-attachment-filter-card,
.restoration-attachment-table-card {
  border: 1px solid #d9e1ec;
  border-radius: 10px;
  background: #ffffff;
}

.restoration-attachment-filter-card {
  margin-bottom: 16px;
}

.restoration-attachment-filter-card /deep/ .el-card__body,
.restoration-attachment-table-card /deep/ .el-card__body {
  padding: 18px 20px;
}

.restoration-attachment-filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 0;
}

.restoration-attachment-filter-form /deep/ .el-form-item {
  margin-bottom: 0;
  margin-right: 14px;
}

.restoration-attachment-filter-form /deep/ .el-form-item__label {
  padding-right: 10px;
  color: #17365d;
  font-weight: 600;
}

.restoration-attachment-filter-form /deep/ .el-input,
.restoration-attachment-filter-form /deep/ .el-select {
  width: 210px;
}

.restoration-attachment-table-card__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.restoration-attachment-table-card__summary {
  flex: 1;
  min-width: 260px;
  color: #667085;
  line-height: 1.6;
}

.restoration-attachment-table-wrap {
  overflow-x: auto;
}

.restoration-attachment-table /deep/ th,
.restoration-attachment-detail-table /deep/ th {
  background: #f7faff;
  color: #17365d;
}

.restoration-attachment-table /deep/ td,
.restoration-attachment-table /deep/ th,
.restoration-attachment-detail-table /deep/ td,
.restoration-attachment-detail-table /deep/ th {
  padding: 10px 0;
}

.restoration-attachment-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.restoration-attachment-pagination /deep/ .el-pagination {
  padding: 0;
}

.restoration-attachment-page /deep/ .restoration-attachment-dialog {
  border-radius: 8px;
  overflow: hidden;
}

.restoration-attachment-page /deep/ .restoration-attachment-dialog .el-dialog__header {
  padding: 16px 20px;
  border-bottom: 1px solid #d9e1ec;
}

.restoration-attachment-page /deep/ .restoration-attachment-dialog .el-dialog__title {
  color: #17365d;
  font-size: 18px;
  font-weight: 600;
}

.restoration-attachment-page /deep/ .restoration-attachment-dialog .el-dialog__body {
  padding: 20px 20px 12px;
}

.restoration-attachment-page /deep/ .restoration-attachment-dialog .el-dialog__footer {
  padding: 12px 20px 18px;
  border-top: 1px solid #d9e1ec;
  background: #ffffff;
}

.restoration-attachment-detail-form /deep/ .el-form-item__label {
  color: #17365d;
  font-weight: 600;
}

.restoration-attachment-detail-form__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0 18px;
}

.restoration-attachment-block {
  margin-top: 18px;
}

.restoration-attachment-block__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.restoration-attachment-block__title {
  color: #17365d;
  font-size: 15px;
  font-weight: 600;
}

.restoration-attachment-block__tip {
  margin-bottom: 10px;
  color: #8a94a6;
  font-size: 13px;
}

.danger-action {
  color: #f56c6c;
}

@media (max-width: 1440px) {
  .restoration-attachment-detail-form__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
