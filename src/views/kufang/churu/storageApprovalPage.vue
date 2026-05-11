<template>
  <div class="storage-approval-page">
    <el-card class="storage-approval-filter-card" shadow="never">
      <el-form :inline="true" :model="filters" class="storage-approval-filter-form" @submit.native.prevent>
        <el-form-item label="单号">
          <el-input
            v-model.trim="filters.recordNo"
            clearable
            placeholder="单号 / 关键字"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>

        <el-form-item label="类型">
          <el-select v-model="filters.movementType" clearable placeholder="类型">
            <el-option v-for="item in typeOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="filters.approvalStatus" clearable placeholder="状态">
            <el-option v-for="item in statusOptions" :key="item" :label="item" :value="item" />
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

        <el-form-item class="storage-approval-filter-form__submit">
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="storage-approval-table-card" shadow="never">
      <div class="storage-approval-table-card__toolbar">
        <div class="storage-approval-table-card__summary">当前总共 {{ total }} 条记录。</div>
      </div>

      <div class="storage-approval-table-wrap">
        <el-table
          v-loading="loading"
          :data="rows"
          class="storage-approval-table"
          :empty-text="emptyText"
          style="height: calc(100vh - 352px)"
        >
          <el-table-column label="序号" width="72" align="center" fixed="left">
            <template slot-scope="scope">
              {{ (pagination.page - 1) * pagination.pageSize + scope.$index + 1 }}
            </template>
          </el-table-column>

          <el-table-column :prop="'number'" :label="recordNoLabel" min-width="170" show-overflow-tooltip />

          <el-table-column label="类型" width="100" align="center">
            <template slot-scope="scope">
              <el-tag :type="typeTagType(scope.row.type)" effect="plain">
                {{ scope.row.type || "--" }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="transferOrg" label="移交单位" min-width="150" show-overflow-tooltip />
          <el-table-column prop="receiveOrg" label="接收单位" min-width="150" show-overflow-tooltip />
          <el-table-column prop="receivePerson" label="接收人" width="110" show-overflow-tooltip />
          <el-table-column prop="reason" :label="reasonLabel" min-width="180" show-overflow-tooltip />
          <el-table-column prop="actionAt" :label="actionLabel" width="120" align="center" />
          <el-table-column
            v-if="showExpectedInTime"
            prop="expectedAt"
            label="预计入库时间"
            width="120"
            align="center"
          />

          <el-table-column label="状态" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="statusTagType(scope.row.status)" effect="plain">
                {{ scope.row.status || "--" }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="currentTaskName" label="当前节点" width="120" align="center" show-overflow-tooltip />
          <el-table-column prop="currentApprover" label="当前审批人" width="120" align="center" />

          <el-table-column label="操作" width="200" align="center" fixed="right">
            <template slot-scope="scope">
              <div class="storage-approval-table-actions">
                <el-button size="mini" type="primary" @click="openApprovalDialog(scope.row)">审批</el-button>
                <el-button size="mini" type="warning" plain @click="openProcessDialog(scope.row)">审核流程</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="storage-approval-pagination">
        <el-pagination
          :current-page="pagination.page"
          :page-size="pagination.pageSize"
          :page-sizes="pageSizes"
          :total="total"
          background
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <el-dialog
      :title="dialogTitle"
      :visible.sync="dialogVisible"
      width="1260px"
      top="4vh"
      :close-on-click-modal="false"
      class="storage-approval-dialog"
      @closed="resetDialog"
    >
      <div v-loading="dialogLoading" class="storage-approval-dialog__body">
        <el-form v-if="dialogRecord" label-width="96px" class="storage-approval-form">
          <el-row :gutter="20">
            <el-col :span="6">
              <el-form-item :label="recordNoLabel">
                <el-input :value="dialogRecord.number" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="类型">
                <el-input :value="dialogRecord.type" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="移交单位">
                <el-input :value="dialogRecord.transferOrg" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="移交人">
                <el-input :value="dialogRecord.transferPerson" disabled />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="6">
              <el-form-item label="接收部门">
                <el-input :value="dialogRecord.receiveDept" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="接收单位">
                <el-input :value="dialogRecord.receiveOrg" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="接收人">
                <el-input :value="dialogRecord.receivePerson" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :label="managerLabel">
                <el-input :value="dialogRecord.manager" disabled />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="6">
              <el-form-item :label="actionLabel">
                <el-input :value="dialogRecord.actionAt" disabled />
              </el-form-item>
            </el-col>
            <el-col v-if="showExpectedInTime" :span="6">
              <el-form-item label="预计入库时间">
                <el-input :value="dialogRecord.expectedAt" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="showExpectedInTime ? 12 : 18">
              <el-form-item label="当前节点">
                <el-input :value="dialogRecord.currentTaskName || '--'" disabled />
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item :label="reasonLabel">
            <el-input :value="dialogRecord.reason" type="textarea" :rows="2" disabled />
          </el-form-item>

          <el-form-item label="备注">
            <el-input :value="dialogRecord.remark" type="textarea" :rows="2" disabled />
          </el-form-item>

          <div class="storage-approval-section">
            <div class="storage-approval-section__title">{{ detailTitle }}</div>
            <el-table :data="dialogRecord.details || []" border size="small" empty-text="暂无数据">
              <el-table-column type="index" label="序" width="50" align="center" />
              <el-table-column prop="name" label="藏品名称" min-width="160" show-overflow-tooltip />
              <el-table-column prop="year" label="创作年代" width="100" align="center" />
              <el-table-column prop="size" label="尺寸" min-width="180" show-overflow-tooltip />
              <el-table-column prop="quantity" label="实际数量" width="90" align="center" />
              <el-table-column prop="code" label="藏品登记号" width="120" align="center" />
              <el-table-column prop="form" label="形态形制" width="100" align="center" />
              <el-table-column prop="statusNote" label="现状备注" min-width="140" show-overflow-tooltip />
              <el-table-column prop="storageArea" label="库存区域" min-width="120" show-overflow-tooltip />
            </el-table>
          </div>

          <div class="storage-approval-section">
            <div class="storage-approval-section__title">{{ transferFileTitle }}</div>
            <el-table :data="transferFiles" border size="small" empty-text="暂无数据">
              <el-table-column type="index" label="序" width="50" align="center" />
              <el-table-column prop="mimeType" label="类型说明" min-width="160" show-overflow-tooltip />
              <el-table-column prop="fileName" label="文件名称" min-width="220" show-overflow-tooltip />
              <el-table-column prop="fileSuffix" label="后缀名" width="100" align="center" />
              <el-table-column prop="fileSize" label="大小" width="100" align="center" />
              <el-table-column prop="remark" label="备注" min-width="120" show-overflow-tooltip />
              <el-table-column label="操作" width="100" align="center">
                <template slot-scope="{ row }">
                  <el-button type="text" size="mini" @click="handleFilePreview(row)">查看</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <div class="storage-approval-section">
            <div class="storage-approval-section__title">{{ conditionFileTitle }}</div>
            <el-table :data="conditionFiles" border size="small" empty-text="暂无数据">
              <el-table-column type="index" label="序" width="50" align="center" />
              <el-table-column prop="mimeType" label="类型说明" min-width="160" show-overflow-tooltip />
              <el-table-column prop="fileName" label="文件名称" min-width="220" show-overflow-tooltip />
              <el-table-column prop="fileSuffix" label="后缀名" width="100" align="center" />
              <el-table-column prop="fileSize" label="大小" width="100" align="center" />
              <el-table-column prop="remark" label="备注" min-width="120" show-overflow-tooltip />
              <el-table-column label="操作" width="100" align="center">
                <template slot-scope="{ row }">
                  <el-button type="text" size="mini" @click="handleFilePreview(row)">查看</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <el-form ref="approvalFormRef" :model="approvalForm" :rules="approvalRules" label-width="96px">
            <el-form-item label="审批意见" prop="approvalRemark">
              <el-input
                v-model.trim="approvalForm.approvalRemark"
                type="textarea"
                :rows="4"
                maxlength="300"
                show-word-limit
                placeholder="请输入审批意见"
              />
            </el-form-item>
          </el-form>
        </el-form>
      </div>

      <div slot="footer" class="storage-approval-dialog__footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button plain :loading="reviewActionLoading && reviewActionType === 'reject'" @click="submitApproval('reject')">
          退回
        </el-button>
        <el-button
          type="primary"
          :loading="reviewActionLoading && reviewActionType === 'approve'"
          @click="submitApproval('approve')"
        >
          通过
        </el-button>
      </div>
    </el-dialog>

    <el-dialog
      title="审核流程"
      :visible.sync="processDialogVisible"
      width="1200px"
      top="8vh"
      :close-on-click-modal="false"
      append-to-body
      class="storage-process-dialog"
      @closed="handleProcessDialogClosed"
    >
      <div v-loading="processDialogLoading" class="storage-process-wrap">
        <div class="storage-process-summary">
          <div class="storage-process-summary__item">
            <div class="storage-process-summary__label">单号</div>
            <div class="storage-process-summary__value">{{ processFlowData.recordNo || "--" }}</div>
          </div>
          <div class="storage-process-summary__item">
            <div class="storage-process-summary__label">审批状态</div>
            <div class="storage-process-summary__value">{{ processFlowData.approvalStatus || "--" }}</div>
          </div>
          <div class="storage-process-summary__item">
            <div class="storage-process-summary__label">当前节点</div>
            <div class="storage-process-summary__value">{{ processFlowData.currentTaskName || "--" }}</div>
          </div>
          <div class="storage-process-summary__item">
            <div class="storage-process-summary__label">当前审批人</div>
            <div class="storage-process-summary__value">{{ processFlowData.currentApprover || "--" }}</div>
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

      <div slot="footer" class="storage-process-dialog__footer">
        <el-button @click="processDialogVisible = false">关闭</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  collectionFileList,
  collectionFilePreview,
  storageMovementApprovalList,
  storageMovementApprove,
  storageMovementDetail,
  storageMovementProcessFlow,
  storageMovementReject
} from "@/api/yewu/sumapi";
import { formatDialogDate, normalizeFileRows, normalizeMovementRows } from "./storageMovement";

const typeOptions = ["调用", "修复"];
const statusOptions = ["待审批", "审批中"];
const pageSizes = [8, 16, 24];

function createEmptyProcessFlow() {
  return {
    id: null,
    recordNo: "",
    approvalStatus: "",
    currentTaskName: "",
    currentApprover: "",
    processFinished: false,
    logList: []
  };
}

function normalizeApprovalRows(rows) {
  return normalizeMovementRows(rows).map((item) => ({
    ...item,
    actionAt: formatDialogDate(item.actionTime),
    expectedAt: formatDialogDate(item.expectedInTime),
    remark: item.remarks || item.remark || "",
    details: item.details || []
  }));
}

export default {
  name: "StorageApprovalPage",
  props: {
    direction: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      filters: {
        recordNo: "",
        movementType: "",
        approvalStatus: "",
        receiveOrg: ""
      },
      typeOptions,
      statusOptions,
      pageSizes,
      pagination: {
        page: 1,
        pageSize: 8
      },
      loading: false,
      total: 0,
      rows: [],
      dialogVisible: false,
      dialogLoading: false,
      dialogRecord: null,
      transferFiles: [],
      conditionFiles: [],
      reviewActionLoading: false,
      reviewActionType: "",
      approvalForm: {
        approvalRemark: ""
      },
      approvalRules: {},
      processDialogVisible: false,
      processDialogLoading: false,
      processFlowData: createEmptyProcessFlow()
    };
  },
  computed: {
    isOutbound() {
      return this.direction === "出库";
    },
    dialogTitle() {
      return this.isOutbound ? "藏品出库审批" : "藏品入库审批";
    },
    recordNoLabel() {
      return this.isOutbound ? "出库单号" : "入库单号";
    },
    reasonLabel() {
      return this.isOutbound ? "出库原因" : "入库原因";
    },
    actionLabel() {
      return this.isOutbound ? "出库时间" : "入库时间";
    },
    managerLabel() {
      return this.isOutbound ? "经办人" : "库房管理员";
    },
    detailTitle() {
      return this.isOutbound ? "出库单明细" : "入库单明细";
    },
    transferFileTitle() {
      return this.isOutbound ? "藏品出库交接表" : "藏品入库交接表";
    },
    conditionFileTitle() {
      return this.isOutbound ? "重要藏品交接现状描述表" : "藏品现状描述表";
    },
    showExpectedInTime() {
      return this.isOutbound;
    },
    emptyText() {
      return this.isOutbound ? "暂无藏品出库审批记录" : "暂无藏品入库审批记录";
    },
    transferBizType() {
      return this.isOutbound ? "cpckjj" : "cprkjj";
    },
    conditionBizType() {
      return this.isOutbound ? "cpzzjj" : "cpxzms";
    }
  },
  created() {
    this.fetchList();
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
        待审批: "warning",
        审批中: "info",
        已完成: "success"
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
        const res = await storageMovementApprovalList({
          pageNum: this.pagination.page,
          pageSize: this.pagination.pageSize,
          direction: this.direction,
          recordNo: this.filters.recordNo || undefined,
          movementType: this.filters.movementType || undefined,
          approvalStatus: this.filters.approvalStatus || undefined,
          receiveOrg: this.filters.receiveOrg || undefined
        });
        this.rows = normalizeApprovalRows((res && res.rows) || []);
        this.total = res && res.total !== undefined ? res.total : this.rows.length;
      } catch (error) {
        this.rows = [];
        this.total = 0;
        this.$message.error(this.isOutbound ? "出库审批列表加载失败" : "入库审批列表加载失败");
      } finally {
        this.loading = false;
      }
    },
    handleSearch() {
      this.pagination.page = 1;
      this.fetchList();
    },
    handlePageChange(page) {
      this.pagination.page = page;
      this.fetchList();
    },
    handleSizeChange(size) {
      this.pagination.pageSize = size;
      this.pagination.page = 1;
      this.fetchList();
    },
    async openApprovalDialog(row) {
      if (!row || !row.id) {
        this.$message.warning("审批记录不存在");
        return;
      }

      this.dialogVisible = true;
      this.dialogLoading = true;
      this.dialogRecord = { ...row };
      this.transferFiles = [];
      this.conditionFiles = [];
      this.approvalForm = {
        approvalRemark: ""
      };

      try {
        const [detailRes, transferRes, conditionRes] = await Promise.all([
          storageMovementDetail({ id: row.id }),
          collectionFileList({
            bizType: this.transferBizType,
            bizld: row.number || ""
          }),
          collectionFileList({
            bizType: this.conditionBizType,
            bizld: row.number || ""
          })
        ]);
        const detailData = normalizeApprovalRows([(detailRes && detailRes.data) || {}])[0] || row;
        this.dialogRecord = detailData;
        this.transferFiles = normalizeFileRows((transferRes && (transferRes.data || transferRes.rows)) || []);
        this.conditionFiles = normalizeFileRows((conditionRes && (conditionRes.data || conditionRes.rows)) || []);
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
    resetDialog() {
      this.dialogVisible = false;
      this.dialogLoading = false;
      this.dialogRecord = null;
      this.transferFiles = [];
      this.conditionFiles = [];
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
      if (!this.dialogRecord || !this.dialogRecord.id) {
        this.$message.warning("审批记录不存在");
        return;
      }

      const isApprove = action === "approve";
      const request = isApprove ? storageMovementApprove : storageMovementReject;
      const actionText = isApprove ? "通过" : "退回";

      try {
        await this.$confirm(`确定将 ${this.dialogRecord.number || "--"} 审批${actionText}吗？`, "提示", {
          type: isApprove ? "success" : "warning"
        });
      } catch (error) {
        return;
      }

      this.reviewActionLoading = true;
      this.reviewActionType = action;
      try {
        await request({
          id: this.dialogRecord.id,
          recordNo: this.dialogRecord.number,
          approvalRemark: this.approvalForm.approvalRemark
        });
        this.$message.success(isApprove ? "审批已通过" : "审批已退回");
        this.dialogVisible = false;
        await this.fetchList();
      } catch (error) {
        this.$message.error("审批失败");
      } finally {
        this.reviewActionLoading = false;
        this.reviewActionType = "";
      }
    },
    async openProcessDialog(row) {
      if (!row || !row.id) {
        this.$message.warning("审批记录不存在");
        return;
      }

      this.processDialogVisible = true;
      this.processDialogLoading = true;
      try {
        const response = await storageMovementProcessFlow({
          id: row.id,
          recordNo: row.number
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
    },
    async handleFilePreview(row) {
      if (!row || !row.id) {
        this.$message.warning("附件信息不存在");
        return;
      }
      try {
        const blob = await collectionFilePreview(row.id);
        const previewUrl = window.URL.createObjectURL(blob);
        window.open(previewUrl, "_blank");
        window.setTimeout(() => window.URL.revokeObjectURL(previewUrl), 1000 * 60);
      } catch (error) {
        this.$message.error("附件预览失败");
      }
    }
  }
};
</script>

<style scoped>
.storage-approval-page {
  padding: 16px;
  min-height: 100%;
  background: #eef4fb;
}

.storage-approval-filter-card,
.storage-approval-table-card {
  border: 1px solid #dbe7f6;
  border-radius: 12px;
  box-shadow: none;
}

.storage-approval-filter-card {
  margin-bottom: 16px;
}

.storage-approval-filter-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 8px;
}

.storage-approval-filter-form ::v-deep .el-form-item {
  margin-right: 0;
  margin-bottom: 0;
}

.storage-approval-filter-form ::v-deep .el-form-item__label {
  padding-right: 10px;
  color: #16375b;
  font-weight: 700;
}

.storage-approval-filter-form ::v-deep .el-input,
.storage-approval-filter-form ::v-deep .el-select {
  width: 220px;
}

.storage-approval-filter-form__submit {
  margin-left: auto;
}

.storage-approval-table-card__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.storage-approval-table-card__summary {
  color: #315072;
  font-size: 14px;
}

.storage-approval-table-wrap {
  overflow: hidden;
}

.storage-approval-table ::v-deep .el-table__header-wrapper th {
  background: #f4f8fd;
  color: #173a5e;
}

.storage-approval-table-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.storage-approval-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.storage-approval-dialog__body {
  max-height: calc(100vh - 180px);
  overflow: auto;
}

.storage-approval-form ::v-deep .el-form-item {
  margin-bottom: 16px;
}

.storage-approval-form ::v-deep .el-input.is-disabled .el-input__inner,
.storage-approval-form ::v-deep .el-textarea.is-disabled .el-textarea__inner {
  color: #3d556e;
}

.storage-approval-section {
  margin-bottom: 18px;
}

.storage-approval-section__title {
  margin-bottom: 10px;
  padding-left: 10px;
  border-left: 4px solid #2f76ff;
  color: #183a5d;
  font-size: 14px;
  font-weight: 700;
}

.storage-approval-dialog__footer,
.storage-process-dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.storage-process-wrap {
  min-height: 260px;
}

.storage-process-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.storage-process-summary__item {
  padding: 14px 16px;
  border: 1px solid #dce7f6;
  border-radius: 10px;
  background: #f7faff;
}

.storage-process-summary__label {
  margin-bottom: 6px;
  color: #6b8198;
  font-size: 13px;
}

.storage-process-summary__value {
  color: #173a5e;
  font-size: 15px;
  font-weight: 700;
}

@media (max-width: 1280px) {
  .storage-process-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .storage-approval-filter-form__submit {
    margin-left: 0;
  }

  .storage-approval-filter-form ::v-deep .el-input,
  .storage-approval-filter-form ::v-deep .el-select {
    width: 100%;
  }

  .storage-process-summary {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
