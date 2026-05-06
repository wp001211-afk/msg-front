<template>
  <div class="image-approval-page">
    <el-card class="image-approval-filter-card" shadow="never">
      <el-form :inline="true" :model="filters" class="image-approval-filter-form" @submit.native.prevent>
        <el-form-item label="单号">
          <el-input
            v-model.trim="filters.requestNo"
            clearable
            placeholder="单号 / 关键字"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>

        <el-form-item label="馆内/外">
          <el-select v-model="filters.requestType" clearable placeholder="馆内/外">
            <el-option label="馆内" value="馆内" />
            <el-option label="馆外" value="馆外" />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="filters.approvalStatus" clearable placeholder="状态">
            <el-option v-for="item in approvalStatusOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>

        <el-form-item label="调用单位">
          <el-input
            v-model.trim="filters.unitName"
            clearable
            placeholder="调用单位"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>

        <el-form-item class="image-approval-filter-form__submit">
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="image-approval-table-card" shadow="never">
      <div class="image-approval-table-card__toolbar">
        <div class="image-approval-table-card__summary">当前总共 {{ total }} 条记录。</div>
      </div>

      <div class="image-approval-table-wrap">
        <el-table
          v-loading="loading"
          :data="rows"
          class="image-approval-table"
          empty-text="暂无高清图像审批记录"
          style="height: calc(100vh - 352px)"
        >
          <el-table-column label="序号" align="center" type="index" />
          <el-table-column prop="requestNo" label="单号" min-width="150" show-overflow-tooltip />

          <el-table-column label="馆内/外" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="requestTypeTagType(scope.row.requestType)" effect="plain">
                {{ scope.row.requestType || "--" }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="unitName" label="调用单位" min-width="140" show-overflow-tooltip />
          <el-table-column prop="applicant" label="调用人" width="120" show-overflow-tooltip />
          <el-table-column prop="manager" label="经办人" width="120" show-overflow-tooltip />
          <el-table-column prop="reason" label="调用原因" min-width="160" show-overflow-tooltip />
          <el-table-column prop="requestedAt" label="调用时间" width="140" align="center" />
          <el-table-column prop="expectedAt" label="预计入库" width="140" align="center" />
          <el-table-column prop="selectedInventoryName" label="来源清单" min-width="160" show-overflow-tooltip />

          <el-table-column label="状态" width="100" align="center">
            <template slot-scope="scope">
              <el-tag :type="approvalTagType(scope.row.approvalStatus)" effect="plain">
                {{ scope.row.approvalStatus || "--" }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="currentTaskName" label="当前节点" width="120" align="center" show-overflow-tooltip />
          <el-table-column prop="currentApprover" label="当前审批人" width="120" align="center" />

          <el-table-column label="操作" width="120" align="center" fixed="right">
            <template slot-scope="scope">
              <div class="image-approval-table-actions">
                <el-button size="mini" type="primary" @click="openApprovalDialog(scope.row)">审批</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="image-approval-pagination">
        <el-pagination
          :current-page="currentPage"
          :page-size="pageSize"
          :page-sizes="pageSizes"
          :total="total"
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
      custom-class="image-approval-dialog"
      title="高清图像调用审批"
      top="4vh"
      width="1480px"
      @closed="resetDialog"
    >
      <div v-loading="dialogLoading" class="image-approval-dialog__content">
        <div v-if="currentRecord">
          <el-form :model="currentRecord" class="image-approval-detail-form" label-width="96px">
            <div class="image-approval-detail-form__grid">
              <el-form-item label="单号">
                <el-input :value="currentRecord.requestNo" disabled />
              </el-form-item>

              <el-form-item label="馆内/外">
                <el-input :value="currentRecord.requestType" disabled />
              </el-form-item>

              <el-form-item label="调用单位">
                <el-input :value="currentRecord.unitName" disabled />
              </el-form-item>

              <el-form-item label="调用部门">
                <el-input :value="currentRecord.department" disabled />
              </el-form-item>

              <el-form-item label="调用人">
                <el-input :value="currentRecord.applicant" disabled />
              </el-form-item>

              <el-form-item label="经办人">
                <el-input :value="currentRecord.manager" disabled />
              </el-form-item>

              <el-form-item label="调用时间">
                <el-input :value="currentRecord.requestedAt" disabled />
              </el-form-item>

              <el-form-item label="预计入库">
                <el-input :value="currentRecord.expectedAt" disabled />
              </el-form-item>
            </div>

            <el-form-item label="调用原因">
              <el-input :value="currentRecord.reason" :rows="3" disabled type="textarea" />
            </el-form-item>
          </el-form>

          <div class="image-approval-block">
            <div class="image-approval-block__header">
              <div class="image-approval-block__title">藏品明细</div>
              <div class="image-approval-block__meta">来源清单：{{ currentRecord.selectedInventoryName || "--" }}</div>
            </div>

            <el-table :data="currentRecord.items || []" border class="image-approval-detail-table" empty-text="暂无藏品数据">
              <el-table-column type="index" label="序号" width="60" align="center" />
              <el-table-column prop="name" label="藏品名称" min-width="220" show-overflow-tooltip />
              <el-table-column prop="creationYear" label="创作年代" width="110" align="center" />
              <el-table-column prop="size" label="尺寸" min-width="260" show-overflow-tooltip />
              <el-table-column prop="actualCount" label="数量" width="80" align="center" />
              <el-table-column prop="registerNo" label="藏品登记号" width="130" align="center" />
              <el-table-column prop="form" label="形制" width="100" align="center" />
              <el-table-column prop="storageStatus" label="库存状态" width="110" align="center" />
            </el-table>
          </div>

          <div class="image-approval-block">
            <div class="image-approval-block__header">
              <div class="image-approval-block__title">附件材料</div>
            </div>

            <el-table
              :data="currentRecord.attachments || []"
              border
              class="image-approval-detail-table"
              empty-text="暂无附件"
            >
              <el-table-column type="index" label="序号" width="60" align="center" />
              <el-table-column prop="mimeType" label="类型说明" min-width="180" show-overflow-tooltip />
              <el-table-column prop="fileName" label="文件名称" min-width="260" show-overflow-tooltip />
              <el-table-column prop="fileSuffix" label="后缀名" width="100" align="center" />
              <el-table-column prop="fileSize" label="大小" width="100" align="center" />
            </el-table>
          </div>

          <div class="image-approval-block">
            <div class="image-approval-block__header">
              <div class="image-approval-block__title">审批意见</div>
              <div class="image-approval-block__meta">
                当前状态：{{ currentRecord.approvalStatus || "--" }}，当前节点：{{ currentRecord.currentTaskName || "--" }}
              </div>
            </div>

            <el-form
              ref="approvalFormRef"
              :model="approvalForm"
              :rules="approvalFormRules"
              class="image-approval-opinion-form"
              label-width="96px"
            >
              <el-form-item label="审批意见" prop="approvalRemark">
                <el-input
                  v-model.trim="approvalForm.approvalRemark"
                  :rows="4"
                  maxlength="300"
                  placeholder="请输入审批意见"
                  show-word-limit
                  type="textarea"
                />
              </el-form-item>
            </el-form>
          </div>
        </div>
      </div>

      <div slot="footer" class="image-approval-dialog__footer">
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="danger" plain :loading="reviewActionLoading && reviewActionType === 'reject'"
          @click="submitApproval('reject')">
          退回
        </el-button>
        <el-button type="primary" :loading="reviewActionLoading && reviewActionType === 'approve'"
          @click="submitApproval('approve')">
          通过
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  imageCallApprovalList,
  imageCallDetail,
  imageCallApprove,
  imageCallReject,
  collectionFileList
} from "@/api/yewu/sumapi";

const approvalStatusOptions = ["待审核", "审核中"];
const IMAGE_CALL_ATTACHMENT_BIZ_TYPE = "cpdygq";

function formatFileSize(size) {
  if (size === undefined || size === null || size === "") {
    return "";
  }
  if (typeof size === "string" && /[a-zA-Z]/.test(size)) {
    return size;
  }
  const value = Number(size);
  if (Number.isNaN(value)) {
    return size;
  }
  if (value >= 1024 * 1024) {
    return `${(value / 1024 / 1024).toFixed(2)} MB`;
  }
  if (value >= 1024) {
    return `${Math.round(value / 1024)} KB`;
  }
  return `${value} B`;
}

function normalizeAttachmentRows(rows) {
  return (rows || []).map((item) => ({
    ...item,
    mimeType: item.mimeType || item.typeName || item.type || "",
    fileName: item.fileName || item.name || "",
    fileSuffix: item.fileSuffix || item.ext || "",
    fileSize: formatFileSize(item.fileSize || item.size || ""),
    remark: item.remark || item.description || ""
  }));
}

function mapItemRow(item) {
  return {
    ...item,
    creationYear: item.creationYear || item.year || "",
    actualCount: item.actualCount || item.quantity || ""
  };
}

function normalizeRequestRow(row) {
  return {
    ...row,
    requestNo: row.requestNo || "",
    requestType: row.requestType || "馆内",
    unitName: row.unitName || "",
    department: row.department || "",
    applicant: row.applicant || "",
    reason: row.reason || "",
    manager: row.manager || "",
    requestedAt: row.requestedAt || "",
    expectedAt: row.expectedAt || "",
    approvalStatus: row.approvalStatus || "待审核",
    selectedInventoryName: row.selectedInventoryName || "",
    currentTaskName: row.currentTaskName || "",
    currentApprover: row.currentApprover || "",
    approvalRemark: row.approvalRemark || ""
  };
}

export default {
  name: "ImageCallApproval",
  data() {
    return {
      filters: {
        requestNo: "",
        requestType: "",
        approvalStatus: "",
        unitName: ""
      },
      loading: false,
      rows: [],
      total: 0,
      currentPage: 1,
      pageSize: 8,
      pageSizes: [8, 16, 24],
      approvalStatusOptions,
      dialogVisible: false,
      dialogLoading: false,
      currentRecord: null,
      reviewActionLoading: false,
      reviewActionType: "",
      approvalForm: {
        approvalRemark: ""
      },
      approvalFormRules: {}
    };
  },
  created() {
    this.fetchList();
  },
  methods: {
    approvalTagType(status) {
      return {
        草稿: "info",
        待审核: "warning",
        审核中: "info",
        已通过: "success",
        已归档: "success"
      }[status] || "info";
    },
    requestTypeTagType(type) {
      return {
        馆内: "primary",
        馆外: "info"
      }[type] || "info";
    },
    async fetchList() {
      this.loading = true;
      try {
        const res = await imageCallApprovalList({
          pageNum: this.currentPage,
          pageSize: this.pageSize,
          ...this.filters
        });
        this.rows = ((res && res.rows) || []).map((item) => normalizeRequestRow(item));
        this.total = res && res.total !== undefined ? res.total : this.rows.length;
      } catch (error) {
        this.rows = [];
        this.total = 0;
      } finally {
        this.loading = false;
      }
    },
    handleSearch() {
      this.currentPage = 1;
      this.fetchList();
    },
    handleCurrentChange(page) {
      this.currentPage = page;
      this.fetchList();
    },
    handleSizeChange(size) {
      this.pageSize = size;
      this.currentPage = 1;
      this.fetchList();
    },
    async openApprovalDialog(record) {
      if (!record || !record.id) {
        this.$message.warning("审批记录不存在");
        return;
      }

      this.dialogVisible = true;
      this.dialogLoading = true;
      this.currentRecord = {
        ...normalizeRequestRow(record),
        items: [],
        attachments: []
      };
      this.approvalForm = {
        approvalRemark: record.approvalRemark || ""
      };

      try {
        const [detailRes, fileRes] = await Promise.all([
          imageCallDetail({ id: record.id }),
          collectionFileList({
            bizType: IMAGE_CALL_ATTACHMENT_BIZ_TYPE,
            bizld: record.requestNo,
            bizId: record.requestNo
          })
        ]);
        const detailData = normalizeRequestRow((detailRes && detailRes.data) || {});
        this.currentRecord = {
          ...this.currentRecord,
          ...detailData,
          items: ((detailData.itemList) || []).map((item) => mapItemRow(item)),
          attachments: normalizeAttachmentRows((fileRes && fileRes.rows) || (fileRes && fileRes.data) || [])
        };
      } catch (error) {
        this.$message.error("审批详情加载失败");
      } finally {
        this.dialogLoading = false;
      }

      this.$nextTick(() => {
        if (this.$refs.approvalFormRef) {
          this.$refs.approvalFormRef.clearValidate();
        }
      });
    },
    closeDialog() {
      this.dialogVisible = false;
    },
    resetDialog() {
      this.currentRecord = null;
      this.dialogLoading = false;
      this.reviewActionLoading = false;
      this.reviewActionType = "";
      this.approvalForm = {
        approvalRemark: ""
      };
      if (this.$refs.approvalFormRef) {
        this.$refs.approvalFormRef.clearValidate();
      }
    },
    async submitApproval(actionType) {
      if (!this.currentRecord) {
        return;
      }

      const approvalFormRef = this.$refs.approvalFormRef;
      if (approvalFormRef) {
        try {
          await approvalFormRef.validate();
        } catch (error) {
          return;
        }
      }

      const isApprove = actionType === "approve";
      const actionText = isApprove ? "通过" : "退回";
      try {
        await this.$confirm(`确定将 ${this.currentRecord.requestNo} 审批${actionText}吗？`, "提示", {
          type: isApprove ? "success" : "warning"
        });
      } catch (error) {
        return;
      }

      this.reviewActionLoading = true;
      this.reviewActionType = actionType;
      try {
        const request = isApprove ? imageCallApprove : imageCallReject;
        await request({
          id: this.currentRecord.id,
          requestNo: this.currentRecord.requestNo,
          approvalRemark: this.approvalForm.approvalRemark
        });
        this.$message.success(isApprove ? "审批已通过" : "审批已退回");
        this.dialogVisible = false;
        await this.fetchList();
      } finally {
        this.reviewActionLoading = false;
        this.reviewActionType = "";
      }
    }
  }
};
</script>

<style scoped>
.image-approval-page {
  padding: 15px;
  background: #eef4fb;
  box-sizing: border-box;
}

.image-approval-filter-card,
.image-approval-table-card {
  border: 1px solid #d9e1ec;
  border-radius: 10px;
  background: #ffffff;
}

.image-approval-filter-card {
  margin-bottom: 16px;
}

.image-approval-filter-card /deep/ .el-card__body,
.image-approval-table-card /deep/ .el-card__body {
  padding: 18px 20px;
}

.image-approval-filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 0;
}

