<template>
  <div class="collection-call-review-page">
    <el-card class="review-filter-card" shadow="never">
      <el-form :inline="true" :model="filters" class="review-filter-form" @submit.native.prevent>
        <el-form-item label="单号">
          <el-input v-model.trim="filters.recordNo" clearable placeholder="单号 / 关键字"
            @keyup.enter.native="handleSearch" />
        </el-form-item>

        <el-form-item label="单位/个人">
          <el-select v-model="filters.unitType" clearable placeholder="单位/个人">
            <el-option label="单位" value="unit" />
            <el-option label="个人" value="person" />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="filters.approvalStatus" clearable placeholder="状态">
            <el-option label="草稿" value="draft" />
            <el-option label="待审核" value="pending" />
            <el-option label="审核中" value="reviewing" />
            <el-option label="已通过" value="approved" />
            <el-option label="已归档" value="archived" />
          </el-select>
        </el-form-item>

        <el-form-item label="调用单位">
          <el-input v-model.trim="filters.callingUnit" clearable placeholder="调用单位"
            @keyup.enter.native="handleSearch" />
        </el-form-item>

        <el-form-item class="review-filter-form__submit">
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="review-table-card" shadow="never">
      <div class="review-table-card__toolbar">
        <div class="review-table-card__summary">
          当前总共 {{ total }} 条记录。
        </div>
      </div>

      <div class="review-table-wrap">
        <el-table v-loading="loading" :data="rows" style="height: calc(100vh - 352px)" empty-text="暂无调用记录">
          <el-table-column label="序号" width="72" align="center" fixed="left">
            <template slot-scope="scope">
              {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
            </template>
          </el-table-column>

          <el-table-column prop="recordNo" label="单号" min-width="190" fixed="left" />

          <el-table-column label="单位/个人" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="scope.row.unitType === 'unit' ? 'primary' : 'info'" effect="plain">
                {{ unitTypeLabel(scope.row.unitType) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="callingUnit" label="调用单位" min-width="200" show-overflow-tooltip />
          <el-table-column prop="caller" label="调用人" width="120" show-overflow-tooltip />
          <el-table-column prop="handler" label="经办人" width="120" show-overflow-tooltip />
          <el-table-column prop="reason" label="调用原因" min-width="280" show-overflow-tooltip />
          <el-table-column prop="callTime" label="调用时间" width="170" align="center" />
          <el-table-column prop="expectedInTime" label="预计入库" width="170" align="center" />
          <el-table-column prop="selectedInventoryName" label="来源清单" min-width="180" show-overflow-tooltip />
          <el-table-column prop="collectionCount" label="藏品数" width="90" align="center" />

          <el-table-column label="状态" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="statusTagType(scope.row.approvalStatus)" effect="plain">
                {{ approvalLabel(scope.row.approvalStatus) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="updateTime" label="最近更新" width="170" align="center" />

          <el-table-column label="操作" align="center" fixed="right">
            <template slot-scope="scope">
              <div class="review-table-actions">
                <el-button size="mini" type="primary" @click="openReviewDialog(scope.row)">审批</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="review-table-card__pagination">
        <el-pagination :current-page="currentPage" :page-size="pageSize" :page-sizes="pageSizes"
          :total="total" background layout="total, sizes, prev, pager, next, jumper"
          @current-change="handleCurrentChange" @size-change="handleSizeChange" />
      </div>
    </el-card>

    <el-dialog :title="reviewDialogTitle" :visible.sync="reviewDialogVisible" width="1600px" top="3vh"
      :close-on-click-modal="false" append-to-body destroy-on-close class="review-editor-dialog"
      @closed="handleReviewDialogClosed">
      <call-page v-if="reviewDialogVisible" ref="callReview" :record-id="reviewDialogRecordId"
        :record-no-value="reviewDialogRecordNo" mode="view" :show-header="false" :show-step-card="false"
        :embedded="true" />

      <el-card shadow="never" class="review-opinion-card">
        <div slot="header" class="review-opinion-card__header">
          <div class="review-opinion-card__title">审批意见</div>
          <div class="review-opinion-card__meta">当前状态：{{ approvalLabel(reviewDialogStatus) || "--" }}</div>
        </div>

        <el-form ref="approvalFormRef" :model="approvalForm" :rules="approvalRules" label-width="90px"
          class="review-opinion-form">
          <el-form-item label="审批意见" prop="approvalRemark">
            <el-input v-model.trim="approvalForm.approvalRemark" type="textarea" :rows="4" maxlength="300"
              show-word-limit placeholder="请输入审批意见" />
          </el-form-item>
        </el-form>
      </el-card>

      <span slot="footer" class="review-editor-dialog__footer">
        <el-button @click="reviewDialogVisible = false">关闭</el-button>
        <el-button type="danger" plain :loading="reviewActionLoading && reviewActionType === 'reject'"
          @click="submitReview('draft')">
          退回
        </el-button>
        <el-button type="primary" :loading="reviewActionLoading && reviewActionType === 'approve'"
          @click="submitReview('approved')">
          通过
        </el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { collectionCallList, collectionCallUpdate } from "@/api/yewu/sumapi";
import CallPage from "./callpage.vue";

export default {
  name: "CollectionCallReview",
  components: {
    CallPage
  },
  data() {
    return {
      filters: {
        recordNo: "",
        unitType: "",
        approvalStatus: "",
        callingUnit: ""
      },
      loading: false,
      rows: [],
      total: 0,
      currentPage: 1,
      pageSize: 8,
      pageSizes: [8, 16, 24],
      reviewDialogVisible: false,
      reviewDialogTitle: "调用信息审核",
      reviewDialogRecordId: "",
      reviewDialogRecordNo: "",
      reviewDialogStatus: "",
      reviewActionLoading: false,
      reviewActionType: "",
      approvalForm: {
        approvalRemark: ""
      },
      approvalRules: {
        approvalRemark: [{ required: true, message: "请输入审批意见", trigger: "blur" }]
      }
    };
  },
  created() {
    this.fetchList();
  },
  methods: {
    unitTypeLabel(type) {
      return {
        unit: "单位",
        person: "个人"
      }[type] || "--";
    },
    approvalLabel(status) {
      return {
        draft: "草稿",
        pending: "待审核",
        reviewing: "审核中",
        approved: "已通过",
        archived: "已归档"
      }[status] || status;
    },
    statusTagType(status) {
      return {
        draft: "info",
        pending: "warning",
        reviewing: "info",
        approved: "success",
        archived: "success"
      }[status] || "info";
    },
    async fetchList() {
      this.loading = true;
      try {
        const res = await collectionCallList({
          pageNum: this.currentPage,
          pageSize: this.pageSize,
          ...this.filters
        });
        this.rows = (res && res.rows) || [];
        this.total = res && res.total !== undefined ? res.total : this.rows.length;
      } catch (error) {
        this.rows = [];
        this.total = 0;
      }
      this.loading = false;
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
    openReviewDialog(record) {
      this.reviewDialogTitle = "调用信息审核";
      this.reviewDialogRecordId = (record && record.id) || "";
      this.reviewDialogRecordNo = (record && record.recordNo) || "";
      this.reviewDialogStatus = (record && record.approvalStatus) || "";
      this.approvalForm.approvalRemark = "";
      this.reviewDialogVisible = true;
    },
    handleReviewDialogClosed() {
      this.reviewDialogTitle = "调用信息审核";
      this.reviewDialogRecordId = "";
      this.reviewDialogRecordNo = "";
      this.reviewDialogStatus = "";
      this.reviewActionLoading = false;
      this.reviewActionType = "";
      this.approvalForm.approvalRemark = "";
      if (this.$refs.approvalFormRef) {
        this.$refs.approvalFormRef.clearValidate();
      }
    },
    getReviewPayload(nextStatus) {
      const child = this.$refs.callReview;
      if (!child || !child.form) {
        return null;
      }

      const form = child.form || {};
      return {
        id: form.id || this.reviewDialogRecordId,
        recordNo: form.recordNo || this.reviewDialogRecordNo,
        unitType: form.unitType,
        callingUnit: form.callingUnit,
        caller: form.caller,
        handler: form.handler,
        callTime: form.callTime,
        expectedInTime: form.expectedInTime,
        reason: form.reason,
        remarks: form.remarks,
        selectedInventoryId: child.selectedListId,
        approvalStatus: nextStatus,
        approvalRemark: this.approvalForm.approvalRemark
      };
    },
    async submitReview(nextStatus) {
      const approvalFormRef = this.$refs.approvalFormRef;
      if (approvalFormRef) {
        try {
          await approvalFormRef.validate();
        } catch (error) {
          return;
        }
      }

      const payload = this.getReviewPayload(nextStatus);
      if (!payload || !payload.id) {
        this.$message.warning("调用信息尚未加载完成，请稍后再试");
        return;
      }
      if (!payload.selectedInventoryId) {
        this.$message.warning("当前调用清单信息缺失，暂时无法审核");
        return;
      }

      const isApprove = nextStatus === "approved";
      const actionText = isApprove ? "通过" : "退回";
      const targetNo = payload.recordNo || "当前记录";

      try {
        await this.$confirm(`确定将 ${targetNo} 审核${actionText}吗？`, "提示", {
          type: isApprove ? "success" : "warning"
        });
      } catch (error) {
        return;
      }

      this.reviewActionLoading = true;
      this.reviewActionType = isApprove ? "approve" : "reject";
      try {
        await collectionCallUpdate(payload);
        this.$message.success(isApprove ? "审核已通过" : "审核已退回");
        this.reviewDialogVisible = false;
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
.collection-call-review-page {
  padding: 15px;
  /* background:
    radial-gradient(circle at top right, rgba(112, 160, 255, 0.18), transparent 28%),
    linear-gradient(180deg, #f5f8ff 0%, #eef3fb 100%); */
  box-sizing: border-box;
}

.review-header-card,
.review-filter-card,
.review-table-card,
.review-summary-card {
  border: 1px solid #d9e1ec;
  border-radius: 10px;
  background: #ffffff;
}

.review-header-card,
.review-filter-card,
.review-table-card {
  margin-bottom: 16px;
}

.review-header-card /deep/ .el-card__body,
.review-filter-card /deep/ .el-card__body,
.review-table-card /deep/ .el-card__body {
  padding: 18px 20px;
}

.review-summary-card /deep/ .el-card__body {
  height: 100%;
  padding: 18px;
}

.review-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.review-header__main {
  min-width: 0;
}

.review-header__title {
  color: #17365d;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.2;
}

.review-header__desc {
  margin-top: 10px;
  max-width: 760px;
  color: #667085;
  line-height: 1.7;
}

.review-header__actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
}

.review-summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.review-summary-card {
  overflow: hidden;
  background:
    radial-gradient(circle at top right, rgba(74, 144, 226, 0.18), transparent 30%),
    linear-gradient(145deg, #ffffff 0%, #f6f9ff 100%);
}

.review-summary-card__label {
  color: #6c7b91;
  font-size: 13px;
}

.review-summary-card__value {
  margin-top: 14px;
  color: #183b67;
  font-size: 30px;
  font-weight: 700;
}

.review-summary-card__meta {
  margin-top: 10px;
  color: #7b8ba4;
  line-height: 1.6;
}

.review-filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 0;
}

.review-filter-form /deep/ .el-form-item {
  margin-bottom: 0;
  margin-right: 14px;
}

.review-filter-form /deep/ .el-form-item__label {
  padding-right: 10px;
  color: #17365d;
  font-weight: 600;
}

.review-filter-form /deep/ .el-input,
.review-filter-form /deep/ .el-select {
  width: 210px;
}

.review-filter-form__submit {
  margin-right: 0;
}

.review-table-card__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.review-table-card__summary {
  color: #667085;
  line-height: 1.6;
}

.review-table-wrap {
  overflow-x: auto;
}

.review-table {
  min-width: 1680px;
}

.review-table /deep/ th {
  background: #f7faff;
  color: #17365d;
}

.review-table /deep/ td,
.review-table /deep/ th {
  padding: 10px 0;
}

.record-link-button {
  padding: 0;
  color: #2f80ed;
  font-weight: 600;
}

.record-link-button:hover,
.record-link-button:focus {
  color: #1c64d1;
}

.review-table-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
}

.review-table-card__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.review-table-card__pagination /deep/ .el-pagination {
  padding: 0;
}

.review-editor-dialog /deep/ .el-dialog {
  border-radius: 10px;
}

.review-editor-dialog /deep/ .el-dialog__body {
  padding: 16px 20px 10px;
  max-height: calc(100vh - 180px);
  overflow-y: auto;
}

.review-opinion-card {
  margin-top: 2px;
  border: 1px solid #d9e1ec;
  border-radius: 10px;
}

.review-opinion-card /deep/ .el-card__header {
  padding: 12px 16px;
  background: #f8fbff;
  border-bottom: 1px solid #dbe7f6;
}

.review-opinion-card /deep/ .el-card__body {
  padding: 16px 18px 6px;
}

.review-opinion-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.review-opinion-card__title {
  font-size: 16px;
  font-weight: 700;
  color: #16396a;
}

.review-opinion-card__meta {
  color: #6e86a6;
  font-size: 13px;
}

.review-opinion-form /deep/ .el-form-item {
  margin-bottom: 12px;
}

.review-opinion-form /deep/ .el-form-item__label {
  color: #17365d;
  font-weight: 600;
}

.review-opinion-form /deep/ .el-textarea__inner {
  border-radius: 8px;
  border-color: #d7e3f3;
  min-height: 96px;
  background: #fbfdff;
}

.review-editor-dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

@media (max-width: 1400px) {
  .review-summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 1200px) {

  .review-header,
  .review-table-card__toolbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .review-header__actions {
    justify-content: flex-start;
  }
}

@media (max-width: 768px) {
  .collection-call-review-page {
    padding: 12px;
  }

  .review-header-card /deep/ .el-card__body,
  .review-filter-card /deep/ .el-card__body,
  .review-table-card /deep/ .el-card__body {
    padding: 14px;
  }

  .review-summary-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .review-header__actions {
    width: 100%;
  }

  .review-opinion-card__header {
    flex-direction: column;
    align-items: flex-start;
  }

  .review-header__actions .el-button {
    flex: 1;
  }

  .review-filter-form {
    display: block;
  }

  .review-filter-form /deep/ .el-form-item {
    display: block;
    width: 100%;
    margin: 0 0 12px;
  }

  .review-filter-form /deep/ .el-form-item__content,
  .review-filter-form /deep/ .el-input,
  .review-filter-form /deep/ .el-select {
    width: 100%;
  }

  .review-table-actions {
    flex-direction: column;
  }
}
</style>
