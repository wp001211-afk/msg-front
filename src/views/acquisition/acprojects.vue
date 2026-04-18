<template>
  <div class="acquisition-projects-page">
    <el-card class="acquisition-projects-filter-card" shadow="never">
      <el-form :inline="true" :model="filters" class="acquisition-projects-filter-form" @submit.native.prevent>
        <el-form-item label="单号">
          <el-input
            v-model.trim="filters.keyword"
            clearable
            placeholder="单号 / 关键字"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>

        <el-form-item label="征集方式">
          <el-select v-model="filters.method" clearable placeholder="征集方式">
            <el-option v-for="item in methodOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="filters.approvalStatus" clearable placeholder="状态">
            <el-option v-for="item in approvalStatusOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>

        <el-form-item label="项目负责人">
          <el-input
            v-model.trim="filters.manager"
            clearable
            placeholder="项目负责人"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>

        <el-form-item class="acquisition-projects-filter-form__submit">
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="acquisition-projects-table-card" shadow="never">
      <div class="acquisition-projects-table-card__toolbar">
        <div class="acquisition-projects-table-card__summary">当前总共 {{ filteredRows.length }} 条记录。</div>
      </div>

      <div class="acquisition-projects-table-wrap">
        <el-table
          :data="pagedRows"
          row-key="code"
          class="acquisition-projects-table"
          empty-text="暂无征集项目记录"
          style="height: calc(100vh - 352px)"
        >
          <el-table-column label="序号" width="72" align="center">
            <template slot-scope="scope">
              {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
            </template>
          </el-table-column>

          <el-table-column prop="code" label="单号" min-width="150" show-overflow-tooltip />

          <el-table-column label="征集方式" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="methodTagType(scope.row.method)" effect="plain">
                {{ scope.row.method || "--" }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="department" label="征集部门" min-width="140" show-overflow-tooltip />
          <el-table-column prop="manager" label="项目负责人" width="120" show-overflow-tooltip />
          <el-table-column prop="approvalNode" label="审批节点" min-width="140" show-overflow-tooltip />
          <el-table-column prop="currentTask" label="审批事项" min-width="140" show-overflow-tooltip />
          <el-table-column prop="updatedAt" label="更新时间" width="120" align="center" />
          <el-table-column prop="expectedStorageAt" label="预计入库" width="120" align="center" />

          <el-table-column label="来源材料" min-width="140" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ attachmentSummary(scope.row) }}
            </template>
          </el-table-column>

          <el-table-column label="状态" width="100" align="center">
            <template slot-scope="scope">
              <el-tag :type="approvalTagType(scope.row.approvalStatus)" effect="plain">
                {{ scope.row.approvalStatus || "--" }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="100" align="center" fixed="right">
            <template slot-scope="scope">
              <div class="acquisition-projects-table-actions">
                <el-button size="mini" type="primary" @click="openViewDialog(scope.row)">查看</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="acquisition-projects-pagination">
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
      append-to-body
      destroy-on-close
      custom-class="acquisition-projects-view-dialog"
      title="征集项目查看"
      top="18px"
      width="1400px"
      @closed="resetDialog"
    >
      <div class="acquisition-view-editor">
        <div class="acquisition-flow-bar">
          <div
            v-for="(step, index) in workflowSteps"
            :key="step"
            :class="['acquisition-flow-step', { 'is-active': index === dialogStepIndex, 'is-done': index < dialogStepIndex }]"
          >
            <span class="acquisition-flow-step__text">{{ index + 1 }}.{{ step }}</span>
            <i v-if="index < workflowSteps.length - 1" class="el-icon-right acquisition-flow-step__arrow" />
          </div>
        </div>

        <div class="acquisition-form-panel">
          <el-form :model="form" class="compact-project-form compact-project-form--readonly" label-width="158px">
            <el-row :gutter="42">
              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="项目名称">
                  <el-input v-model.trim="form.name" disabled />
                </el-form-item>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="项目编号">
                  <el-input v-model="form.code" disabled />
                </el-form-item>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="项目负责人">
                  <el-input v-model.trim="form.manager" disabled />
                </el-form-item>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="征集方式">
                  <el-select v-model="form.method" disabled>
                    <el-option v-for="item in methodSelectOptions" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </el-col>

              <el-col :span="24">
                <el-form-item label="项目简介">
                  <el-input v-model.trim="form.projectIntro" disabled />
                </el-form-item>
              </el-col>

              <el-col :span="24">
                <el-form-item label="相关单位/个人简介">
                  <el-input v-model.trim="form.donorIntro" disabled />
                </el-form-item>
              </el-col>

              <el-col :span="24">
                <el-form-item label="征集方案">
                  <el-input
                    v-model.trim="form.plan"
                    disabled
                    :placeholder="isFreeMethod ? '无偿捐赠流程下可不填写征集方案' : ''"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>

        <div class="acquisition-section-block">
          <div class="acquisition-section-block__header">
            <div class="acquisition-section-block__title">拟征集作品清单</div>
          </div>

          <el-table
            :data="artworks"
            border
            size="small"
            row-key="key"
            class="compact-editor-table"
            empty-text="暂无数据"
          >
            <el-table-column label="序" width="36" align="center">
              <template slot-scope="scope">
                {{ scope.$index + 1 }}
              </template>
            </el-table-column>

            <el-table-column label="作品名称" min-width="220">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.name" size="mini" class="table-cell-input" disabled />
              </template>
            </el-table-column>

            <el-table-column label="实际数量" width="64" align="center">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.quantity" size="mini" class="table-cell-input table-cell-input--center" disabled />
              </template>
            </el-table-column>

            <el-table-column label="类别" width="220">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.category" size="mini" class="table-cell-input" disabled />
              </template>
            </el-table-column>

            <el-table-column label="作者" width="90">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.author" size="mini" class="table-cell-input" disabled />
              </template>
            </el-table-column>

            <el-table-column label="尺寸(cm)" width="180">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.size" size="mini" class="table-cell-input" disabled />
              </template>
            </el-table-column>

            <el-table-column label="创作年代" width="82">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.year" size="mini" class="table-cell-input table-cell-input--center" disabled />
              </template>
            </el-table-column>

            <el-table-column label="形态形式" width="70">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.form" size="mini" class="table-cell-input" disabled />
              </template>
            </el-table-column>

            <el-table-column label="来源" min-width="140">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.source" size="mini" class="table-cell-input" disabled />
              </template>
            </el-table-column>

            <el-table-column label="图片" width="160" align="center">
              <template slot-scope="scope">
                <el-checkbox :value="scope.row.image === '有'" disabled />
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div class="acquisition-section-block acquisition-section-block--attachment">
          <div class="acquisition-section-block__header">
            <div class="acquisition-section-block__title">拟征集作品附件</div>
          </div>

          <el-table :data="attachments" border size="small" row-key="key" class="compact-editor-table" empty-text="暂无数据">
            <el-table-column label="序" width="44" align="center">
              <template slot-scope="scope">
                {{ scope.$index + 1 }}
              </template>
            </el-table-column>

            <el-table-column label="类型说明" width="140">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.type" size="mini" class="table-cell-input" disabled />
              </template>
            </el-table-column>

            <el-table-column label="文件名称" min-width="420">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.name" size="mini" class="table-cell-input" disabled />
              </template>
            </el-table-column>

            <el-table-column label="后缀名" width="78">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.ext" size="mini" class="table-cell-input table-cell-input--center" disabled />
              </template>
            </el-table-column>

            <el-table-column label="大小" width="74">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.size" size="mini" class="table-cell-input table-cell-input--center" disabled />
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <div slot="footer" class="acquisition-projects-view-dialog__footer">
        <el-button type="primary" @click="closeDialog">关闭</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { acquisitionWorkflowSteps, acquisitionMethodOptions, getAcquisitionProjects, isFreeAcquisitionMethod } from "@/mock/acquisitionData";

const approvalStatusOptions = ["待审核", "审核中", "已通过", "已退回", "已归档"];

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function createDefaultForm() {
  return {
    name: "",
    code: "",
    manager: "",
    method: acquisitionMethodOptions[0],
    projectIntro: "",
    donorIntro: "",
    plan: ""
  };
}

export default {
  name: "AcquisitionProjectList",
  data() {
    return {
      filters: {
        keyword: "",
        method: "",
        approvalStatus: "",
        manager: ""
      },
      methodOptions: acquisitionMethodOptions,
      approvalStatusOptions,
      workflowSteps: acquisitionWorkflowSteps,
      rows: [],
      currentPage: 1,
      pageSize: 8,
      pageSizes: [8, 16, 24],
      dialogVisible: false,
      dialogStepIndex: 0,
      form: createDefaultForm(),
      artworks: [],
      attachments: []
    };
  },
  computed: {
    methodSelectOptions() {
      return this.methodOptions.map((item) => ({
        label: item,
        value: item
      }));
    },
    filteredRows() {
      return this.rows.filter((item) => {
        return (
          this.includesAny([item.code, item.name], this.filters.keyword) &&
          this.equals(item.method, this.filters.method) &&
          this.equals(item.approvalStatus, this.filters.approvalStatus) &&
          this.includes(item.manager, this.filters.manager)
        );
      });
    },
    pagedRows() {
      const start = (this.currentPage - 1) * this.pageSize;
      return this.filteredRows.slice(start, start + this.pageSize);
    },
    isFreeMethod() {
      return isFreeAcquisitionMethod(this.form.method);
    }
  },
  created() {
    this.loadRows();
  },
  methods: {
    loadRows() {
      this.rows = getAcquisitionProjects();
      this.syncCurrentPage();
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
    methodTagType(method) {
      return {
        旧藏: "info",
        无偿捐赠: "primary",
        有偿捐赠: "success",
        购买: "warning",
        拨交: "success",
        移交: "",
        交换: "warning",
        其他: "info"
      }[method] || "info";
    },
    approvalTagType(status) {
      return {
        待审核: "warning",
        审核中: "info",
        已通过: "success",
        已退回: "danger",
        已归档: "success"
      }[status] || "info";
    },
    attachmentSummary(row) {
      const attachments = (row && row.attachments) || [];

      if (!attachments.length) {
        return row.sourceType || "--";
      }

      if (attachments.length === 1) {
        return attachments[0].name || "--";
      }

      return `${attachments[0].name} 等 ${attachments.length} 项`;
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
    openViewDialog(record) {
      if (!record) {
        return;
      }

      const stepIndex = Number(record.stepIndex);
      this.dialogStepIndex = Number.isFinite(stepIndex) ? stepIndex : 0;
      this.form = {
        name: record.name || "",
        code: record.code || "",
        manager: record.manager || "",
        method: record.method || acquisitionMethodOptions[0],
        projectIntro: record.projectIntro || "",
        donorIntro: record.donorIntro || "",
        plan: record.plan || ""
      };
      this.artworks = Array.isArray(record.artworks) ? clone(record.artworks) : [];
      this.attachments = Array.isArray(record.attachments) ? clone(record.attachments) : [];
      this.dialogVisible = true;
    },
    closeDialog() {
      this.dialogVisible = false;
    },
    resetDialog() {
      this.dialogStepIndex = 0;
      this.form = createDefaultForm();
      this.artworks = [];
      this.attachments = [];
    }
  }
};
</script>

<style scoped>
.acquisition-projects-page {
  padding: 15px;
  background: #eef4fb;
  box-sizing: border-box;
}

.acquisition-projects-filter-card,
.acquisition-projects-table-card {
  border: 1px solid #d9e1ec;
  border-radius: 10px;
  background: #ffffff;
}

.acquisition-projects-filter-card {
  margin-bottom: 16px;
}

.acquisition-projects-filter-card /deep/ .el-card__body,
.acquisition-projects-table-card /deep/ .el-card__body {
  padding: 18px 20px;
}

.acquisition-projects-filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 0;
}

.acquisition-projects-filter-form /deep/ .el-form-item {
  margin-bottom: 0;
  margin-right: 14px;
}

.acquisition-projects-filter-form /deep/ .el-form-item__label {
  padding-right: 10px;
  color: #17365d;
  font-weight: 600;
}

.acquisition-projects-filter-form /deep/ .el-input,
.acquisition-projects-filter-form /deep/ .el-select {
  width: 210px;
}

.acquisition-projects-filter-form__submit {
  margin-right: 0;
}

.acquisition-projects-table-card__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.acquisition-projects-table-card__summary {
  flex: 1;
  min-width: 260px;
  color: #667085;
  line-height: 1.6;
}

.acquisition-projects-table-wrap {
  overflow-x: auto;
}

.acquisition-projects-table /deep/ th {
  background: #f7faff;
  color: #17365d;
}

.acquisition-projects-table /deep/ td,
.acquisition-projects-table /deep/ th {
  padding: 10px 0;
}

.acquisition-projects-table-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
}

.acquisition-projects-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.acquisition-projects-pagination /deep/ .el-pagination {
  padding: 0;
}

.acquisition-view-editor {
  max-height: calc(100vh - 170px);
  overflow-y: auto;
  padding-right: 4px;
}

.acquisition-flow-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0;
  margin-bottom: 14px;
  padding: 2px 10px 12px;
  border-bottom: 1px solid #e5eaf1;
}

