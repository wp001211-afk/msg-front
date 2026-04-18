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
          <el-input
            v-model.trim="filters.personName"
            clearable
            placeholder="入库人员"
            @keyup.enter.native="handleSearch"
          />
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

          <el-table-column label="操作" width="150" align="center">
            <template slot-scope="scope">
              <div class="person-access-table-actions">
                <el-button size="mini" type="primary" @click="handleView(scope.row)">查看</el-button>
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
      <div class="person-access-dialog__content">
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
                <el-input v-model.trim="createForm.personName" placeholder="入库人员" />
              </el-form-item>

              <el-form-item label="进库时间" prop="entryTime">
                <el-date-picker
                  v-model="createForm.entryTime"
                  class="person-access-date-picker"
                  placeholder="进库时间"
                  type="date"
                  value-format="yyyy-MM-dd"
                />
              </el-form-item>

              <el-form-item label="离库时间" prop="leaveTime">
                <el-date-picker
                  v-model="createForm.leaveTime"
                  class="person-access-date-picker"
                  placeholder="离库时间"
                  type="date"
                  value-format="yyyy-MM-dd"
                />
              </el-form-item>
            </div>

            <el-form-item class="person-access-form__reason" label="事由" prop="reason">
              <el-input
                v-model.trim="createForm.reason"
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
        <el-button type="primary" @click="submitCreateForm">保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  personAccessList,
  personAccessSave,
  personAccessUpdate,
  personAccessDelete
} from "@/api/yewu/sumapi";

export default {
  name: "PersonAccessApplyList",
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
      dialogMode: "create",
      dialogStep: 0,
      steps: ["填写申请表", "审批流程", "打印并上传审批表"],
      createForm: this.createEmptyForm(),
      createFormRules: {
        personName: [{ required: true, message: "请输入入库人员", trigger: "blur" }],
        entryTime: [{ required: true, message: "请选择进库时间", trigger: "change" }],
        leaveTime: [{ required: true, message: "请选择离库时间", trigger: "change" }],
        reason: [{ required: true, message: "请输入事由", trigger: "blur" }]
      }
    };
  },
  computed: {
    filteredRows() {
      return this.rows.filter((item) => {
        return (
          this.includes(item.recordNo, this.filters.recordNo) &&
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
      return this.dialogMode === "edit" ? "查看申请" : "新增申请";
    }
  },
  created() {
    this.loadRows();
  },
  methods: {
    async loadRows() {
      try {
        const response = await personAccessList(this.filters);
        if (response && response.rows) {
          this.rows = response.rows;
        } else {
          this.rows = [];
        }
        this.syncCurrentPage();
      } catch (error) {
        console.error("加载数据失败:", error);
        this.$message.error("加载数据失败");
        this.rows = [];
      }
    },
    createEmptyForm() {
      return {
        recordNo: "",
        personName: "",
        entryTime: "",
        leaveTime: "",
        reason: "",
        status: "新增",
        approvalStatus: "未审核",
        approvalRemark: "",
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
    syncCurrentPage() {
      const total = this.filteredRows.length;
      const maxPage = Math.max(1, Math.ceil(total / this.pageSize));
      if (this.currentPage > maxPage) {
        this.currentPage = maxPage;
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
    openCreateDialog() {
      this.dialogMode = "create";
      this.dialogStep = 0;
      this.createForm = this.createEmptyForm();
      this.dialogVisible = true;
      this.$nextTick(() => {
        if (this.$refs.createFormRef) {
          this.$refs.createFormRef.clearValidate();
        }
      });
    },
    handleView(record) {
      this.dialogMode = "edit";
      this.dialogStep = 0;
      this.createForm = {
        ...this.createEmptyForm(),
        ...record,
        attachments: (record.attachments || []).map((item) => ({ ...item }))
      };
      this.dialogVisible = true;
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
      this.dialogMode = "create";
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

        try {
          const mode = this.dialogMode;
          if (mode === "edit" && this.createForm.id) {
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
        }
      });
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
        if (error !== "cancel") {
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
