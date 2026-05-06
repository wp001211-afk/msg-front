<template>
  <div class="person-access-approval-page">
    <el-card class="person-access-approval-filter-card" shadow="never">
      <el-form
        :inline="true"
        :model="filters"
        class="person-access-approval-filter-form"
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

        <el-form-item label="人员">
          <el-input
            v-model.trim="filters.personName"
            clearable
            placeholder="入库人员"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="filters.approvalStatus" clearable placeholder="状态">
            <el-option v-for="item in approvalStatusOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>

        <el-form-item label="事由">
          <el-input
            v-model.trim="filters.reason"
            clearable
            placeholder="事由关键词"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>

        <el-form-item class="person-access-approval-filter-form__submit">
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="person-access-approval-table-card" shadow="never">
      <div class="person-access-approval-table-card__toolbar">
        <div class="person-access-approval-table-card__summary">
          当前总共 {{ total }} 条记录。
        </div>
      </div>

      <div class="person-access-approval-table-wrap">
        <el-table
          v-loading="loading"
          :data="rows"
          class="person-access-approval-table"
          empty-text="暂无审批记录"
          style="height: calc(100vh - 352px)"
        >
          <el-table-column label="序号" width="72" align="center">
            <template slot-scope="scope">
              {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
            </template>
          </el-table-column>

          <el-table-column prop="recordNo" label="单号" min-width="210" show-overflow-tooltip />
          <el-table-column prop="personName" label="入库人员" min-width="140" show-overflow-tooltip />
          <el-table-column prop="reason" label="事由" min-width="280" show-overflow-tooltip />
          <el-table-column prop="entryTime" label="进库时间" width="140" align="center" />
          <el-table-column prop="leaveTime" label="离库时间" width="140" align="center" />
          <el-table-column prop="currentTaskName" label="当前节点" width="140" align="center" show-overflow-tooltip />
          <el-table-column prop="currentApprover" label="当前审批人" width="120" align="center" />

          <el-table-column label="状态" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="approvalTagType(scope.row.approvalStatus)" effect="plain">
                {{ scope.row.approvalStatus || "--" }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="200" align="center">
            <template slot-scope="scope">
              <div class="person-access-approval-table-actions">
                <el-button size="mini" type="primary" @click="openApprovalDialog(scope.row)">审批</el-button>
                <el-button size="mini" type="warning" plain @click="openProcessDialog(scope.row)">审核流程</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="person-access-approval-pagination">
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
      custom-class="person-access-approval-dialog"
      title="人员进出库审批"
      top="40px"
      width="960px"
      @closed="resetDialog"
    >
      <div v-loading="dialogLoading" class="person-access-approval-dialog__content">
        <div v-if="activeRecord">
          <el-form
            ref="approvalFormRef"
            :model="approvalForm"
            :rules="approvalFormRules"
            class="person-access-approval-form"
            label-width="96px"
          >
            <div class="person-access-approval-form__grid">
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

              <el-form-item label="当前状态">
                <el-input :value="activeRecord.approvalStatus || '--'" disabled />
              </el-form-item>

              <el-form-item label="当前节点">
                <el-input :value="activeRecord.currentTaskName || '--'" disabled />
              </el-form-item>

              <el-form-item label="当前审批人">
                <el-input :value="activeRecord.currentApprover || '--'" disabled />
              </el-form-item>
            </div>

            <el-form-item label="事由">
              <el-input :value="activeRecord.reason" :rows="6" disabled type="textarea" />
            </el-form-item>

            <el-form-item label="审批意见" prop="approvalRemark">
              <el-input
                v-model.trim="approvalForm.approvalRemark"
                :rows="5"
                maxlength="300"
                placeholder="请输入审批意见"
                show-word-limit
                type="textarea"
              />
            </el-form-item>
          </el-form>
        </div>
      </div>

      <div slot="footer" class="person-access-approval-dialog__footer">
        <el-button @click="closeDialog">取消</el-button>
        <el-button
          :loading="reviewActionLoading && reviewActionType === 'reject'"
          type="danger"
          plain
          @click="submitApproval('reject')"
        >
          退回
        </el-button>
        <el-button
          :loading="reviewActionLoading && reviewActionType === 'approve'"
          type="primary"
          @click="submitApproval('approve')"
        >
          通过
        </el-button>
      </div>
    </el-dialog>

    <el-dialog
      :visible.sync="processDialogVisible"
      :close-on-click-modal="false"
      append-to-body
      custom-class="person-access-process-dialog"
      title="审核流程"
      top="8vh"
      width="1200px"
      @closed="handleProcessDialogClosed"
    >
      <div v-loading="processDialogLoading" class="person-access-process-wrap">
        <div class="person-access-process-summary">
          <div class="person-access-process-summary__item">
            <div class="person-access-process-summary__label">单号</div>
            <div class="person-access-process-summary__value">{{ processFlowData.recordNo || "--" }}</div>
          </div>
          <div class="person-access-process-summary__item">
            <div class="person-access-process-summary__label">审批状态</div>
            <div class="person-access-process-summary__value">{{ processFlowData.approvalStatus || "--" }}</div>
          </div>
          <div class="person-access-process-summary__item">
            <div class="person-access-process-summary__label">当前节点</div>
            <div class="person-access-process-summary__value">{{ processFlowData.currentTaskName || "--" }}</div>
          </div>
          <div class="person-access-process-summary__item">
            <div class="person-access-process-summary__label">当前审批人</div>
            <div class="person-access-process-summary__value">{{ processFlowData.currentApprover || "--" }}</div>
          </div>
        </div>

        <el-table :data="processFlowData.logList" border empty-text="当前记录暂无审批日志">
          <el-table-column label="序号" width="72" align="center">
            <template slot-scope="scope">
              {{ scope.$index + 1 }}
            </template>
          </el-table-column>
          <el-table-column prop="nodeName" label="流程节点" min-width="160" show-overflow-tooltip />
          <el-table-column prop="assignee" label="处理人" width="120" align="center" />
          <el-table-column label="处理结果" width="120" align="center">
            <template slot-scope="scope">
              <el-tag :type="logActionTagType(scope.row.action)" effect="plain">
                {{ scope.row.actionLabel || "--" }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="remark" label="审批意见" min-width="260" show-overflow-tooltip />
          <el-table-column prop="startTime" label="开始时间" width="180" align="center" />
          <el-table-column prop="endTime" label="完成时间" width="180" align="center" />
        </el-table>
      </div>

      <div slot="footer" class="person-access-process-dialog__footer">
        <el-button @click="processDialogVisible = false">关闭</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  personAccessApprovalList,
  personAccessApprove,
  personAccessDetail,
  personAccessProcessFlow,
  personAccessReject
} from "@/api/yewu/sumapi";

function createEmptyProcessFlow() {
  return {
    id: null,
    recordNo: "",
    approvalStatus: "",
    currentTaskName: "",
    currentApprover: "",
    logList: []
  };
}

export default {
  name: "PersonAccessApproval",
  data() {
    return {
      filters: {
        recordNo: "",
        personName: "",
        approvalStatus: "",
        reason: ""
      },
      rows: [],
      total: 0,
      loading: false,
      currentPage: 1,
      pageSize: 8,
      pageSizes: [8, 16, 24],
      approvalStatusOptions: ["未审核", "审批中"],
      dialogVisible: false,
      dialogLoading: false,
      activeRecord: null,
      reviewActionLoading: false,
      reviewActionType: "",
      approvalForm: {
        approvalRemark: ""
      },
      approvalFormRules: {},
      processDialogVisible: false,
      processDialogLoading: false,
      processFlowData: createEmptyProcessFlow()
    };
  },
  created() {
    this.fetchList();
  },
  methods: {
    approvalTagType(status) {
      return {
        未审核: "warning",
        审批中: "info",
        已通过: "success",
        已退回: "danger"
      }[status] || "info";
    },
    logActionTagType(action) {
      return {
        submit: "warning",
        approve: "success",
        reject: "danger",
        pending: "info",
        completed: ""
      }[action] || "info";
    },
    async fetchList() {
      this.loading = true;
      try {
        const response = await personAccessApprovalList({
          pageNum: this.currentPage,
          pageSize: this.pageSize,
          ...this.filters
        });
        this.rows = (response && response.rows) || [];
        this.total = response && response.total !== undefined ? response.total : this.rows.length;
      } catch (error) {
        console.error("加载审批列表失败:", error);
        this.rows = [];
        this.total = 0;
        this.$message.error("加载审批列表失败");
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
        return;
      }

      this.dialogVisible = true;
      this.dialogLoading = true;
      try {
        const response = await personAccessDetail({ id: record.id });
        this.activeRecord = { ...((response && response.data) || record) };
        this.approvalForm = {
          approvalRemark: ""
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
      this.dialogVisible = false;
      this.dialogLoading = false;
      this.activeRecord = null;
      this.reviewActionLoading = false;
      this.reviewActionType = "";
      this.approvalForm = {
        approvalRemark: ""
      };
      if (this.$refs.approvalFormRef) {
        this.$refs.approvalFormRef.clearValidate();
      }
    },
    async submitApproval(action) {
      if (!this.activeRecord || !this.activeRecord.id) {
        this.$message.warning("审批记录不存在");
        return;
      }

      const isApprove = action === "approve";
      const actionText = isApprove ? "通过" : "退回";
      const request = isApprove ? personAccessApprove : personAccessReject;

      try {
        await this.$confirm(`确定将 ${this.activeRecord.recordNo} 审批${actionText}吗？`, "提示", {
          type: isApprove ? "success" : "warning"
        });
      } catch (error) {
        return;
      }

      this.reviewActionLoading = true;
      this.reviewActionType = action;
      try {
        await request({
          id: this.activeRecord.id,
          recordNo: this.activeRecord.recordNo,
          approvalRemark: this.approvalForm.approvalRemark
        });
        this.$message.success(isApprove ? "审批已通过" : "审批已退回");
        this.closeDialog();
        await this.fetchList();
      } catch (error) {
        console.error("审批失败:", error);
        this.$message.error("审批失败");
      } finally {
        this.reviewActionLoading = false;
        this.reviewActionType = "";
      }
    },
    async openProcessDialog(record) {
      if (!record || !record.id) {
        this.$message.warning("审批记录不存在");
        return;
      }

      this.processDialogVisible = true;
      this.processDialogLoading = true;
      try {
        const response = await personAccessProcessFlow({
          id: record.id,
          recordNo: record.recordNo
        });
        this.processFlowData = {
          ...createEmptyProcessFlow(),
          ...((response && response.data) || {}),
          logList: (((response && response.data) || {}).logList || []).map((item) => ({ ...item }))
        };
      } catch (error) {
        this.$message.error("审核流程加载失败");
      } finally {
        this.processDialogLoading = false;
      }
    },
    handleProcessDialogClosed() {
      this.processDialogVisible = false;
      this.processDialogLoading = false;
      this.processFlowData = createEmptyProcessFlow();
    }
  }
};
</script>

<style scoped>
.person-access-approval-page {
  min-height: calc(100vh - 84px);
  padding: 15px;
  background: #eef4fb;
  box-sizing: border-box;
}

.person-access-approval-filter-card,
.person-access-approval-table-card {
  border: 1px solid #d9e1ec;
  border-radius: 10px;
  background: #ffffff;
}

.person-access-approval-filter-card {
  margin-bottom: 16px;
}

.person-access-approval-filter-card /deep/ .el-card__body,
.person-access-approval-table-card /deep/ .el-card__body {
  padding: 18px 20px;
}

.person-access-approval-filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 0;
}

.person-access-approval-filter-form /deep/ .el-form-item {
  margin-bottom: 0;
  margin-right: 14px;
}

.person-access-approval-filter-form /deep/ .el-form-item__label {
  padding-right: 10px;
  color: #17365d;
  font-weight: 600;
}

.person-access-approval-filter-form /deep/ .el-input,
.person-access-approval-filter-form /deep/ .el-select {
  width: 210px;
}

.person-access-approval-filter-form__submit {
  margin-right: 0;
}

.person-access-approval-table-card__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.person-access-approval-table-card__summary {
  flex: 1;
  min-width: 260px;
  color: #667085;
  line-height: 1.6;
}

.person-access-approval-table-wrap {
  overflow-x: auto;
}

.person-access-approval-table /deep/ th {
  background: #f7faff;
  color: #17365d;
}

.person-access-approval-table /deep/ td,
.person-access-approval-table /deep/ th {
  padding: 10px 0;
}

.person-access-approval-table-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
}

.person-access-approval-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.person-access-approval-pagination /deep/ .el-pagination {
  padding: 0;
}

.person-access-approval-page /deep/ .person-access-approval-dialog,
.person-access-approval-page /deep/ .person-access-process-dialog {
  border-radius: 8px;
  overflow: hidden;
}

.person-access-approval-page /deep/ .person-access-approval-dialog .el-dialog__header,
.person-access-approval-page /deep/ .person-access-process-dialog .el-dialog__header {
  padding: 16px 20px;
  border-bottom: 1px solid #d9e1ec;
}

.person-access-approval-page /deep/ .person-access-approval-dialog .el-dialog__title,
.person-access-approval-page /deep/ .person-access-process-dialog .el-dialog__title {
  color: #17365d;
  font-size: 18px;
  font-weight: 600;
}

.person-access-approval-page /deep/ .person-access-approval-dialog .el-dialog__body,
.person-access-approval-page /deep/ .person-access-process-dialog .el-dialog__body {
  padding: 20px 20px 12px;
}

.person-access-approval-page /deep/ .person-access-approval-dialog .el-dialog__footer,
.person-access-approval-page /deep/ .person-access-process-dialog .el-dialog__footer {
  padding: 12px 20px 18px;
  border-top: 1px solid #d9e1ec;
  background: #ffffff;
}

.person-access-approval-dialog__content {
  background: #ffffff;
}

.person-access-approval-form__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 18px;
}

.person-access-approval-form__grid /deep/ .el-form-item {
  margin-bottom: 18px;
}

.person-access-approval-form /deep/ .el-form-item__label {
  color: #17365d;
  font-weight: 600;
}

.person-access-approval-dialog__footer,
.person-access-process-dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.person-access-process-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.person-access-process-summary__item {
  padding: 14px 16px;
  border: 1px solid #d9e1ec;
  border-radius: 8px;
  background: #f8fbff;
}

.person-access-process-summary__label {
  margin-bottom: 8px;
  color: #667085;
  font-size: 13px;
}

.person-access-process-summary__value {
  color: #17365d;
  font-size: 15px;
  font-weight: 600;
  word-break: break-all;
}

@media (max-width: 1200px) {
  .person-access-approval-table-card__toolbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .person-access-approval-filter-form {
    display: block;
  }
}

@media (max-width: 768px) {
  .person-access-approval-page {
    padding: 12px;
  }

  .person-access-approval-filter-card /deep/ .el-card__body,
  .person-access-approval-table-card /deep/ .el-card__body {
    padding: 14px;
  }

  .person-access-approval-filter-form {
    display: block;
    width: 100%;
  }

  .person-access-approval-filter-form /deep/ .el-form-item {
    display: block;
    width: 100%;
    margin: 0 0 12px;
  }

  .person-access-approval-filter-form /deep/ .el-form-item__content,
  .person-access-approval-filter-form /deep/ .el-input,
  .person-access-approval-filter-form /deep/ .el-select {
    width: 100%;
  }

  .person-access-approval-table-actions {
    flex-direction: column;
  }

  .person-access-approval-table-card__summary {
    min-width: 100%;
  }

  .person-access-approval-form__grid,
  .person-access-process-summary {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }

  .person-access-approval-page /deep/ .person-access-approval-dialog,
  .person-access-approval-page /deep/ .person-access-process-dialog {
    width: calc(100vw - 24px) !important;
    margin-top: 12vh !important;
  }
}
</style>