.image-approval-filter-form /deep/ .el-form-item {
  margin-bottom: 0;
  margin-right: 14px;
}

.image-approval-filter-form /deep/ .el-form-item__label {
  padding-right: 10px;
  color: #17365d;
  font-weight: 600;
}

.image-approval-filter-form /deep/ .el-input,
.image-approval-filter-form /deep/ .el-select {
  width: 210px;
}

.image-approval-filter-form__submit {
  margin-right: 0;
}

.image-approval-table-card__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.image-approval-table-card__summary {
  flex: 1;
  min-width: 260px;
  color: #667085;
  line-height: 1.6;
}

.image-approval-table-wrap {
  overflow-x: auto;
}

.image-approval-table /deep/ th {
  background: #f7faff;
  color: #17365d;
}

.image-approval-table /deep/ td,
.image-approval-table /deep/ th {
  padding: 10px 0;
}

.image-approval-table-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
}

.image-approval-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.image-approval-pagination /deep/ .el-pagination {
  padding: 0;
}

.image-approval-page /deep/ .image-approval-dialog {
  border-radius: 8px;
  overflow: hidden;
}

.image-approval-page /deep/ .image-approval-dialog .el-dialog__header {
  padding: 14px 18px;
  border-bottom: 1px solid #d9e1ec;
}

