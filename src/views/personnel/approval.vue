<template>
  <div class="person-access-approval-page">
    <el-card class="person-access-approval-card" shadow="never">
      <div class="person-access-approval-toolbar">
        <div class="person-access-approval-toolbar__actions">
          <el-button type="primary" @click="openSelectedRecord">审批</el-button>
          <el-button @click="exportRows">导出</el-button>
        </div>

        <el-form
          :inline="true"
          :model="filters"
          class="person-access-approval-toolbar__filters"
          @submit.native.prevent
        >
          <el-form-item label="单号">
            <el-input
              v-model.trim="filters.recordNo"
              clearable
              placeholder="请输入关键字"
              @keyup.enter.native="handleSearch"
            />
          </el-form-item>

          <el-form-item label="审批状态">
            <el-select
              v-model="filters.approvalStatus"
              clearable
              placeholder="请选择"
            >
              <el-option
                v-for="item in approvalStatusOptions"
                :key="item"
                :label="item"
                :value="item"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="调用事由">
            <el-input
              v-model.trim="filters.reason"
              clearable
              placeholder="请输入关键字"
              @keyup.enter.native="handleSearch"
            />
          </el-form-item>

          <el-form-item class="person-access-approval-toolbar__search">
            <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table
        ref="listTable"
        :data="pagedRows"
        class="person-access-approval-table"
        empty-text="暂无审批记录"
        style="height: calc(100vh - 282px)"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="52" align="center" />

        <el-table-column label="序号" width="72" align="center">
          <template slot-scope="scope">
            {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
          </template>
        </el-table-column>

        <el-table-column prop="recordNo" label="调用单号" min-width="220" show-overflow-tooltip />
        <el-table-column prop="personName" label="入库人员" min-width="140" show-overflow-tooltip />
        <el-table-column prop="reason" label="事由" min-width="240" show-overflow-tooltip />
        <el-table-column prop="entryTime" label="进库时间" width="130" align="center" />
        <el-table-column prop="leaveTime" label="离库时间" width="130" align="center" />
        <el-table-column label="状态" width="120" align="center">
          <template slot-scope="scope">
            <el-tag :type="statusTagTypeMap[scope.row.approvalStatus] || 'info'" effect="plain">
              {{ scope.row.approvalStatus }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <div class="person-access-approval-pagination">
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
      custom-class="person-access-approval-dialog"
      title="人员进出库审批"
      top="40px"
      width="920px"
      @closed="resetDialog"
    >
      <div v-if="activeRecord" class="person-access-approval-dialog__content">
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
          </div>

          <el-form-item label="当前审批状态">
            <el-input :value="activeRecord.approvalStatus" disabled />
          </el-form-item>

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

      <div slot="footer" class="person-access-approval-dialog__footer">
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="danger" plain @click="submitApproval('已退回')">退回</el-button>
        <el-button type="primary" @click="submitApproval('已通过')">通过</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  approvePersonAccessApplication,
  getPersonAccessApplications,
  personAccessApprovalStatusOptions
} from "@/mock/personnelAccessData";

export default {
  name: "PersonAccessApproval",
  data() {
    return {
      filters: {
        recordNo: "",
        approvalStatus: "未审核",
        reason: ""
      },
      rows: [],
      selectedRecordNos: [],
      currentPage: 1,
      pageSize: 20,
      pageSizes: [20, 50, 100],
      approvalStatusOptions: personAccessApprovalStatusOptions,
      dialogVisible: false,
      activeRecord: null,
      approvalForm: {
        approvalRemark: ""
      },
      approvalFormRules: {
        approvalRemark: [
          { required: true, message: "请输入审批意见", trigger: "blur" }
        ]
      },
      statusTagTypeMap: {
        未审核: "warning",
        审批中: "",
        已通过: "success",
        已退回: "danger"
      }
    };
  },
  computed: {
    filteredRows() {
      return this.rows.filter((item) => {
        return (
          this.includes(item.recordNo, this.filters.recordNo) &&
          this.includes(item.reason, this.filters.reason) &&
          this.equals(item.approvalStatus, this.filters.approvalStatus)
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
    loadRows() {
      this.rows = getPersonAccessApplications();
      this.syncCurrentPage();
    },
    includes(source, keyword) {
      return !keyword || String(source || "").toLowerCase().includes(String(keyword).toLowerCase());
    },
    equals(source, target) {
      return !target || source === target;
    },
    syncCurrentPage() {
      const total = this.filteredRows.length;
      const maxPage = Math.max(1, Math.ceil(total / this.pageSize));
      if (this.currentPage > maxPage) {
        this.currentPage = maxPage;
      }
    },
    clearTableSelection() {
      this.selectedRecordNos = [];
      if (this.$refs.listTable) {
        this.$refs.listTable.clearSelection();
      }
    },
    handleSelectionChange(selection) {
      this.selectedRecordNos = selection.map((item) => item.recordNo);
    },
    handleSearch() {
      this.currentPage = 1;
      this.clearTableSelection();
      this.$message.success("已按当前条件筛选人员进出库审批记录");
    },
    handleCurrentChange(page) {
      this.currentPage = page;
      this.clearTableSelection();
    },
    handleSizeChange(size) {
      this.pageSize = size;
      this.currentPage = 1;
      this.clearTableSelection();
      this.syncCurrentPage();
    },
    openSelectedRecord() {
      if (this.selectedRecordNos.length !== 1) {
        this.$message.warning("请选择一条申请记录后再进行审批");
        return;
      }

      const record = this.rows.find((item) => item.recordNo === this.selectedRecordNos[0]);
      if (!record) {
        this.$message.warning("未找到对应的审批记录");
        return;
      }

      this.activeRecord = { ...record };
      this.approvalForm = {
        approvalRemark: record.approvalRemark || ""
      };
      this.dialogVisible = true;
      this.$nextTick(() => {
        if (this.$refs.approvalFormRef) {
          this.$refs.approvalFormRef.clearValidate();
        }
      });
    },
    exportRows() {
      this.$message.success("人员进出库审批列表导出任务已创建");
    },
    closeDialog() {
      this.dialogVisible = false;
    },
    resetDialog() {
      this.activeRecord = null;
      this.approvalForm = {
        approvalRemark: ""
      };
    },
    submitApproval(nextStatus) {
      if (!this.activeRecord || !this.$refs.approvalFormRef) {
        return;
      }

      this.$refs.approvalFormRef.validate((valid) => {
        if (!valid) {
          return;
        }

        approvePersonAccessApplication(this.activeRecord.recordNo, {
          approvalStatus: nextStatus,
          approvalRemark: this.approvalForm.approvalRemark
        });
        this.currentPage = 1;
        this.loadRows();
        this.clearTableSelection();
        this.closeDialog();
        this.$message.success(nextStatus === "已通过" ? "审批已通过" : "审批已退回");
      });
    }
  }
};
</script>

<style scoped>
.person-access-approval-page {
  min-height: calc(100vh - 84px);
  padding: 20px;
  background: #f5f7fa;
  box-sizing: border-box;
}

.person-access-approval-card {
  border: 1px solid #d9e1ec;
  border-radius: 8px;
  background: #ffffff;
}

.person-access-approval-card /deep/ .el-card__body {
  padding: 18px 20px 20px;
}

.person-access-approval-toolbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.person-access-approval-toolbar__actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.person-access-approval-toolbar__filters {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px 0;
  flex: 1;
  flex-wrap: wrap;
}

.person-access-approval-toolbar__filters /deep/ .el-form-item {
  margin-bottom: 0;
  margin-left: 12px;
}

.person-access-approval-toolbar__filters /deep/ .el-form-item__label {
  padding-right: 10px;
  color: #17365d;
  font-weight: 600;
}

.person-access-approval-toolbar__filters /deep/ .el-input,
.person-access-approval-toolbar__filters /deep/ .el-select {
  width: 220px;
}

.person-access-approval-toolbar__search {
  margin-left: 4px;
}

.person-access-approval-table /deep/ th {
  background: #f7faff;
  color: #17365d;
}

.person-access-approval-table /deep/ td,
.person-access-approval-table /deep/ th {
  padding: 10px 0;
}

.person-access-approval-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.person-access-approval-pagination /deep/ .el-pagination {
  padding: 0;
}

.person-access-approval-page /deep/ .person-access-approval-dialog {
  border-radius: 8px;
  overflow: hidden;
}

.person-access-approval-page /deep/ .person-access-approval-dialog .el-dialog__header {
  padding: 16px 20px;
  border-bottom: 1px solid #d9e1ec;
}

.person-access-approval-page /deep/ .person-access-approval-dialog .el-dialog__title {
  color: #17365d;
  font-size: 18px;
  font-weight: 600;
}

.person-access-approval-page /deep/ .person-access-approval-dialog .el-dialog__body {
  padding: 20px 20px 12px;
}

.person-access-approval-page /deep/ .person-access-approval-dialog .el-dialog__footer {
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

.person-access-approval-dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

@media (max-width: 1200px) {
  .person-access-approval-toolbar {
    flex-direction: column;
  }

  .person-access-approval-toolbar__filters {
    justify-content: flex-start;
  }

  .person-access-approval-toolbar__filters /deep/ .el-form-item {
    margin-left: 0;
    margin-right: 12px;
  }
}

@media (max-width: 768px) {
  .person-access-approval-page {
    padding: 12px;
  }

  .person-access-approval-card /deep/ .el-card__body {
    padding: 14px;
  }

  .person-access-approval-toolbar__actions {
    width: 100%;
  }

  .person-access-approval-toolbar__actions .el-button {
    flex: 1;
  }

  .person-access-approval-toolbar__filters {
    display: block;
    width: 100%;
  }

  .person-access-approval-toolbar__filters /deep/ .el-form-item {
    display: block;
    width: 100%;
    margin: 0 0 12px;
  }

  .person-access-approval-toolbar__filters /deep/ .el-form-item__content,
  .person-access-approval-toolbar__filters /deep/ .el-input,
  .person-access-approval-toolbar__filters /deep/ .el-select {
    width: 100%;
  }

  .person-access-approval-form__grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }

  .person-access-approval-page /deep/ .person-access-approval-dialog {
    width: calc(100vw - 24px) !important;
    margin-top: 12vh !important;
  }
}
</style>
