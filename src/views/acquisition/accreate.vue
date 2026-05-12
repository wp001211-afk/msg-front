<template>
  <div class="acquisition-create-page">
    <el-card class="acquisition-filter-card" shadow="never">
      <el-form :inline="true" :model="filters" class="acquisition-filter-form" @submit.native.prevent>
        <el-form-item label="项目编号">
          <el-input
            v-model.trim="filters.keyword"
            clearable
            placeholder="项目编号 / 关键字"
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
          <el-select v-model="filters.manager" clearable filterable placeholder="请选择项目负责人">
            <el-option
              v-for="item in managerFilterOptions"
              :key="'filter-' + item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item class="acquisition-filter-form__submit">
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="acquisition-table-card" shadow="never">
      <div class="acquisition-table-card__toolbar">
        <div class="acquisition-table-card__summary">
          当前总共 {{ total }} 条记录，可直接新增、查看并维护征集项目信息。
        </div>
        <el-button type="primary" icon="el-icon-plus" @click="openCreateDialog">新增</el-button>
      </div>

      <div class="acquisition-table-wrap">
        <el-table
          v-loading="loading"
          :data="rows"
          row-key="id"
          style="height: calc(100vh - 352px)"
          class="acquisition-table"
          empty-text="暂无数据"
        >
          <el-table-column label="序号" width="72" align="center">
            <template slot-scope="scope">
              {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
            </template>
          </el-table-column>

          <el-table-column prop="code" label="项目编号" min-width="180" show-overflow-tooltip />
          <el-table-column prop="name" label="项目名称" min-width="180" show-overflow-tooltip />

          <el-table-column label="征集方式" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="methodTagType(scope.row.method)" effect="plain">
                {{ scope.row.method || "--" }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="department" label="征集部门" width="140" show-overflow-tooltip />
          <el-table-column prop="manager" label="项目负责人" width="120" show-overflow-tooltip />
          <el-table-column prop="currentTaskName" label="当前节点" min-width="140" show-overflow-tooltip />
          <el-table-column prop="currentApprover" label="当前审批人" width="120" show-overflow-tooltip />

          <el-table-column label="状态" width="108" align="center">
            <template slot-scope="scope">
              <el-tag :type="approvalStatusTagType(scope.row.approvalStatus)" effect="plain">
                {{ scope.row.approvalStatus || "--" }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="更新时间" width="170" align="center">
            <template slot-scope="scope">
              {{ formatDateTimeText(scope.row.updateTime) }}
            </template>
          </el-table-column>

          <el-table-column label="操作" width="300" align="center" fixed="right">
            <template slot-scope="scope">
              <div class="acquisition-table-actions">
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
                <el-button size="mini" type="warning" plain @click="openProcessDialog(scope.row)">审核流程</el-button>
                <el-button size="mini" type="danger" plain @click="removeRow(scope.row)">删除</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="acquisition-pagination">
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
      custom-class="acquisition-editor-dialog"
      :title="dialogTitle"
      top="18px"
      width="1400px"
      @closed="handleDialogClosed"
    >
      <div v-loading="dialogLoading" class="acquisition-editor">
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
          <el-form ref="projectForm" :model="form" :rules="formRules" class="compact-project-form" label-width="158px">
            <el-row :gutter="42">
              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="项目名称" prop="name">
                  <el-input v-model.trim="form.name" :disabled="dialogReadonly" placeholder="请输入项目名称" />
                </el-form-item>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="项目编号">
                  <el-input v-model="form.code" disabled placeholder="系统自动生成" />
                </el-form-item>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="项目负责人" prop="manager">
                  <user-popup-select
                    v-model="form.manager"
                    :disabled="dialogReadonly"
                    title="选择项目负责人"
                    placeholder="请选择项目负责人"
                  />
                </el-form-item>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="征集方式" prop="method">
                  <el-select v-model="form.method" :disabled="dialogReadonly" placeholder="请选择征集方式">
                    <el-option v-for="item in methodSelectOptions" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </el-col>

              <el-col :span="24">
                <el-form-item label="项目简介" prop="projectIntro">
                  <el-input v-model.trim="form.projectIntro" :disabled="dialogReadonly" placeholder="请输入项目简介" />
                </el-form-item>
              </el-col>

              <el-col :span="24">
                <el-form-item label="相关单位/个人简介" prop="donorIntro">
                  <el-input v-model.trim="form.donorIntro" :disabled="dialogReadonly" placeholder="请输入相关单位/个人简介" />
                </el-form-item>
              </el-col>

              <el-col :span="24">
                <el-form-item label="征集方案">
                  <el-input
                    v-model.trim="form.plan"
                    :disabled="dialogReadonly || isFreeMethod"
                    :placeholder="isFreeMethod ? '无偿捐赠流程下可不填写征集方案' : '请输入征集方案'"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>

        <div class="acquisition-section-block">
          <div class="acquisition-section-block__header">
            <div class="acquisition-section-block__title">拟征集作品清单</div>
            <div v-if="!dialogReadonly" class="acquisition-section-block__actions">
              <el-button size="mini" @click="addArtwork">录入</el-button>
              <el-button size="mini" :disabled="!selectedArtworkRows.length" @click="removeSelectedArtworks">删除</el-button>
              <el-button size="mini" :disabled="!artworks.length" @click="duplicateArtwork">复制</el-button>
            </div>
          </div>

          <el-table
            :data="artworks"
            border
            size="small"
            row-key="key"
            class="compact-editor-table"
            empty-text="暂无数据"
            @selection-change="handleArtworkSelectionChange"
          >
            <el-table-column v-if="!dialogReadonly" type="selection" width="36" align="center" />

            <el-table-column label="序" width="44" align="center">
              <template slot-scope="scope">
                {{ scope.$index + 1 }}
              </template>
            </el-table-column>

            <el-table-column label="作品名称" min-width="220">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.name" size="mini" :disabled="dialogReadonly" class="table-cell-input" placeholder="作品名称" />
              </template>
            </el-table-column>

            <el-table-column label="实际数量" width="80" align="center">
              <template slot-scope="scope">
                <el-input v-model.number="scope.row.quantity" size="mini" :disabled="dialogReadonly" class="table-cell-input table-cell-input--center" />
              </template>
            </el-table-column>

            <el-table-column label="类别" width="220">
              <template slot-scope="scope">
                <el-select
                  v-model="scope.row.category"
                  size="mini"
                  clearable
                  filterable
                  :disabled="dialogReadonly"
                  class="table-cell-select"
                  placeholder="点击去选择"
                >
                  <el-option
                    v-for="item in artworkCategoryOptions"
                    :key="item"
                    :label="item"
                    :value="item"
                  />
                </el-select>
              </template>
            </el-table-column>

            <el-table-column label="作者" width="90">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.author" size="mini" :disabled="dialogReadonly" class="table-cell-input" />
              </template>
            </el-table-column>

            <el-table-column label="尺寸(cm)" width="180">
              <template slot-scope="scope">
                <div class="artwork-size-fields">
                  <el-input
                    v-model.trim="scope.row.sizeLength"
                    size="mini"
                    :disabled="dialogReadonly"
                    class="table-cell-input artwork-size-fields__input"
                    placeholder="长"
                    @input="syncArtworkSize(scope.row)"
                  />
                  <span class="artwork-size-fields__split">x</span>
                  <el-input
                    v-model.trim="scope.row.sizeWidth"
                    size="mini"
                    :disabled="dialogReadonly"
                    class="table-cell-input artwork-size-fields__input"
                    placeholder="宽"
                    @input="syncArtworkSize(scope.row)"
                  />
                  <span class="artwork-size-fields__split">x</span>
                  <el-input
                    v-model.trim="scope.row.sizeHeight"
                    size="mini"
                    :disabled="dialogReadonly"
                    class="table-cell-input artwork-size-fields__input"
                    placeholder="高"
                    @input="syncArtworkSize(scope.row)"
                  />
                </div>
              </template>
            </el-table-column>

            <el-table-column label="创作年代" width="82">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.year" size="mini" :disabled="dialogReadonly" class="table-cell-input table-cell-input--center" />
              </template>
            </el-table-column>

            <el-table-column label="形态形制" width="88">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.form" size="mini" :disabled="dialogReadonly" class="table-cell-input" />
              </template>
            </el-table-column>

            <el-table-column label="来源" min-width="140">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.source" size="mini" :disabled="dialogReadonly" class="table-cell-input" placeholder="来源" />
              </template>
            </el-table-column>

            <el-table-column label="图片" width="160" align="center">
              <template slot-scope="scope">
                <el-upload
                  action="#"
                  :show-file-list="false"
                  :auto-upload="false"
                  accept="image/*"
                  :disabled="dialogReadonly"
                  class="artwork-image-upload"
                  :on-change="(file) => handleArtworkImageChange(file, scope.row)"
                >
                  <div class="artwork-image-uploader">
                    <el-image
                      v-if="scope.row.imageUrl"
                      :src="scope.row.imageUrl"
                      :preview-src-list="[scope.row.imageUrl]"
                      fit="cover"
                      class="artwork-image-uploader__preview"
                    />
                    <template v-else>
                      <i class="el-icon-plus artwork-image-uploader__icon" />
                      <div v-if="scope.row.image === '有'" class="artwork-image-uploader__text">已录入</div>
                    </template>
                  </div>
                </el-upload>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div v-if="!dialogReadonly" class="acquisition-upload-row">
          <el-upload
            :action="uploadAction"
            :headers="uploadHeaders"
            :data="buildAttachmentUploadData()"
            :show-file-list="false"
            :before-upload="beforeAttachmentUpload"
            :on-success="handleAttachmentUploadSuccess"
            :on-error="handleAttachmentUploadError"
          >
            <el-button type="primary" plain size="mini" icon="el-icon-upload2">上传拟征集作品附件</el-button>
          </el-upload>
        </div>

        <div class="acquisition-section-block acquisition-section-block--attachment">
          <div class="acquisition-section-block__header">
            <div class="acquisition-section-block__title">拟征集作品附件</div>
          </div>

          <el-table
            v-loading="attachmentLoading"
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

            <el-table-column label="文件名称" min-width="380" prop="fileName" show-overflow-tooltip />
            <el-table-column label="后缀名" width="90" align="center" prop="fileSuffix" />
            <el-table-column label="大小" width="110" align="center" prop="fileSize" />
            <el-table-column label="备注" min-width="180" prop="remark" show-overflow-tooltip />

            <el-table-column label="操作" width="130" align="center">
              <template slot-scope="scope">
                <div class="table-action-buttons">
                  <el-button type="text" size="mini" @click="previewAttachment(scope.row)">查看</el-button>
                  <el-button v-if="!dialogReadonly" type="text" size="mini" @click="deleteAttachment(scope.row)">删除</el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <div slot="footer" class="acquisition-editor-dialog__footer">
        <el-button @click="closeDialog">关闭</el-button>
        <template v-if="!dialogReadonly">
          <el-button @click="resetEditor">重置</el-button>
          <el-button :loading="dialogSubmitLoading && dialogSubmitType === 'save'" @click="saveDraftProject">保存草稿</el-button>
          <el-button type="primary" :loading="dialogSubmitLoading && dialogSubmitType === 'submit'" @click="submitProject">提交申请</el-button>
        </template>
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
import { getToken } from "@/utils/auth";
import {
  acquisitionProjectDelete,
  acquisitionProjectDetail,
  acquisitionProjectList,
  acquisitionProjectProcessFlow,
  acquisitionProjectSave,
  acquisitionProjectSubmit,
  acquisitionProjectUpdate,
  collectionFileDelete,
  collectionFileList,
  collectionFilePreview
} from "@/api/yewu/sumapi";
import UserPopupSelect from "@/components/UserPopupSelect";
import { acquisitionMethodOptions, isFreeAcquisitionMethod } from "@/mock/acquisitionData";
import { fetchAllUserOptions, mergeCurrentUserOptions } from "../common/userOptions";

const ACQUISITION_ATTACHMENT_BIZ_TYPE = "cpzjfj";
const APPROVAL_WORKFLOW_STEPS = ["提交申请", "一级审核", "二级审核", "审批完成"];
const APPROVAL_STATUS_OPTIONS = ["草稿", "待审核", "审核中", "已通过", "已退回"];

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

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
    approvalStatus: "草稿",
    currentTaskName: "",
    currentApprover: "",
    approvalRemark: ""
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

function createArtwork(key) {
  return {
    key,
    id: null,
    name: "",
    category: "",
    author: "",
    size: "",
    sizeLength: "",
    sizeWidth: "",
    sizeHeight: "",
    year: "",
    form: "",
    source: "",
    quantity: 1,
    image: "无",
    imageUrl: "",
    imageName: ""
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
  return (rows || []).map((item, index) => ({
    ...item,
    key: item.key || index + 1,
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
  const labeledLength = (text.match(/长\s*[:：]?\s*([\d.]+)/) || [])[1] || "";
  const labeledWidth = (text.match(/宽\s*[:：]?\s*([\d.]+)/) || [])[1] || "";
  const labeledHeight = (text.match(/高\s*[:：]?\s*([\d.]+)/) || [])[1] || "";
  if (labeledLength || labeledWidth || labeledHeight) {
    return {
      sizeLength: labeledLength,
      sizeWidth: labeledWidth,
      sizeHeight: labeledHeight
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

function formatArtworkSize(artwork) {
  const parts = [];
  if (artwork.sizeLength) {
    parts.push(`长${artwork.sizeLength}cm`);
  }
  if (artwork.sizeWidth) {
    parts.push(`宽${artwork.sizeWidth}cm`);
  }
  if (artwork.sizeHeight) {
    parts.push(`高${artwork.sizeHeight}cm`);
  }
  return parts.join(" x ");
}

function normalizeArtworkRows(rows) {
  return (rows || []).map((item, index) => {
    const sizeInfo = parseArtworkSize(item.size);
    const normalized = {
      ...createArtwork(item.key || index + 1),
      ...item,
      key: item.key || index + 1,
      sizeLength: item.sizeLength || sizeInfo.sizeLength || "",
      sizeWidth: item.sizeWidth || sizeInfo.sizeWidth || "",
      sizeHeight: item.sizeHeight || sizeInfo.sizeHeight || "",
      imageUrl: item.imageUrl || "",
      imageName: item.imageName || ""
    };
    normalized.size = formatArtworkSize(normalized) || item.size || "";
    normalized.image = normalized.imageUrl || item.image === "有" ? "有" : "无";
    return normalized;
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
    approvalStatus: row.approvalStatus || "草稿",
    currentTaskName: row.currentTaskName || "",
    currentApprover: row.currentApprover || "",
    approvalRemark: row.approvalRemark || "",
    createTime: row.createTime || "",
    updateTime: row.updateTime || "",
    artworks: normalizeArtworkRows(row.artworks || [])
  };
}

export default {
  name: "AcquisitionProjectCreateList",
  components: {
    UserPopupSelect
  },
  data() {
    return {
      loading: false,
      filters: {
        keyword: "",
        method: "",
        approvalStatus: "",
        manager: ""
      },
      rows: [],
      total: 0,
      currentPage: 1,
      pageSize: 20,
      pageSizes: [20, 50, 100],
      workflowSteps: APPROVAL_WORKFLOW_STEPS,
      methodOptions: acquisitionMethodOptions,
      approvalStatusOptions: APPROVAL_STATUS_OPTIONS,
      artworkCategoryOptions: ["中国画", "油画", "版画", "雕塑", "书法", "综合材料", "影像", "装置", "其他"],
      uploadAction: process.env.VUE_APP_BASE_API + "/collection/file/upload",
      uploadHeaders: {
        Authorization: "Bearer " + getToken()
      },
      dialogVisible: false,
      dialogLoading: false,
      dialogSubmitLoading: false,
      dialogSubmitType: "",
      dialogMode: "create",
      dialogReadonly: false,
      dialogStepIndex: 0,
      form: createDefaultForm(),
      userOptions: [],
      artworks: [],
      selectedArtworkRows: [],
      attachments: [],
      attachmentLoading: false,
      processDialogVisible: false,
      processDialogLoading: false,
      processFlowData: createEmptyProcessFlow(),
      formRules: {
        name: [{ required: true, message: "请输入项目名称", trigger: "blur" }],
        manager: [{ required: true, message: "请选择项目负责人", trigger: "change" }],
        method: [{ required: true, message: "请选择征集方式", trigger: "change" }],
        projectIntro: [{ required: true, message: "请输入项目简介", trigger: "blur" }],
        donorIntro: [{ required: true, message: "请输入相关单位/个人简介", trigger: "blur" }]
      }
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
    },
    dialogTitle() {
      if (this.dialogMode === "create") {
        return "征集项目申请";
      }
      return this.dialogReadonly ? "征集项目查看" : "继续办理征集项目";
    },
    managerFilterOptions() {
      return mergeCurrentUserOptions(this.userOptions, this.filters.manager);
    },
    managerDialogOptions() {
      return mergeCurrentUserOptions(this.userOptions, this.form.manager);
    }
  },
  created() {
    this.fetchList();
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
    approvalStatusTagType(status) {
      return {
        草稿: "info",
        待审核: "warning",
        审核中: "",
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
    canEditRecord(record) {
      return record && (record.approvalStatus === "草稿" || record.approvalStatus === "已退回");
    },
    canSubmitRecord(record) {
      return this.canEditRecord(record);
    },
    async fetchList() {
      this.loading = true;
      try {
        const response = await acquisitionProjectList({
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
    buildAttachmentUploadData() {
      const payload = {
        bizType: ACQUISITION_ATTACHMENT_BIZ_TYPE
      };
      if (this.form.code) {
        payload.bizld = this.form.code;
        payload.bizId = this.form.code;
      }
      return payload;
    },
    beforeAttachmentUpload() {
      return true;
    },
    async loadAttachmentFiles(projectCode, fallbackRows) {
      if (!projectCode) {
        this.attachments = normalizeAttachmentRows(fallbackRows || []);
        return;
      }

      this.attachmentLoading = true;
      try {
        const response = await collectionFileList({
          bizType: ACQUISITION_ATTACHMENT_BIZ_TYPE,
          bizld: projectCode,
          bizId: projectCode
        });
        const rows = normalizeAttachmentRows((response && response.rows) || (response && response.data) || []);
        this.attachments = rows.length ? rows : normalizeAttachmentRows(fallbackRows || []);
      } catch (error) {
        this.attachments = normalizeAttachmentRows(fallbackRows || []);
      } finally {
        this.attachmentLoading = false;
      }
    },
    async handleAttachmentUploadSuccess(res) {
      if (!res || res.code !== 200) {
        this.$message.error((res && res.msg) || "附件上传失败");
        return;
      }
      this.$message.success((res && res.msg) || "附件上传成功");
      await this.loadAttachmentFiles(this.form.code, this.attachments);
    },
    handleAttachmentUploadError() {
      this.$message.error("附件上传失败");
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
    async deleteAttachment(row) {
      if (!row || !row.id) {
        this.$message.warning("附件不存在");
        return;
      }

      try {
        await this.$confirm("确定删除当前附件吗？", "提示", {
          type: "warning"
        });
        await collectionFileDelete({
          fileIds: [row.id]
        });
        this.$message.success("附件删除成功");
        await this.loadAttachmentFiles(this.form.code, this.attachments);
      } catch (error) {
        if (error !== "cancel" && error !== "close") {
          this.$message.error("附件删除失败");
        }
      }
    },
    async openCreateDialog() {
      this.dialogMode = "create";
      this.dialogReadonly = false;
      this.dialogStepIndex = 0;
      this.resetEditor();
      await this.loadAttachmentFiles("");
      this.dialogVisible = true;
    },
    async openEditDialog(row) {
      if (!row) {
        return;
      }

      this.dialogMode = this.canEditRecord(row) ? "edit" : "view";
      this.dialogReadonly = !this.canEditRecord(row);
      this.dialogStepIndex = this.resolveStepIndex(row);
      this.dialogVisible = true;
      this.dialogLoading = true;
      try {
        const response = await acquisitionProjectDetail(row.id ? { id: row.id } : { code: row.code });
        const data = normalizeProjectRow((response && response.data) || {});
        this.form = {
          ...createDefaultForm(),
          ...data
        };
        this.artworks = normalizeArtworkRows(data.artworks || []);
        await this.loadAttachmentFiles(this.form.code, []);
        this.$nextTick(() => {
          if (this.$refs.projectForm) {
            this.$refs.projectForm.clearValidate();
          }
        });
      } catch (error) {
        this.$message.error("征集项目详情加载失败");
      } finally {
        this.dialogLoading = false;
      }
    },
    handleView(row) {
      this.openEditDialog(row);
    },
    closeDialog() {
      this.dialogVisible = false;
    },
    handleDialogClosed() {
      this.resetEditor();
      this.dialogMode = "create";
      this.dialogReadonly = false;
      this.dialogLoading = false;
      this.dialogSubmitLoading = false;
      this.dialogSubmitType = "";
      this.dialogStepIndex = 0;
    },
    resetEditor() {
      this.form = createDefaultForm();
      this.artworks = [];
      this.selectedArtworkRows = [];
      this.attachments = [];
      this.attachmentLoading = false;
      this.$nextTick(() => {
        if (this.$refs.projectForm) {
          this.$refs.projectForm.clearValidate();
        }
      });
    },
    addArtwork() {
      this.artworks = [...this.artworks, createArtwork(this.artworks.length + 1)];
    },
    handleArtworkSelectionChange(selection) {
      this.selectedArtworkRows = selection;
    },
    syncArtworkSize(row) {
      if (!row) {
        return;
      }
      this.$set(row, "size", formatArtworkSize(row));
    },
    handleArtworkImageChange(file, row) {
      const rawFile = file && (file.raw || file);
      if (!rawFile || !row) {
        return false;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        this.$set(row, "imageUrl", event.target.result);
        this.$set(row, "imageName", rawFile.name || "");
        this.$set(row, "image", "有");
      };
      reader.readAsDataURL(rawFile);
      return false;
    },
    removeSelectedArtworks() {
      if (!this.selectedArtworkRows.length) {
        return;
      }
      const selectedKeys = new Set(this.selectedArtworkRows.map((item) => item.key));
      this.artworks = this.artworks
        .filter((item) => !selectedKeys.has(item.key))
        .map((item, index) => ({ ...item, key: index + 1 }));
      this.selectedArtworkRows = [];
    },
    duplicateArtwork() {
      if (!this.artworks.length) {
        return;
      }
      const source = this.selectedArtworkRows[0] || this.artworks[this.artworks.length - 1];
      const next = clone(source);
      next.key = this.artworks.length + 1;
      next.id = null;
      next.name = `${next.name || "新作品"}（复制）`;
      this.artworks = [...this.artworks, next];
    },
    buildPayload() {
      return {
        id: this.form.id,
        code: this.form.code,
        name: this.form.name,
        department: this.form.department,
        manager: this.form.manager,
        method: this.form.method,
        projectIntro: this.form.projectIntro,
        donorIntro: this.form.donorIntro,
        plan: this.form.plan,
        artworks: this.artworks.map((item, index) => {
          const normalized = normalizeArtworkRows([{ ...item, key: item.key || index + 1 }])[0];
          normalized.size = formatArtworkSize(normalized) || normalized.size || "";
          normalized.image = normalized.imageUrl || normalized.image === "有" ? "有" : "无";
          return {
            id: normalized.id,
            projectId: normalized.projectId,
            name: normalized.name,
            category: normalized.category,
            author: normalized.author,
            size: normalized.size,
            year: normalized.year,
            form: normalized.form,
            source: normalized.source,
            quantity: normalized.quantity,
            image: normalized.image,
            imageUrl: normalized.imageUrl,
            imageName: normalized.imageName,
            sortOrder: index + 1
          };
        })
      };
    },
    async saveDraftProject() {
      this.dialogSubmitLoading = true;
      this.dialogSubmitType = "save";
      try {
        const payload = this.buildPayload();
        const request = payload.id ? acquisitionProjectUpdate : acquisitionProjectSave;
        const response = await request(payload);
        this.$message.success((response && response.msg) || "草稿保存成功");
        this.closeDialog();
        this.currentPage = 1;
        await this.fetchList();
      } catch (error) {
        this.$message.error("草稿保存失败");
      } finally {
        this.dialogSubmitLoading = false;
        this.dialogSubmitType = "";
      }
    },
    submitProject() {
      if (!this.$refs.projectForm) {
        return;
      }

      this.$refs.projectForm.validate(async (valid) => {
        if (!valid) {
          this.$message.warning("请先补全表单中的必填信息");
          return;
        }
        if (!this.isFreeMethod && !this.form.plan) {
          this.$message.warning("请输入征集方案");
          return;
        }
        if (!this.artworks.some((item) => item && item.name)) {
          this.$message.warning("请至少录入一条作品信息");
          return;
        }

        this.dialogSubmitLoading = true;
        this.dialogSubmitType = "submit";
        try {
          const payload = this.buildPayload();
          const saveRequest = payload.id ? acquisitionProjectUpdate : acquisitionProjectSave;
          const saveResponse = await saveRequest(payload);
          const savedData = normalizeProjectRow((saveResponse && saveResponse.data) || {});
          await acquisitionProjectSubmit({
            id: savedData.id,
            code: savedData.code
          });
          this.$message.success("征集项目已提交，已进入审核队列");
          this.closeDialog();
          this.currentPage = 1;
          await this.fetchList();
        } catch (error) {
          this.$message.error("提交申请失败");
        } finally {
          this.dialogSubmitLoading = false;
          this.dialogSubmitType = "";
        }
      });
    },
    async handleSubmit(row) {
      if (!row || !row.id) {
        this.$message.warning("申请记录不存在");
        return;
      }

      try {
        await this.$confirm(`确定提交 ${row.code || "当前项目"} 进入审批吗？`, "提示", {
          type: "warning"
        });
        await acquisitionProjectSubmit({
          id: row.id,
          code: row.code
        });
        this.$message.success("提交成功");
        await this.fetchList();
      } catch (error) {
        if (error !== "cancel" && error !== "close") {
          this.$message.error("提交失败");
        }
      }
    },
    async removeRow(row) {
      if (!row || !row.id) {
        return;
      }

      try {
        await this.$confirm(`确认删除项目 ${row.code} 吗？`, "提示", {
          type: "warning"
        });
        await acquisitionProjectDelete({
          id: row.id
        });
        this.$message.success("项目已删除");
        if (this.rows.length === 1 && this.currentPage > 1) {
          this.currentPage -= 1;
        }
        await this.fetchList();
      } catch (error) {
        if (error !== "cancel" && error !== "close") {
          this.$message.error("删除失败");
        }
      }
    },
    async openProcessDialog(row) {
      if (!row || !row.id) {
        this.$message.warning("申请记录不存在");
        return;
      }

      this.processDialogVisible = true;
      this.processDialogLoading = true;
      try {
        const response = await acquisitionProjectProcessFlow({
          id: row.id,
          code: row.code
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
.acquisition-create-page {
  min-height: 100%;
  padding: 16px 10px;
  background: #edf3fb;
}

.acquisition-filter-card,
.acquisition-table-card {
  margin-bottom: 16px;
  border: 1px solid #d9e1ec;
  border-radius: 10px;
  background: #ffffff;
}

.acquisition-filter-card /deep/ .el-card__body,
.acquisition-table-card /deep/ .el-card__body {
  padding: 18px 20px;
}

.acquisition-filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 0;
  width: 100%;
}

.acquisition-filter-form /deep/ .el-form-item {
  margin-bottom: 0;
  margin-right: 14px;
}

.acquisition-filter-form /deep/ .el-form-item__label {
  padding-right: 10px;
  color: #17365d;
  font-weight: 600;
}

.acquisition-filter-form /deep/ .el-input,
.acquisition-filter-form /deep/ .el-select {
  width: 220px;
}

.acquisition-filter-form__submit /deep/ .el-form-item__content {
  margin-left: 0 !important;
}

.acquisition-table-card__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.acquisition-table-card__summary {
  flex: 1;
  min-width: 260px;
  color: #667085;
  line-height: 1.6;
}

.acquisition-table-wrap {
  overflow-x: auto;
}

.acquisition-table /deep/ th {
  background: #f7faff;
  color: #17365d;
  font-weight: 600;
}

.acquisition-table /deep/ td,
.acquisition-table /deep/ th {
  padding: 10px 0;
}

.acquisition-table /deep/ .el-table::before {
  background-color: #e2e8f0;
}

.acquisition-table-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
}

.acquisition-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.acquisition-pagination /deep/ .el-pagination {
  padding: 0;
}

.acquisition-editor,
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

.acquisition-section-block__actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.acquisition-upload-row {
  margin-top: 8px;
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

.table-cell-input--center /deep/ .el-input__inner {
  text-align: center;
}

.table-cell-select {
  display: block;
}

.table-cell-select /deep/ .el-input__inner {
  height: 38px;
  border: 0;
  border-radius: 0;
  background: transparent;
  padding: 0;
}

.table-cell-select /deep/ .el-input__suffix {
  right: 4px;
}

.artwork-size-fields {
  display: flex;
  align-items: center;
  gap: 4px;
}

.artwork-size-fields__input {
  flex: 1;
  min-width: 0;
}

.artwork-size-fields__split {
  color: #999;
  font-size: 12px;
}

.artwork-image-uploader {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 70px;
  height: 70px;
  border: 1px dashed #d0d7e2;
  background: #fafcff;
  cursor: pointer;
}

.artwork-image-uploader__icon {
  color: #8c9ab0;
  font-size: 18px;
}

.artwork-image-uploader__text {
  color: #5b6b82;
  font-size: 12px;
}

.artwork-image-uploader__preview {
  width: 68px;
  height: 68px;
}

.table-action-buttons {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.acquisition-create-page /deep/ .acquisition-editor-dialog,
.acquisition-create-page /deep/ .acquisition-process-dialog {
  border-radius: 8px;
  overflow: hidden;
}

.acquisition-create-page /deep/ .acquisition-editor-dialog .el-dialog__header,
.acquisition-create-page /deep/ .acquisition-process-dialog .el-dialog__header {
  padding: 14px 18px;
  border-bottom: 1px solid #d9e1ec;
}

.acquisition-create-page /deep/ .acquisition-editor-dialog .el-dialog__title,
.acquisition-create-page /deep/ .acquisition-process-dialog .el-dialog__title {
  color: #17365d;
  font-size: 18px;
  font-weight: 600;
}

.acquisition-create-page /deep/ .acquisition-editor-dialog .el-dialog__body {
  padding: 18px 20px 12px;
}

.acquisition-create-page /deep/ .acquisition-process-dialog .el-dialog__body {
  padding: 18px 20px 12px;
}

.acquisition-create-page /deep/ .acquisition-editor-dialog .el-dialog__footer,
.acquisition-create-page /deep/ .acquisition-process-dialog .el-dialog__footer {
  padding: 12px 20px 18px;
  border-top: 1px solid #d9e1ec;
  background: #ffffff;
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