.image-approval-page /deep/ .image-approval-dialog .el-dialog__title {
  color: #17365d;
  font-size: 18px;
  font-weight: 600;
}

.image-approval-page /deep/ .image-approval-dialog .el-dialog__body {
  padding: 18px 20px 12px;
  max-height: calc(100vh - 170px);
  overflow-y: auto;
}

.image-approval-page /deep/ .image-approval-dialog .el-dialog__footer {
  padding: 12px 20px 18px;
  border-top: 1px solid #d9e1ec;
  background: #ffffff;
}

.image-approval-detail-form__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0 18px;
}

.image-approval-detail-form /deep/ .el-form-item {
  margin-bottom: 16px;
}

.image-approval-detail-form /deep/ .el-form-item__label,
.image-approval-opinion-form /deep/ .el-form-item__label {
  color: #17365d;
  font-weight: 600;
}

.image-approval-block {
  margin-top: 14px;
  border: 1px solid #d9e1ec;
  border-radius: 8px;
  background: #fbfdff;
  overflow: hidden;
}

.image-approval-block__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  border-bottom: 1px solid #d9e1ec;
  background: #ffffff;
}

.image-approval-block__title {
  color: #17365d;
  font-size: 15px;
  font-weight: 600;
}

.image-approval-block__meta {
  color: #7b8ba4;
  font-size: 13px;
}

