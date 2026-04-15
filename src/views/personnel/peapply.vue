<template>
  <div class="person-access-page">
    <el-card class="person-access-card" shadow="never">
      <div class="person-access-toolbar">
        <div class="person-access-toolbar__actions">
          <el-button type="primary" @click="openCreateDialog">新增</el-button>
          <el-button @click="removeSelected">删除</el-button>
        </div>

        <el-form :inline="true" :model="filters" class="person-access-toolbar__filters" @submit.native.prevent>
          <el-form-item label="单号">
            <el-input v-model.trim="filters.recordNo" clearable placeholder="请输入关键字"
              @keyup.enter.native="handleSearch" />
          </el-form-item>

          <el-form-item label="审批状态">
            <el-select v-model="filters.status" clearable placeholder="请选择">
              <el-option v-for="item in statusOptions" :key="item" :label="item" :value="item" />
            </el-select>
          </el-form-item>

          <el-form-item label="事由">
            <el-input v-model.trim="filters.reason" clearable placeholder="请输入关键字" @keyup.enter.native="handleSearch" />
          </el-form-item>

          <el-form-item class="person-access-toolbar__search">
            <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table ref="listTable" :data="pagedRows"  class="person-access-table" empty-text="暂无申请数据"
        @selection-change="handleSelectionChange" style="height: calc(100vh - 282px)">
        <el-table-column type="selection" width="52" align="center" />

        <el-table-column label="序号" width="72" align="center">
          <template slot-scope="scope">
            {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
          </template>
        </el-table-column>

        <el-table-column prop="recordNo" label="申请单号" min-width="220" show-overflow-tooltip />
        <el-table-column prop="personName" label="入库人员" min-width="140" show-overflow-tooltip />
        <el-table-column prop="reason" label="事由" min-width="260" show-overflow-tooltip />
        <el-table-column prop="entryTime" label="进库时间" width="130" align="center" />
        <el-table-column prop="leaveTime" label="离库时间" width="130" align="center" />
        <el-table-column prop="status" label="状态" width="110" align="center" />
      </el-table>

      <div class="person-access-pagination">
        <el-pagination :current-page="currentPage" :page-size="pageSize" :page-sizes="pageSizes"
          :total="filteredRows.length" background layout="total, sizes, prev, pager, next, jumper"
          @current-change="handleCurrentChange" @size-change="handleSizeChange" />
      </div>
    </el-card>

    <el-dialog :visible.sync="createDialogVisible" :close-on-click-modal="false" :destroy-on-close="true"
      custom-class="person-access-dialog" title="申请" top="18px" width="96%" @closed="resetCreateDialog">
      <div class="person-access-dialog__content">
        <el-steps :active="createDialogStep" align-center class="person-access-dialog__steps">
          <el-step v-for="item in steps" :key="item" :title="item" />
        </el-steps>

        <div class="person-access-dialog__panel">
          <el-form ref="createFormRef" :model="createForm" :rules="createFormRules" class="person-access-form"
            label-width="84px">
            <div class="person-access-form__grid">
              <el-form-item label="单号" prop="recordNo">
                <el-input v-model="createForm.recordNo" disabled placeholder="系统自动生成" />
              </el-form-item>

              <el-form-item label="入库人员" prop="personName">
                <el-input v-model.trim="createForm.personName" placeholder="入库人员" />
              </el-form-item>

              <el-form-item label="进库时间" prop="entryTime">
                <el-date-picker class="person-access-date-picker" v-model="createForm.entryTime" placeholder="进库时间"
                  type="date" value-format="yyyy-MM-dd" />
              </el-form-item>

              <el-form-item label="离库时间" prop="leaveTime">
                <el-date-picker class="person-access-date-picker" v-model="createForm.leaveTime" placeholder="离库时间"
                  type="date" value-format="yyyy-MM-dd" />
              </el-form-item>
            </div>

            <el-form-item class="person-access-form__reason" label="事由" prop="reason">
              <el-input v-model.trim="createForm.reason" :rows="8" maxlength="500" placeholder="事由" show-word-limit
                type="textarea" />
            </el-form-item>
          </el-form>
        </div>
      </div>

      <div slot="footer" class="person-access-dialog__footer">
        <el-button @click="closeCreateDialog">取消</el-button>
        <el-button type="primary" @click="submitCreateForm">下一步</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  createPersonAccessForm,
  deletePersonAccessApplications,
  getPersonAccessApplications,
  personAccessStatusOptions,
  savePersonAccessApplication
} from "@/mock/personnelAccessData";

