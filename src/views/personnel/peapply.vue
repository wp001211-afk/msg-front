<template>
  <div class="person-access-page">
    <el-card class="person-access-filter-card" shadow="never">
      <el-form :inline="true" :model="filters" class="person-access-filter-form" @submit.native.prevent>
        <el-form-item label="单号">
          <el-input
            v-model.trim="filters.recordNo"
            clearable
            placeholder="单号 / 关键字"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="filters.status" clearable placeholder="状态">
            <el-option v-for="item in statusOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>

        <el-form-item label="人员">
          <el-select v-model="filters.personName" clearable filterable placeholder="请选择入库人员">
            <el-option
              v-for="item in personFilterOptions"
              :key="'filter-' + item.value"
              :label="item.label"
              :value="item.value"
            />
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

        <el-form-item class="person-access-filter-form__submit">
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="person-access-table-card" shadow="never">
      <div class="person-access-table-card__toolbar">
        <div class="person-access-table-card__summary">
          当前总共 {{ filteredRows.length }} 条记录，可直接新增、查看并维护人员进出库申请信息。
        </div>
        <el-button type="primary" icon="el-icon-plus" @click="openCreateDialog">新增</el-button>
      </div>

      <div class="person-access-table-wrap">
        <el-table
          :data="pagedRows"
          class="person-access-table"
          empty-text="暂无人员进出库申请"
          style="height: calc(100vh - 352px)"
        >
          <el-table-column label="序号" width="72" align="center">
            <template slot-scope="scope">
              {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
            </template>
          </el-table-column>

          <el-table-column prop="recordNo" label="单号" min-width="210" show-overflow-tooltip />
          <el-table-column prop="personName" label="入库人员" min-width="120" show-overflow-tooltip />
          <el-table-column prop="reason" label="事由" min-width="260" show-overflow-tooltip />
          <el-table-column prop="entryTime" label="进库时间" width="130" align="center" />
          <el-table-column prop="leaveTime" label="离库时间" width="130" align="center" />

          <el-table-column label="状态" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="statusTagType(scope.row.status)" effect="plain">
                {{ scope.row.status || "--" }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="320" align="center">
            <template slot-scope="scope">
              <div class="person-access-table-actions">
                <el-button size="mini" type="primary" @click="handleView(scope.row)">查看</el-button>
                <el-button
                  v-if="canSubmitRecord(scope.row)"
                  size="mini"
                  type="success"
                  plain
                  @click="handleSubmit(scope.row)"
                >
                  提交
                </el-button>
                <el-button size="mini" type="warning" plain @click="openProcessDialog(scope.row)">
                  审核流程
                </el-button>
                <el-button size="mini" type="danger" plain @click="removeRow(scope.row)">删除</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="person-access-pagination">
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
      :destroy-on-close="true"
      custom-class="person-access-dialog"
      :title="dialogTitle"
      top="18px"
      width="96%"
      @closed="resetDialog"
    >
      <div v-loading="dialogLoading" class="person-access-dialog__content">
        <el-steps :active="dialogStep" align-center class="person-access-dialog__steps">
          <el-step v-for="item in steps" :key="item" :title="item" />
        </el-steps>

        <div class="person-access-dialog__panel">
          <el-form
            ref="createFormRef"
            :model="createForm"
            :rules="createFormRules"
            class="person-access-form"
            label-width="84px"
          >
            <div class="person-access-form__grid">
              <el-form-item label="单号" prop="recordNo">
                <el-input v-model="createForm.recordNo" disabled placeholder="系统自动生成" />
              </el-form-item>

              <el-form-item label="入库人员" prop="personName">
                <user-popup-select
                  v-model="createForm.personName"
                  :disabled="dialogReadonly"
                  title="选择入库人员"
                  placeholder="请选择入库人员"
                />
              </el-form-item>

              <el-form-item label="进库时间" prop="entryTime">
                <el-date-picker
                  v-model="createForm.entryTime"
                  :disabled="dialogReadonly"
                  class="person-access-date-picker"
                  placeholder="进库时间"
                  type="date"
                  value-format="yyyy-MM-dd"
                />
              </el-form-item>

              <el-form-item label="离库时间" prop="leaveTime">
                <el-date-picker
                  v-model="createForm.leaveTime"
                  :disabled="dialogReadonly"
                  class="person-access-date-picker"
                  placeholder="离库时间"
                  type="date"
                  value-format="yyyy-MM-dd"
                />
              </el-form-item>

              <el-form-item label="状态">
                <el-input :value="createForm.status || '--'" disabled />
              </el-form-item>

              <el-form-item label="审批状态">
                <el-input :value="createForm.approvalStatus || '--'" disabled />
              </el-form-item>

              <el-form-item label="当前节点">
                <el-input :value="createForm.currentTaskName || '--'" disabled />
              </el-form-item>

              <el-form-item label="当前审批人">
                <el-input :value="createForm.currentApprover || '--'" disabled />
              </el-form-item>
            </div>

            <el-form-item class="person-access-form__reason" label="事由" prop="reason">
              <el-input
                v-model.trim="createForm.reason"
                :disabled="dialogReadonly"
                :rows="8"
                maxlength="500"
                placeholder="事由"
                show-word-limit
                type="textarea"
              />
            </el-form-item>
          </el-form>
        </div>
      </div>

      <div slot="footer" class="person-access-dialog__footer">
        <el-button @click="closeDialog">取消</el-button>
        <el-button v-if="!dialogReadonly" :loading="dialogSubmitLoading" type="primary" @click="submitCreateForm">
          保存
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
  personAccessDelete,
  personAccessDetail,
  personAccessList,
  personAccessProcessFlow,
  personAccessSave,
  personAccessSubmit,
  personAccessUpdate
} from "@/api/yewu/sumapi";
import UserPopupSelect from "@/components/UserPopupSelect";
import { fetchAllUserOptions, mergeCurrentUserOptions } from "../common/userOptions";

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
  name: "PersonAccessApplyList",
  components: {
    UserPopupSelect
  },
  data() {
    return {
      filters: {
        recordNo: "",
        status: "",
        personName: "",
        reason: ""
      },
      rows: [],
      currentPage: 1,
      pageSize: 20,
      pageSizes: [20, 50, 100],
      statusOptions: ["新增", "审批中", "已完成", "已退回"],
      dialogVisible: false,
      dialogLoading: false,
      dialogSubmitLoading: false,
      dialogMode: "create",
      dialogReadonly: false,
      dialogStep: 0,
      steps: ["填写申请表", "审批流程", "打印并上传审批表"],
      createForm: this.createEmptyForm(),
      userOptions: [],
      createFormRules: {
        personName: [{ required: true, message: "请选择入库人员", trigger: "change" }],
        entryTime: [{ required: true, message: "请选择进库时间", trigger: "change" }],
        leaveTime: [{ required: true, message: "请选择离库时间", trigger: "change" }],
        reason: [{ required: true, message: "请输入事由", trigger: "blur" }]
      },
      processDialogVisible: false,
      processDialogLoading: false,
      processFlowData: createEmptyProcessFlow()
    };
  },
  computed: {
    filteredRows() {
      return this.rows.filter((item) => {
        return (
          this.includesAny([item.recordNo, item.personName, item.reason], this.filters.recordNo) &&
          this.includes(item.personName, this.filters.personName) &&
          this.includes(item.reason, this.filters.reason) &&
          this.equals(item.status, this.filters.status)
        );
      });
    },
    pagedRows() {
      const start = (this.currentPage - 1) * this.pageSize;
      return this.filteredRows.slice(start, start + this.pageSize);
    },
    dialogTitle() {
      if (this.dialogMode === "create") {
        return "新增申请";
      }
      return this.dialogReadonly ? "查看申请" : "编辑申请";
    },
    personFilterOptions() {
      return mergeCurrentUserOptions(this.userOptions, this.filters.personName);
    },
    personDialogOptions() {
      return mergeCurrentUserOptions(this.userOptions, this.createForm.personName);
    }
  },
  created() {
    this.loadRows();
    this.loadUserOptions();
  },
  methods: {
    async loadUserOptions() {
      try {
        this.userOptions = await fetchAllUserOptions();
      } catch (error) {
        this.userOptions = [];
      }
    },
    async loadRows() {
      try {
        const response = await personAccessList({
          pageNum: 1,
          pageSize: 9999,
          ...this.filters
        });
        this.rows = (response && response.rows) || [];
        this.syncCurrentPage();
      } catch (error) {
        console.error("加载数据失败:", error);
        this.$message.error("加载数据失败");
        this.rows = [];
      }
    },
    createEmptyForm() {
      return {
        id: null,
        recordNo: "",
        personName: "",
        entryTime: "",
        leaveTime: "",
        reason: "",
        status: "新增",
        approvalStatus: "未审核",
        approvalRemark: "",
        currentApprover: "",
        currentTaskName: "",
        departmentOpinion: "",
        leaderApproval: "",
        directorApproval: "",
        attachmentStatus: "待补附件",
        attachments: []
      };
    },
    includes(source, keyword) {
      return !keyword || String(source || "").toLowerCase().includes(String(keyword).toLowerCase());
    },
    includesAny(sources, keyword) {
      return !keyword || (sources || []).some((item) => this.includes(item, keyword));
    },
    equals(source, target) {
      return !target || source === target;
    },
    statusTagType(status) {
      if (!status) {
        return "info";
      }
      const [draftStatus, reviewingStatus, completedStatus, returnedStatus] = this.statusOptions;
      if (status === draftStatus) {
        return "warning";
      }
      if (status === reviewingStatus) {
        return "info";
      }
      if (status === completedStatus) {
        return "success";
      }
      if (status === returnedStatus) {
        return "danger";
      }
      return "info";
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
    canEditRecord(record) {
      return Boolean(record) && (record.status === "新增" || record.status === "已退回");
    },
    canSubmitRecord(record) {
      return this.canEditRecord(record) && !!record.id;
    },
    resolveDialogStep(status) {
      if (status === "审批中" || status === "已退回") {
        return 1;
      }
      if (status === "已完成") {
        return 2;
      }
      return 0;
    },
    syncCurrentPage() {
      const total = this.filteredRows.length;
      const maxPage = Math.max(1, Math.ceil(total / this.pageSize));
      if (this.currentPage > maxPage) {
        this.currentPage = maxPage;
      }
    },
    async handleSearch() {
      this.currentPage = 1;
      await this.loadRows();
    },
    handleCurrentChange(page) {
      this.currentPage = page;
    },
    handleSizeChange(size) {
      this.pageSize = size;
      this.currentPage = 1;
      this.syncCurrentPage();
    },
    openCreateDialog() {
      this.dialogMode = "create";
      this.dialogReadonly = false;
      this.dialogLoading = false;
      this.dialogStep = 0;
      this.createForm = this.createEmptyForm();
      this.dialogVisible = true;
      this.$nextTick(() => {
        if (this.$refs.createFormRef) {
          this.$refs.createFormRef.clearValidate();
        }
      });
    },
    async handleView(record) {
      if (!record || !record.id) {
        return;
      }

      this.dialogMode = "edit";
      this.dialogReadonly = !this.canEditRecord(record);
      this.dialogStep = this.resolveDialogStep(record.status);
      this.dialogVisible = true;
      this.dialogLoading = true;
      try {
        const response = await personAccessDetail({ id: record.id });
        const data = (response && response.data) || {};
        this.createForm = {
          ...this.createEmptyForm(),
          ...data,
          attachments: (data.attachments || []).map((item) => ({ ...item }))
        };
        this.dialogStep = this.resolveDialogStep(this.createForm.status);
      } catch (error) {
        this.$message.error("申请详情加载失败");
      } finally {
        this.dialogLoading = false;
      }

      this.$nextTick(() => {
        if (this.$refs.createFormRef) {
          this.$refs.createFormRef.clearValidate();
        }
      });
    },
    closeDialog() {
      this.dialogVisible = false;
    },
    resetDialog() {
      this.dialogVisible = false;
      this.dialogMode = "create";
      this.dialogReadonly = false;
      this.dialogLoading = false;
      this.dialogSubmitLoading = false;
      this.dialogStep = 0;
      this.createForm = this.createEmptyForm();
    },
    async submitCreateForm() {
      if (!this.$refs.createFormRef) {
        return;
      }

      this.$refs.createFormRef.validate(async (valid) => {
        if (!valid) {
          return;
        }

        if (this.createForm.leaveTime < this.createForm.entryTime) {
          this.$message.warning("离库时间不能早于进库时间");
          return;
        }

        this.dialogSubmitLoading = true;
        try {
          if (this.dialogMode === "edit" && this.createForm.id) {
            await personAccessUpdate(this.createForm);
            this.$message.success("申请信息已更新");
          } else {
            await personAccessSave(this.createForm);
            this.$message.success("申请表已保存，可继续进入审批流程");
          }

          this.currentPage = 1;
          await this.loadRows();
          this.closeDialog();
        } catch (error) {
          console.error("保存失败:", error);
          this.$message.error("保存失败");
        } finally {
          this.dialogSubmitLoading = false;
        }
      });
    },
    async handleSubmit(record) {
      if (!record || !record.id) {
        this.$message.warning("申请记录不存在");
        return;
      }

      try {
        await this.$confirm(`确定提交 ${record.recordNo || "当前申请"} 进入审批吗？`, "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        });
        await personAccessSubmit({
          id: record.id,
          recordNo: record.recordNo
        });
        this.$message.success("提交成功");
        await this.loadRows();
      } catch (error) {
        if (error !== "cancel" && error !== "close") {
          console.error("提交失败:", error);
          this.$message.error("提交失败");
        }
      }
    },
    async openProcessDialog(record) {
      if (!record || !record.id) {
        this.$message.warning("申请记录不存在");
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
    },
    async removeRow(record) {
      if (!record || !record.id) {
        return;
      }

      try {
        await this.$confirm("确定要删除该申请吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        });
        await personAccessDelete([record.id]);
        this.$message.success("删除成功");
        this.currentPage = 1;
        await this.loadRows();
      } catch (error) {
        if (error !== "cancel" && error !== "close") {
          console.error("删除失败:", error);
          this.$message.error("删除失败");
        }
      }
    }
  }
};
</script>

<style scoped>
.person-access-page {
  min-height: calc(100vh - 84px);
  padding: 15px;
  background: #eef4fb;
  box-sizing: border-box;
}

.person-access-filter-card,
.person-access-table-card {
  border: 1px solid #d9e1ec;
  border-radius: 10px;
  background: #ffffff;
}

.person-access-filter-card {
  margin-bottom: 16px;
}

.person-access-filter-card /deep/ .el-card__body,
.person-access-table-card /deep/ .el-card__body {
  padding: 18px 20px;
}

.person-access-filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 0;
}

.person-access-filter-form /deep/ .el-form-item {
  margin-bottom: 0;
  margin-right: 14px;
}

.person-access-filter-form /deep/ .el-form-item__label {
  padding-right: 10px;
  color: #17365d;
  font-weight: 600;
}

.person-access-filter-form /deep/ .el-input,
.person-access-filter-form /deep/ .el-select {
  width: 210px;
}

.person-access-filter-form__submit {
  margin-right: 0;
}

.person-access-table-card__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.person-access-table-card__summary {
  flex: 1;
  min-width: 260px;
  color: #667085;
  line-height: 1.6;
}

.person-access-table-wrap {
  overflow-x: auto;
}

.person-access-table /deep/ th {
  background: #f7faff;
  color: #17365d;
}

.person-access-table /deep/ td,
.person-access-table /deep/ th {
  padding: 10px 0;
}

.person-access-table-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
}

.person-access-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.person-access-pagination /deep/ .el-pagination {
  padding: 0;
}

.person-access-page /deep/ .person-access-dialog,
.person-access-page /deep/ .person-access-process-dialog {
  border-radius: 8px;
  overflow: hidden;
}

.person-access-page /deep/ .person-access-dialog .el-dialog__header,
.person-access-page /deep/ .person-access-process-dialog .el-dialog__header {
  padding: 14px 18px;
  border-bottom: 1px solid #d9e1ec;
}

.person-access-page /deep/ .person-access-dialog .el-dialog__title,
.person-access-page /deep/ .person-access-process-dialog .el-dialog__title {
  color: #17365d;
  font-size: 18px;
  font-weight: 600;
}

.person-access-page /deep/ .person-access-dialog .el-dialog__body {
  padding: 0 10px 0;
}

.person-access-page /deep/ .person-access-process-dialog .el-dialog__body {
  padding: 18px 20px 12px;
}

.person-access-page /deep/ .person-access-dialog .el-dialog__footer,
.person-access-page /deep/ .person-access-process-dialog .el-dialog__footer {
  padding: 10px 18px 16px;
  border-top: 1px solid #d9e1ec;
  background: #ffffff;
}

.person-access-dialog__content {
  background: #ffffff;
}

.person-access-dialog__steps {
  padding: 14px 22px 16px;
}

.person-access-dialog__panel {
  min-height: 620px;
  padding: 4px 16px 18px;
  border-top: 1px solid #d9e1ec;
}

.person-access-form {
  padding-top: 18px;
}

.person-access-form__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0 18px;
}

.person-access-form__grid /deep/ .el-form-item {
  margin-bottom: 18px;
}

.person-access-date-picker {
  width: 100%;
}

.person-access-form__reason /deep/ .el-form-item__content {
  line-height: 1.5;
}

.person-access-dialog__footer,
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

@media (max-width: 1400px) {
  .person-access-form__grid,
  .person-access-process-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 1200px) {
  .person-access-table-card__toolbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .person-access-filter-form {
    display: block;
  }
}

@media (max-width: 768px) {
  .person-access-page {
    padding: 12px;
  }

  .person-access-filter-card /deep/ .el-card__body,
  .person-access-table-card /deep/ .el-card__body {
    padding: 14px;
  }

  .person-access-filter-form {
    display: block;
    width: 100%;
  }

  .person-access-filter-form /deep/ .el-form-item {
    display: block;
    width: 100%;
    margin: 0 0 12px;
  }

  .person-access-filter-form /deep/ .el-form-item__content,
  .person-access-filter-form /deep/ .el-input,
  .person-access-filter-form /deep/ .el-select {
    width: 100%;
  }

  .person-access-table-actions {
    flex-direction: column;
  }

  .person-access-table-card__summary {
    min-width: 100%;
  }

  .person-access-form__grid,
  .person-access-process-summary {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }

  .person-access-page /deep/ .person-access-dialog,
  .person-access-page /deep/ .person-access-process-dialog {
    width: calc(100vw - 24px) !important;
    margin-top: 12vh !important;
  }
}
</style>