.image-approval-detail-table /deep/ th {
  background: #f7faff;
  color: #17365d;
}

.image-approval-detail-table /deep/ td,
.image-approval-detail-table /deep/ th {
  padding: 10px 0;
}

.image-approval-opinion-form {
  padding: 14px 14px 0;
}

.image-approval-dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

@media (max-width: 1400px) {
  .image-approval-detail-form__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 1200px) {
  .image-approval-table-card__toolbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .image-approval-filter-form {
    display: block;
  }
}

@media (max-width: 768px) {
  .image-approval-page {
    padding: 12px;
  }

  .image-approval-filter-card /deep/ .el-card__body,
  .image-approval-table-card /deep/ .el-card__body {
    padding: 14px;
  }

  .image-approval-filter-form {
    display: block;
    width: 100%;
  }

  .image-approval-filter-form /deep/ .el-form-item {
    display: block;
    width: 100%;
    margin: 0 0 12px;
  }

  .image-approval-filter-form /deep/ .el-form-item__content,
  .image-approval-filter-form /deep/ .el-input,
  .image-approval-filter-form /deep/ .el-select {
    width: 100%;
  }

  .image-approval-table-actions {
    flex-direction: column;
  }

  .image-approval-table-card__summary {
    min-width: 100%;
  }

  .image-approval-detail-form__grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }

  .image-approval-block__header {
    flex-direction: column;
    align-items: flex-start;
  }

  .image-approval-page /deep/ .image-approval-dialog {
    width: calc(100vw - 24px) !important;
    margin-top: 8vh !important;
  }
}
</style>