.acquisition-flow-step {
  display: inline-flex;
  align-items: center;
  color: #a5aeb9;
  font-size: 14px;
  line-height: 1;
}

.acquisition-flow-step.is-active {
  color: #2f87ff;
}

.acquisition-flow-step.is-done {
  color: #6c7b8d;
}

.acquisition-flow-step__text {
  white-space: nowrap;
}

.acquisition-flow-step__arrow {
  margin: 0 14px;
  color: #9aa5b2;
  font-size: 14px;
}

.acquisition-form-panel,
.acquisition-section-block {
  border: 1px solid #dfe6ef;
  background: #fff;
}

.acquisition-form-panel {
  padding: 14px 18px 4px;
}

.compact-project-form /deep/ .el-form-item {
  margin-bottom: 8px;
}

.compact-project-form /deep/ .el-form-item__label {
  color: #555;
  line-height: 28px;
}

.compact-project-form /deep/ .el-input__inner,
.compact-project-form /deep/ .el-select .el-input__inner {
  height: 28px;
  line-height: 28px;
  border-radius: 2px;
}

.compact-project-form--readonly /deep/ .el-input.is-disabled .el-input__inner,
.compact-project-form--readonly /deep/ .el-textarea.is-disabled .el-textarea__inner,
.compact-project-form--readonly /deep/ .el-select .el-input.is-disabled .el-input__inner {
  background: #fff;
  border-color: #dcdfe6;
  color: #606266;
}

