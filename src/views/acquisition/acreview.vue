<template>
  <div class="acquisition-review-page">
    <el-card class="acquisition-review-filter-card" shadow="never">
      <el-form :inline="true" :model="filters" class="acquisition-review-filter-form" @submit.native.prevent>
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

        <el-form-item class="acquisition-review-filter-form__submit">
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="acquisition-review-table-card" shadow="never">
      <div class="acquisition-review-table-card__toolbar">
        <div class="acquisition-review-table-card__summary">当前总共 {{ total }} 条记录。</div>
      </div>

      <div class="acquisition-review-table-wrap">
        <el-table
          v-loading="loading"
          :data="rows"
          row-key="id"
          class="acquisition-review-table"
          empty-text="暂无征集审批记录"
          style="height: calc(100vh - 352px)"
        >
          <el-table-column label="序号" align="center" type="index" />
          <el-table-column prop="code" label="单号" min-width="150" show-overflow-tooltip />
          <el-table-column prop="name" label="项目名称" min-width="180" show-overflow-tooltip />

          <el-table-column label="征集方式" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="methodTagType(scope.row.method)" effect="plain">
                {{ scope.row.method || "--" }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="department" label="征集部门" min-width="140" show-overflow-tooltip />
          <el-table-column prop="manager" label="项目负责人" width="120" show-overflow-tooltip />
          <el-table-column prop="currentTaskName" label="审批节点" min-width="120" show-overflow-tooltip />
          <el-table-column prop="currentApprover" label="当前审批人" width="120" show-overflow-tooltip />
          <el-table-column label="更新时间" width="170" align="center">
            <template slot-scope="scope">
              {{ formatDateTimeText(scope.row.updateTime) }}
            </template>
          </el-table-column>

          <el-table-column label="状态" width="108" align="center">
            <template slot-scope="scope">
              <el-tag :type="approvalTagType(scope.row.approvalStatus)" effect="plain">
                {{ scope.row.approvalStatus || "--" }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="180" align="center" fixed="right">
            <template slot-scope="scope">
              <div class="acquisition-review-table-actions">
                <el-button size="mini" type="primary" @click="openApprovalDialog(scope.row)">审批</el-button>
                <el-button size="mini" type="warning" plain @click="openProcessDialog(scope.row)">审核流程</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="acquisition-review-pagination">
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
      append-to-body
      destroy-on-close
      custom-class="acquisition-review-dialog"
      title="征集项目审批"
      top="3vh"
      width="1480px"
      @closed="resetDialog"
    >
      <div v-if="activeProject" v-loading="dialogLoading" class="acquisition-review-dialog__content">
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
              <el-table-column label="序" width="44" align="center">
                <template slot-scope="scope">
                  {{ scope.$index + 1 }}
                </template>
              </el-table-column>
              <el-table-column prop="name" label="作品名称" min-width="220" show-overflow-tooltip />
              <el-table-column prop="quantity" label="实际数量" width="80" align="center" />
              <el-table-column prop="category" label="类别" width="180" show-overflow-tooltip />
              <el-table-column prop="author" label="作者" width="100" show-overflow-tooltip />
              <el-table-column prop="size" label="尺寸(cm)" width="180" show-overflow-tooltip />
              <el-table-column prop="year" label="创作年代" width="100" show-overflow-tooltip />
              <el-table-column prop="form" label="形态形制" width="100" show-overflow-tooltip />
              <el-table-column prop="source" label="来源" min-width="140" show-overflow-tooltip />
              <el-table-column label="图片" width="80" align="center">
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

            <el-table
              :data="attachments"
              border
              size="small"
              row-key="id"
              class="compact-editor-table"
              empty-text="暂无数据"
            >
              <el-table-column label="序" width="44" align="center">
                <template slot-scope="scope">
                  {{ scope.$index + 1 }}
                </template>
              </el-table-column>
              <el-table-column prop="mimeType" label="类型说明" min-width="140" show-overflow-tooltip />
              <el-table-column prop="fileName" label="文件名称" min-width="420" show-overflow-tooltip />
              <el-table-column prop="fileSuffix" label="后缀名" width="78" align="center" />
              <el-table-column prop="fileSize" label="大小" width="90" align="center" />
              <el-table-column label="操作" width="90" align="center">
                <template slot-scope="scope">
                  <el-button type="text" size="mini" @click="previewAttachment(scope.row)">查看</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <div class="acquisition-section-block acquisition-section-block--opinion">
            <div class="acquisition-section-block__header">
              <div class="acquisition-section-block__title">审批意见</div>
              <div class="acquisition-section-block__meta">当前状态：{{ activeProject.approvalStatus || "--" }}</div>
            </div>

            <el-form ref="approvalFormRef" :model="approvalForm" :rules="approvalFormRules" class="acquisition-opinion-form" label-width="96px">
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

      <div slot="footer" class="acquisition-review-dialog__footer">
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="danger" plain :loading="reviewActionLoading && reviewActionType === 'reject'" @click="submitApproval('reject')">
          退回
        </el-button>
        <el-button type="primary" :loading="reviewActionLoading && reviewActionType === 'approve'" @click="submitApproval('approve')">
          通过
        </el-button>
      </div>
    </el-dialog>

    <el-dialog
      :visible.sync="processDialogVisible"
      :close-on-click-modal="false"
      append-to-body
      custom-class="acquisition-process-dialog"
      title="审核流程"
      top="8vh"
      width="1200px"
      @closed="handleProcessDialogClosed"
    >
      <div v-loading="processDialogLoading" class="acquisition-process-wrap">
        <div class="acquisition-process-summary">
          <div class="acquisition-process-summary__item">
            <div class="acquisition-process-summary__label">项目编号</div>
            <div class="acquisition-process-summary__value">{{ processFlowData.code || "--" }}</div>
          </div>
          <div class="acquisition-process-summary__item">
            <div class="acquisition-process-summary__label">当前状态</div>
            <div class="acquisition-process-summary__value">{{ processFlowData.approvalStatus || "--" }}</div>
          </div>
          <div class="acquisition-process-summary__item">
            <div class="acquisition-process-summary__label">当前节点</div>
            <div class="acquisition-process-summary__value">{{ processFlowData.currentTaskName || "--" }}</div>
          </div>
          <div class="acquisition-process-summary__item">
            <div class="acquisition-process-summary__label">当前审批人</div>
            <div class="acquisition-process-summary__value">{{ processFlowData.currentApprover || "--" }}</div>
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
    </el-dialog>
  </div>
</template>

<script>
import {
  acquisitionProjectApprovalList,
  acquisitionProjectApprove,
  acquisitionProjectDetail,
  acquisitionProjectProcessFlow,
  acquisitionProjectReject,
  collectionFileList,
  collectionFilePreview
} from "@/api/yewu/sumapi";
import { acquisitionMethodOptions, isFreeAcquisitionMethod } from "@/mock/acquisitionData";

const ACQUISITION_ATTACHMENT_BIZ_TYPE = "cpzjfj";
const APPROVAL_WORKFLOW_STEPS = ["提交申请", "一级审核", "二级审核", "审批完成"];
const APPROVAL_STATUS_OPTIONS = ["待审核", "审核中"];

function createDefaultForm() {
  return {
    id: null,
    code: "",
    name: "",
    department: "",
    manager: "",
    method: acquisitionMethodOptions[0],
    projectIntro: "",
    donorIntro: "",
    plan: "",
    approvalStatus: "",
    currentTaskName: "",
    currentApprover: ""
  };
}

function createEmptyProcessFlow() {
  return {
    id: null,
    code: "",
    approvalStatus: "",
    currentTaskName: "",
    currentApprover: "",
    processFinished: false,
    logList: []
  };
}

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

function parseArtworkSize(size) {
  const text = String(size || "");
  if (!text) {
    return {
      sizeLength: "",
      sizeWidth: "",
      sizeHeight: ""
    };
  }
  const simpleParts = text
    .split(/[xX×*]/)
    .map((item) => item.replace(/[^\d.]/g, "").trim())
    .filter(Boolean);
  return {
    sizeLength: simpleParts[0] || "",
    sizeWidth: simpleParts[1] || "",
    sizeHeight: simpleParts[2] || ""
  };
}

function normalizeArtworkRows(rows) {
  return (rows || []).map((item, index) => {
    const sizeInfo = parseArtworkSize(item.size);
    return {
      ...item,
      key: item.key || index + 1,
      sizeLength: item.sizeLength || sizeInfo.sizeLength || "",
      sizeWidth: item.sizeWidth || sizeInfo.sizeWidth || "",
      sizeHeight: item.sizeHeight || sizeInfo.sizeHeight || "",
      imageUrl: item.imageUrl || "",
      imageName: item.imageName || "",
      image: item.image || (item.imageUrl ? "有" : "无")
    };
  });
}

function normalizeProjectRow(row) {
  return {
    ...row,
    id: row.id || null,
    code: row.code || "",
    name: row.name || "",
    department: row.department || "",
    manager: row.manager || "",
    method: row.method || acquisitionMethodOptions[0],
    projectIntro: row.projectIntro || "",
    donorIntro: row.donorIntro || "",
    plan: row.plan || "",
    approvalStatus: row.approvalStatus || "待审核",
    currentTaskName: row.currentTaskName || "",
    currentApprover: row.currentApprover || "",
    approvalRemark: row.approvalRemark || "",
    createTime: row.createTime || "",
    updateTime: row.updateTime || "",
    artworks: normalizeArtworkRows(row.artworks || [])
  };
}

export default {
  name: "AcquisitionProjectApproval",
  data() {
    return {
      filters: {
        keyword: "",
        method: "",
        approvalStatus: "",
        manager: ""
      },
      methodOptions: acquisitionMethodOptions,
      approvalStatusOptions: APPROVAL_STATUS_OPTIONS,
      workflowSteps: APPROVAL_WORKFLOW_STEPS,
      rows: [],
      total: 0,
      loading: false,
      currentPage: 1,
      pageSize: 8,
      pageSizes: [8, 16, 24],
      dialogVisible: false,
      dialogLoading: false,
      dialogStepIndex: 0,
      activeProject: null,
      form: createDefaultForm(),
      artworks: [],
      attachments: [],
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
  computed: {
    methodSelectOptions() {
      return this.methodOptions.map((item) => ({
        label: item,
        value: item
      }));
    },
    isFreeMethod() {
      return isFreeAcquisitionMethod(this.form.method);
    }
  },
  created() {
    this.fetchList();
  },
  methods: {
    formatDateTimeText(value) {
      if (!value) {
        return "--";
      }
      return String(value).replace("T", " ");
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
        已退回: "danger"
      }[status] || "info";
    },
    logActionTagType(action) {
      return {
        submit: "info",
        approve: "success",
        reject: "danger",
        pending: "warning",
        completed: "info"
      }[action] || "info";
    },
    resolveStepIndex(record) {
      const status = record && record.approvalStatus;
      if (status === "待审核") {
        return 1;
      }
      if (status === "审核中") {
        return 2;
      }
      if (status === "已通过") {
        return 3;
      }
      return 0;
    },
    async fetchList() {
      this.loading = true;
      try {
        const response = await acquisitionProjectApprovalList({
          pageNum: this.currentPage,
          pageSize: this.pageSize,
          ...this.filters
        });
        this.rows = ((response && response.rows) || []).map((item) => normalizeProjectRow(item));
        this.total = response && response.total !== undefined ? response.total : this.rows.length;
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
      this.dialogStepIndex = this.resolveStepIndex(record);
      this.activeProject = normalizeProjectRow(record);
      this.form = {
        ...createDefaultForm(),
        ...this.activeProject
      };
      this.artworks = [];
      this.attachments = [];
      this.approvalForm = {
        approvalRemark: record.approvalRemark || ""
      };

      try {
        const [detailResponse, fileResponse] = await Promise.all([
          acquisitionProjectDetail({ id: record.id }),
          collectionFileList({
            bizType: ACQUISITION_ATTACHMENT_BIZ_TYPE,
            bizld: record.code,
            bizId: record.code
          })
        ]);
        const detailData = normalizeProjectRow((detailResponse && detailResponse.data) || {});
        this.activeProject = detailData;
        this.form = {
          ...createDefaultForm(),
          ...detailData
        };
        this.artworks = normalizeArtworkRows(detailData.artworks || []);
        this.attachments = normalizeAttachmentRows((fileResponse && fileResponse.rows) || (fileResponse && fileResponse.data) || []);
        this.dialogStepIndex = this.resolveStepIndex(detailData);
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
      this.dialogStepIndex = 0;
      this.activeProject = null;
      this.form = createDefaultForm();
      this.artworks = [];
      this.attachments = [];
      this.reviewActionLoading = false;
      this.reviewActionType = "";
      this.approvalForm = {
        approvalRemark: ""
      };
    },
    async previewAttachment(row) {
      if (!row || !row.id) {
        this.$message.warning("附件不存在");
        return;
      }

      const previewWindow = window.open("", "_blank");
      try {
        const blob = await collectionFilePreview(row.id);
        const fileUrl = window.URL.createObjectURL(blob);
        if (previewWindow) {
          previewWindow.location.href = fileUrl;
        } else {
          window.open(fileUrl, "_blank");
        }
        setTimeout(() => {
          window.URL.revokeObjectURL(fileUrl);
        }, 60000);
      } catch (error) {
        if (previewWindow) {
          previewWindow.close();
        }
        this.$message.error("附件预览失败");
      }
    },
    async submitApproval(actionType) {
      if (!this.activeProject || !this.activeProject.id) {
        return;
      }

      const isApprove = actionType === "approve";
      const actionText = isApprove ? "通过" : "退回";
      try {
        await this.$confirm(`确定将 ${this.activeProject.code} 审批${actionText}吗？`, "提示", {
          type: isApprove ? "success" : "warning"
        });
      } catch (error) {
        return;
      }

      this.reviewActionLoading = true;
      this.reviewActionType = actionType;
      try {
        const request = isApprove ? acquisitionProjectApprove : acquisitionProjectReject;
        await request({
          id: this.activeProject.id,
          code: this.activeProject.code,
          approvalRemark: this.approvalForm.approvalRemark
        });
        this.$message.success(isApprove ? "审批已通过" : "审批已退回");
        this.closeDialog();
        await this.fetchList();
      } catch (error) {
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
        const response = await acquisitionProjectProcessFlow({
          id: record.id,
          code: record.code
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
.acquisition-review-page {
  padding: 15px;
  background: #eef4fb;
  box-sizing: border-box;
}

.acquisition-review-filter-card,
.acquisition-review-table-card {
  border: 1px solid #d9e1ec;
  border-radius: 10px;
  background: #ffffff;
}

.acquisition-review-filter-card {
  margin-bottom: 16px;
}

.acquisition-review-filter-card /deep/ .el-card__body,
.acquisition-review-table-card /deep/ .el-card__body {
  padding: 18px 20px;
}

.acquisition-review-filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 0;
}

.acquisition-review-filter-form /deep/ .el-form-item {
  margin-bottom: 0;
  margin-right: 14px;
}

.acquisition-review-filter-form /deep/ .el-form-item__label {
  padding-right: 10px;
  color: #17365d;
  font-weight: 600;
}

.acquisition-review-filter-form /deep/ .el-input,
.acquisition-review-filter-form /deep/ .el-select {
  width: 210px;
}

.acquisition-review-filter-form__submit {
  margin-right: 0;
}

.acquisition-review-table-card__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.acquisition-review-table-card__summary {
  flex: 1;
  min-width: 260px;
  color: #667085;
  line-height: 1.6;
}

.acquisition-review-table-wrap {
  overflow-x: auto;
}

.acquisition-review-table /deep/ th {
  background: #f7faff;
  color: #17365d;
}

.acquisition-review-table /deep/ td,
.acquisition-review-table /deep/ th {
  padding: 10px 0;
}

.acquisition-review-table-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
}

.acquisition-review-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.acquisition-review-pagination /deep/ .el-pagination {
  padding: 0;
}

.acquisition-review-page /deep/ .acquisition-review-dialog,
.acquisition-review-page /deep/ .acquisition-process-dialog {
  border-radius: 8px;
  overflow: hidden;
}

.acquisition-review-page /deep/ .acquisition-review-dialog .el-dialog__header,
.acquisition-review-page /deep/ .acquisition-process-dialog .el-dialog__header {
  padding: 14px 18px;
  border-bottom: 1px solid #d9e1ec;
}

.acquisition-review-page /deep/ .acquisition-review-dialog .el-dialog__title,
.acquisition-review-page /deep/ .acquisition-process-dialog .el-dialog__title {
  color: #17365d;
  font-size: 18px;
  font-weight: 600;
}

.acquisition-review-page /deep/ .acquisition-review-dialog .el-dialog__body,
.acquisition-review-page /deep/ .acquisition-process-dialog .el-dialog__body {
  padding: 18px 20px 12px;
}

.acquisition-review-page /deep/ .acquisition-review-dialog .el-dialog__footer,
.acquisition-review-page /deep/ .acquisition-process-dialog .el-dialog__footer {
  padding: 12px 20px 18px;
  border-top: 1px solid #d9e1ec;
  background: #ffffff;
}

.acquisition-view-editor,
.acquisition-process-wrap {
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

.acquisition-section-block__meta {
  color: #6b7280;
  font-size: 12px;
}

.compact-editor-table /deep/ .el-table__header th {
  background: #fff;
  color: #333;
  font-weight: 600;
}

.acquisition-opinion-form {
  padding: 14px 14px 4px;
}

.acquisition-process-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.acquisition-process-summary__item {
  padding: 12px 14px;
  border: 1px solid #d9e1ec;
  background: #f8fbff;
}

.acquisition-process-summary__label {
  color: #6b7280;
  font-size: 12px;
}

.acquisition-process-summary__value {
  margin-top: 6px;
  color: #17365d;
  font-weight: 600;
  word-break: break-all;
}
</style>