export default {
  name: "PersonAccessApplyList",
  data() {
    return {
      filters: {
        recordNo: "",
        status: "",
        reason: ""
      },
      rows: [],
      selectedRecordNos: [],
      currentPage: 1,
      pageSize: 20,
      pageSizes: [20, 50, 100],
      statusOptions: personAccessStatusOptions,
      createDialogVisible: false,
      createDialogStep: 0,
      steps: ["填写申请表", "审批流程", "打印并上传审批表"],
      createForm: createPersonAccessForm(),
      createFormRules: {
        personName: [
          { required: true, message: "请输入入库人员", trigger: "blur" }
        ],
        entryTime: [
          { required: true, message: "请选择进库时间", trigger: "change" }
        ],
        leaveTime: [
          { required: true, message: "请选择离库时间", trigger: "change" }
        ],
        reason: [
          { required: true, message: "请输入事由", trigger: "blur" }
        ]
      }
    };
  },
  computed: {
    filteredRows() {
      return this.rows.filter((item) => {
        return (
          this.includes(item.recordNo, this.filters.recordNo) &&
          this.includes(item.reason, this.filters.reason) &&
          this.equals(item.status, this.filters.status)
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
      this.$message.success("已按当前条件筛选人员进出库申请");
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
    openCreateDialog() {
      this.createDialogStep = 0;
      this.createForm = createPersonAccessForm();
      this.createDialogVisible = true;
      this.$nextTick(() => {
        if (this.$refs.createFormRef) {
          this.$refs.createFormRef.clearValidate();
        }
      });
    },
    closeCreateDialog() {
      this.createDialogVisible = false;
    },
    resetCreateDialog() {
      this.createDialogStep = 0;
      this.createForm = createPersonAccessForm();
    },
    submitCreateForm() {
      if (!this.$refs.createFormRef) {
        return;
      }

      this.$refs.createFormRef.validate((valid) => {
        if (!valid) {
          return;
        }

        if (this.createForm.leaveTime < this.createForm.entryTime) {
          this.$message.warning("离库时间不能早于进库时间");
          return;
        }

        savePersonAccessApplication({
          ...this.createForm,
          status: "新增"
        });
        this.currentPage = 1;
        this.loadRows();
        this.clearTableSelection();
        this.closeCreateDialog();
        this.$message.success("申请表已保存，可继续进入审批流程");
      });
    },
    removeSelected() {
      if (!this.selectedRecordNos.length) {
        this.$message.warning("请先勾选需要删除的申请");
        return;
      }

      deletePersonAccessApplications(this.selectedRecordNos);
      this.loadRows();
      this.clearTableSelection();
      this.$message.success("人员进出库申请已删除");
    }
  }
};
</script>

<style scoped>
.person-access-page {
  min-height: calc(100vh - 84px);
  padding: 20px;
  background: #f5f7fa;
  box-sizing: border-box;
}

.person-access-card {
  border: 1px solid #d9e1ec;
  border-radius: 8px;
  background: #ffffff;
}

.person-access-card /deep/ .el-card__body {
  padding: 18px 20px 20px;
}

.person-access-toolbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.person-access-toolbar__actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.person-access-toolbar__filters {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px 0;
  flex-wrap: wrap;
  flex: 1;
}

.person-access-toolbar__filters /deep/ .el-form-item {
  margin-bottom: 0;
  margin-left: 12px;
}

.person-access-toolbar__filters /deep/ .el-form-item__label {
  padding-right: 10px;
  color: #17365d;
  font-weight: 600;
}

.person-access-toolbar__filters /deep/ .el-input,
.person-access-toolbar__filters /deep/ .el-select {
  width: 220px;
}

.person-access-toolbar__search {
  margin-left: 4px;
}

.person-access-table /deep/ th {
  background: #f7faff;
  color: #17365d;
}

.person-access-table /deep/ td,
.person-access-table /deep/ th {
  padding: 10px 0;
}

.person-access-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.person-access-pagination /deep/ .el-pagination {
  padding: 0;
}

.person-access-page /deep/ .person-access-dialog {
  border-radius: 8px;
  overflow: hidden;
}

.person-access-page /deep/ .person-access-dialog .el-dialog__header {
  padding: 14px 18px;
  border-bottom: 1px solid #d9e1ec;
}

.person-access-page /deep/ .person-access-dialog .el-dialog__title {
  color: #17365d;
  font-size: 18px;
  font-weight: 600;
}

.person-access-page /deep/ .person-access-dialog .el-dialog__body {
  padding: 0 10px 0;
}

.person-access-page /deep/ .person-access-dialog .el-dialog__footer {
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

.person-access-dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

@media (max-width: 1400px) {
  .person-access-form__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 1200px) {
  .person-access-toolbar {
    flex-direction: column;
  }

  .person-access-toolbar__filters {
    justify-content: flex-start;
  }

  .person-access-toolbar__filters /deep/ .el-form-item {
    margin-left: 0;
    margin-right: 12px;
  }
}

@media (max-width: 768px) {
  .person-access-page {
    padding: 12px;
  }

  .person-access-card /deep/ .el-card__body {
    padding: 14px;
  }

  .person-access-toolbar__actions {
    width: 100%;
  }

  .person-access-toolbar__actions .el-button {
    flex: 1;
  }

  .person-access-toolbar__filters {
    display: block;
    width: 100%;
  }

  .person-access-toolbar__filters /deep/ .el-form-item {
    display: block;
    width: 100%;
    margin: 0 0 12px;
  }

  .person-access-toolbar__filters /deep/ .el-form-item__content,
  .person-access-toolbar__filters /deep/ .el-input,
  .person-access-toolbar__filters /deep/ .el-select {
    width: 100%;
  }

  .person-access-dialog__steps {
    padding-left: 12px;
    padding-right: 12px;
  }

  .person-access-dialog__panel {
    min-height: 480px;
    padding-left: 8px;
    padding-right: 8px;
  }

  .person-access-form__grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }
}
</style>