.acquisition-section-block {
  margin-top: 12px;
}

.acquisition-section-block__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 36px;
  padding: 0 10px;
  border-bottom: 1px solid #dfe6ef;
  background: #fff;
}

.acquisition-section-block__title {
  color: #4b5563;
  font-size: 14px;
}

.compact-editor-table /deep/ .el-table__header th {
  background: #fff;
  color: #333;
  font-weight: 600;
}

.compact-editor-table /deep/ .el-table td,
.compact-editor-table /deep/ .el-table th {
  padding: 0;
}

.compact-editor-table /deep/ .cell {
  padding-left: 8px;
  padding-right: 8px;
}

.table-cell-input /deep/ .el-input__inner {
  height: 38px;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: #606266;
}

.table-cell-input /deep/ .el-input.is-disabled .el-input__inner {
  background: transparent;
  color: #606266;
}

.table-cell-input--center /deep/ .el-input__inner {
  text-align: center;
}

.acquisition-projects-view-dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.acquisition-projects-page /deep/ .acquisition-projects-view-dialog {
  border-radius: 2px;
  overflow: hidden;
}

.acquisition-projects-page /deep/ .acquisition-projects-view-dialog .el-dialog__header {
  padding: 12px 18px;
  border-bottom: 1px solid #e7eef7;
  background: #fff;
}

.acquisition-projects-page /deep/ .acquisition-projects-view-dialog .el-dialog__title {
  color: #303133;
  font-size: 16px;
  font-weight: 500;
}

.acquisition-projects-page /deep/ .acquisition-projects-view-dialog .el-dialog__body {
  padding: 10px 14px 8px;
  background: #fff;
}

.acquisition-projects-page /deep/ .acquisition-projects-view-dialog .el-dialog__footer {
  padding: 12px 18px 16px;
  border-top: 1px solid #e7eef7;
  background: #fff;
}

@media (max-width: 1200px) {
  .acquisition-projects-table-card__toolbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .acquisition-projects-filter-form {
    display: block;
  }
}

@media (max-width: 768px) {
  .acquisition-projects-page {
    padding: 12px;
  }

  .acquisition-projects-filter-card /deep/ .el-card__body,
  .acquisition-projects-table-card /deep/ .el-card__body {
    padding: 14px;
  }

  .acquisition-projects-filter-form {
    display: block;
    width: 100%;
  }

  .acquisition-projects-filter-form /deep/ .el-form-item {
    display: block;
    width: 100%;
    margin: 0 0 12px;
  }

  .acquisition-projects-filter-form /deep/ .el-form-item__content,
  .acquisition-projects-filter-form /deep/ .el-input,
  .acquisition-projects-filter-form /deep/ .el-select {
    width: 100%;
  }

  .acquisition-section-block__header {
    flex-wrap: wrap;
  }

  .acquisition-projects-page /deep/ .acquisition-projects-view-dialog {
    width: calc(100vw - 24px) !important;
  }
}
</style>
