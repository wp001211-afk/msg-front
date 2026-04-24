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
          <el-input
            v-model.trim="filters.manager"
            clearable
            placeholder="项目负责人"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>

        <el-form-item class="acquisition-filter-form__submit">
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="acquisition-table-card" shadow="never">
      <div class="acquisition-table-card__toolbar">
        <div class="acquisition-table-card__summary">
          当前总共 {{ filteredRows.length }} 条记录，可直接新增、查看并维护征集项目信息。
        </div>
        <el-button type="primary" icon="el-icon-plus" @click="openCreateDialog">新增</el-button>
      </div>

      <div class="acquisition-table-wrap">
        <el-table
          v-loading="loading"
          :data="pagedRows"
          row-key="code"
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
                {{ scope.row.method || '--' }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="department" label="征集部门" width="140" show-overflow-tooltip />
          <el-table-column prop="manager" label="项目负责人" width="120" show-overflow-tooltip />
          <el-table-column prop="currentTask" label="当前节点" min-width="280" show-overflow-tooltip />
          <el-table-column prop="storageManager" label="库房管理员" width="130" show-overflow-tooltip />

          <el-table-column label="状态" width="108" align="center">
            <template slot-scope="scope">
              <el-tag :type="approvalStatusTagType(scope.row.approvalStatus)" effect="plain">
                {{ scope.row.approvalStatus || '--' }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="160" align="center">
            <template slot-scope="scope">
              <div class="acquisition-table-actions">
                <el-button size="mini" type="primary" @click="handleView(scope.row)">查看</el-button>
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
      custom-class="acquisition-editor-dialog"
      :title="dialogMode === 'edit' ? '继续办理征集项目' : '征集项目申请'"
      top="18px"
      width="1400px"
      @closed="handleDialogClosed"
    >
      <div class="acquisition-editor">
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
                  <el-input v-model.trim="form.name" placeholder="请输入项目名称" />
                </el-form-item>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="项目编号" prop="code">
                  <el-input v-model="form.code" placeholder="电脑自动选择" />
                </el-form-item>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="项目负责人" prop="manager">
                  <el-input v-model.trim="form.manager" placeholder="请输入项目负责人" />
                </el-form-item>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="征集方式" prop="method">
                  <el-select v-model="form.method" placeholder="请选择征集方式">
                    <el-option v-for="item in methodSelectOptions" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </el-col>

              <el-col :span="24">
                <el-form-item label="项目简介" prop="projectIntro">
                  <el-input v-model.trim="form.projectIntro" placeholder="请输入项目简介" />
                </el-form-item>
              </el-col>

              <el-col :span="24">
                <el-form-item label="相关单位/个人简介" prop="donorIntro">
                  <el-input v-model.trim="form.donorIntro" placeholder="请输入相关单位/个人简介" />
                </el-form-item>
              </el-col>

              <el-col :span="24">
                <el-form-item label="征集方案" prop="plan">
                  <el-input
                    v-model.trim="form.plan"
                    :disabled="isFreeMethod"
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
            <div class="acquisition-section-block__actions">
              <el-button size="mini" @click="addArtwork">录入</el-button>
              <el-button size="mini" :disabled="!selectedArtworkRows.length" @click="removeSelectedArtworks">删除</el-button>
              <el-button size="mini" :disabled="!artworks.length" @click="fillArtworkSamples">录入样例</el-button>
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
            :row-class-name="getArtworkRowClass"
            @selection-change="handleArtworkSelectionChange"
          >
            <el-table-column type="selection" width="36" align="center" />

            <el-table-column label="序" width="36" align="center">
              <template slot-scope="scope">
                {{ scope.$index + 1 }}
              </template>
            </el-table-column>

            <el-table-column label="作品名称" min-width="220">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.name" size="mini" class="table-cell-input" placeholder="作品名称" />
              </template>
            </el-table-column>

            <el-table-column label="实际数量" width="64" align="center">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.quantity" size="mini" class="table-cell-input table-cell-input--center" />
              </template>
            </el-table-column>

            <el-table-column label="类别" width="220">
              <template slot-scope="scope">
                <el-select
                  v-model="scope.row.category"
                  size="mini"
                  clearable
                  filterable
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
                <el-input v-model.trim="scope.row.author" size="mini" class="table-cell-input" placeholder="" />
              </template>
            </el-table-column>

            <el-table-column label="尺寸(cm)" width="180">
              <template slot-scope="scope">
                <div class="artwork-size-fields">
                  <el-input
                    v-model.trim="scope.row.sizeLength"
                    size="mini"
                    class="table-cell-input artwork-size-fields__input"
                    placeholder="长"
                    @input="syncArtworkSize(scope.row)"
                  />
                  <span class="artwork-size-fields__split">x</span>
                  <el-input
                    v-model.trim="scope.row.sizeWidth"
                    size="mini"
                    class="table-cell-input artwork-size-fields__input"
                    placeholder="宽"
                    @input="syncArtworkSize(scope.row)"
                  />
                  <span class="artwork-size-fields__split">x</span>
                  <el-input
                    v-model.trim="scope.row.sizeHeight"
                    size="mini"
                    class="table-cell-input artwork-size-fields__input"
                    placeholder="高"
                    @input="syncArtworkSize(scope.row)"
                  />
                </div>
              </template>
            </el-table-column>

            <el-table-column label="创作年代" width="82">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.year" size="mini" class="table-cell-input table-cell-input--center" placeholder="" />
              </template>
            </el-table-column>

            <el-table-column label="形态形制" width="70">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.form" size="mini" class="table-cell-input" placeholder="" />
              </template>
            </el-table-column>

            <el-table-column label="来源" min-width="140">
              <template slot-scope="scope">
                <el-input v-model.trim="scope.row.source" size="mini" class="table-cell-input" placeholder="来源" />
              </template>
            </el-table-column>

            <el-table-column label="图片" width="160" align="center">
              <template slot-scope="scope">
                <el-upload
                  action="#"
                  :show-file-list="false"
                  :auto-upload="false"
                  accept="image/*"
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

        <div class="acquisition-upload-row">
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
          <el-table
            v-loading="attachmentLoading"
            :data="attachments"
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

            <el-table-column label="类型说明" min-width="150" prop="mimeType" show-overflow-tooltip />
            <el-table-column label="文件名称" min-width="380" prop="fileName" show-overflow-tooltip />
            <el-table-column label="后缀名" width="90" align="center" prop="fileSuffix" />
            <el-table-column label="大小" width="110" align="center" prop="fileSize" />
            <el-table-column label="备注" min-width="180" prop="remark" show-overflow-tooltip />

            <el-table-column label="操作" width="130" align="center">
              <template slot-scope="scope">
                <div class="table-action-buttons">
                  <el-button type="text" size="mini" @click="previewAttachment(scope.row)">查看</el-button>
                  <el-button type="text" size="mini" @click="deleteAttachment(scope.row)">删除</el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <div slot="footer" class="acquisition-editor-dialog__footer">
        <el-button @click="closeDialog">取消</el-button>
        <el-button @click="resetEditor">重置</el-button>
        <el-button @click="saveDraftProject">保存草稿</el-button>
        <el-button type="primary" @click="submitProject">提交申请</el-button>
      </div>
    </el-dialog>
  </div>
</template><script>
import { getToken } from "@/utils/auth";
import { collectionFileList, collectionFilePreview, collectionFileDelete } from "@/api/yewu/sumapi";
import {
  acquisitionWorkflowSteps,
  acquisitionMethodOptions,
  isFreeAcquisitionMethod,
  createAcquisitionProjectDraft,
  deleteAcquisitionProjects,
  getAcquisitionProjects,
  saveAcquisitionProject
} from "../../mock/acquisitionData";

const ACQUISITION_ATTACHMENT_BIZ_TYPE = "cpzjfj";

function createProjectCode() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const seed = String(now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()).padStart(5, "0");
  return `ZJMSGJ${year}${month}${day}${seed}`;
}

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function createDefaultForm() {
  return {
    name: "",
    code: createProjectCode(),
    manager: "",
    method: acquisitionMethodOptions[0],
    projectIntro: "",
    donorIntro: "",
    plan: ""
  };
}

function createArtwork(key) {
  return {
    key,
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

function createAttachment(key) {
  return {
    key,
    type: "拟征集作品附件",
    name: `待上传附件${key}.pdf`,
    ext: "pdf",
    size: "--",
    status: "待上传"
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
    remark: item.remark || item.description || "",
    fileUrl: item.fileUrl || item.url || "",
    type: item.mimeType || item.typeName || item.type || "",
    name: item.fileName || item.name || "",
    ext: item.fileSuffix || item.ext || "",
    size: formatFileSize(item.fileSize || item.size || "")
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
    .split(/[xX脳*]/)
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
      imageUrl: item.imageUrl || item.url || item.fileUrl || "",
      imageName: item.imageName || item.fileName || ""
    };
    normalized.size = formatArtworkSize(normalized) || item.size || "";
    normalized.image = normalized.imageUrl || item.image === "有" ? "有" : "无";
    return normalized;
  });
}

export default {
  name: "AcquisitionProjectCreateList",
  data() {
    return {
      loading: false,
      dialogVisible: false,
      dialogMode: "create",
      dialogStepIndex: 0,
      filters: {
        method: "",
        approvalStatus: "",
        keyword: "",
        manager: ""
      },
      rows: [],
      selectedArtworkRows: [],
      attachmentLoading: false,
      currentPage: 1,
      pageSize: 20,
      pageSizes: [20, 50, 100],
      workflowSteps: acquisitionWorkflowSteps,
      methodOptions: acquisitionMethodOptions,
      artworkCategoryOptions: ["中国画", "油画", "版画", "雕塑", "书法", "综合材料", "影像", "装置", "其他"],
      uploadAction: process.env.VUE_APP_BASE_API + "/collection/file/upload",
      uploadHeaders: {
        Authorization: "Bearer " + getToken()
      },
      form: createDefaultForm(),
      artworks: [],
      attachments: [],
      formRules: {
        name: [{ required: true, message: "请输入项目名称", trigger: "blur" }],
        code: [{ required: true, message: "项目编号不能为空", trigger: "blur" }],
        manager: [{ required: true, message: "请输入项目负责人", trigger: "blur" }],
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
    approvalStatusOptions() {
      return Array.from(new Set(this.rows.map((item) => item.approvalStatus).filter(Boolean)));
    },
    filteredRows() {
      const keyword = this.filters.keyword.trim().toLowerCase();
      const managerKeyword = this.filters.manager.trim().toLowerCase();
      return this.rows.filter((item) => {
        const matchMethod = !this.filters.method || item.method === this.filters.method;
        const matchStatus = !this.filters.approvalStatus || item.approvalStatus === this.filters.approvalStatus;
        const matchManager = !managerKeyword || String(item.manager || "").toLowerCase().includes(managerKeyword);
        const matchKeyword =
          !keyword ||
          String(item.code || "").toLowerCase().includes(keyword) ||
          String(item.name || "").toLowerCase().includes(keyword);
        return matchMethod && matchStatus && matchManager && matchKeyword;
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
    this.fetchProjects();
  },
  methods: {
    fetchProjects() {
      this.loading = true;
      try {
        this.rows = getAcquisitionProjects().map((item) => ({
          ...item,
          code: item.code || "--",
          name: item.name || "--",
          department: item.department || "--",
          manager: item.manager || "--",
          method: item.method || "--",
          currentTask: item.currentTask || item.stage || "--",
          storageManager: item.storageManager || "--",
          approvalStatus: item.approvalStatus || "鑽夌"
        }));
        this.ensureCurrentPageInRange();
      } finally {
        this.loading = false;
      }
    },
    ensureCurrentPageInRange() {
      const totalPages = Math.max(1, Math.ceil(this.filteredRows.length / this.pageSize));
      if (this.currentPage > totalPages) {
        this.currentPage = totalPages;
      }
      if (this.currentPage < 1) {
        this.currentPage = 1;
      }
    },
    handleSearch() {
      this.currentPage = 1;
      this.ensureCurrentPageInRange();
    },
    handleCurrentChange(page) {
      this.currentPage = page;
    },
    handleSizeChange(size) {
      this.pageSize = size;
      this.currentPage = 1;
      this.ensureCurrentPageInRange();
    },
    getAttachmentBizld() {
      return this.dialogMode === "edit" ? (this.form.code || "") : "";
    },
    buildAttachmentUploadData() {
      const bizld = this.getAttachmentBizld();
      return {
        bizType: ACQUISITION_ATTACHMENT_BIZ_TYPE,
        bizld,
        bizId: bizld
      };
    },
    beforeAttachmentUpload() {
      return true;
    },
    async loadAttachmentFiles(projectCode, fallbackRows) {
      this.attachmentLoading = true;
      try {
        const bizld = projectCode || "";
        const res = await collectionFileList({
          bizType: ACQUISITION_ATTACHMENT_BIZ_TYPE,
          bizld,
          bizId: bizld
        });
        const rows = normalizeAttachmentRows((res && res.rows) || (res && res.data) || []);
        this.attachments = rows.length ? rows : normalizeAttachmentRows(fallbackRows || []);
      } catch (error) {
        this.attachments = normalizeAttachmentRows(fallbackRows || []);
      } finally {
        this.attachmentLoading = false;
      }
    },
    async handleAttachmentUploadSuccess(res) {
      if (!res || res.code !== 200) {
        this.$message.error((res && res.msg) || "闄勪欢涓婁紶澶辫触");
        return;
      }
      this.$message.success((res && res.msg) || "闄勪欢涓婁紶鎴愬姛");
      await this.loadAttachmentFiles(this.getAttachmentBizld(), this.attachments);
    },
    handleAttachmentUploadError() {
      this.$message.error("闄勪欢涓婁紶澶辫触");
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
        await this.loadAttachmentFiles(this.getAttachmentBizld(), this.attachments);
      } catch (error) {
        if (error !== "cancel") {
          this.$message.error("附件删除失败");
        }
      }
    },
    async openCreateDialog() {
      this.dialogMode = "create";
      this.dialogStepIndex = 0;
      this.resetEditor();
      await this.loadAttachmentFiles("");
      this.dialogVisible = true;
    },
    async openEditDialog(row) {
      this.dialogMode = "edit";
      this.dialogStepIndex = Number.isInteger(row.stepIndex) ? row.stepIndex : 0;
      this.form = {
        name: row.name === "--" ? "" : row.name,
        code: row.code === "--" ? createProjectCode() : row.code,
        manager: row.manager === "--" ? "" : row.manager,
        method: row.method === "--" ? acquisitionMethodOptions[0] : row.method,
        projectIntro: row.projectIntro === "--" ? "" : row.projectIntro,
        donorIntro: row.donorIntro === "--" ? "" : row.donorIntro,
        plan: row.plan === "--" ? "" : row.plan
      };
      this.artworks = Array.isArray(row.artworks) && row.artworks.length ? normalizeArtworkRows(clone(row.artworks)) : [];
      this.attachments = Array.isArray(row.attachments) && row.attachments.length ? clone(row.attachments) : [];
      await this.loadAttachmentFiles(this.form.code, this.attachments);
      this.selectedArtworkRows = [];
      this.dialogVisible = true;
      this.$nextTick(() => {
        if (this.$refs.projectForm) {
          this.$refs.projectForm.clearValidate();
        }
      });
    },
    closeDialog() {
      this.dialogVisible = false;
    },
    handleDialogClosed() {
      this.dialogMode = "create";
      this.dialogStepIndex = 0;
      this.resetEditor();
    },
    resetEditor() {
      this.form = createDefaultForm();
      this.artworks = [];
      this.attachments = [];
      this.selectedArtworkRows = [];
      this.attachmentLoading = false;
      this.$nextTick(() => {
        if (this.$refs.projectForm) {
          this.$refs.projectForm.clearValidate();
        }
      });
    },
    handleView(row) {
      this.openEditDialog(row);
    },
    removeRow(row) {
      this.$confirm(`确认删除项目 ${row.code} 吗？`, "提示", {
        type: "warning"
      })
        .then(() => {
          deleteAcquisitionProjects(row.code);
          this.$message.success("项目已删除");
          this.fetchProjects();
        })
        .catch(() => {});
    },
    addArtwork() {
      this.artworks = [...this.artworks, createArtwork(this.artworks.length + 1)];
    },
    getArtworkRowClass() {
      return "artwork-entry-row";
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
      const last = clone(source);
      last.key = this.artworks.length + 1;
      last.name = `${last.name || "新作品"}（复制）`;
      this.artworks = [...this.artworks, last];
    },
    removeArtwork(key) {
      this.artworks = this.artworks
        .filter((item) => item.key !== key)
        .map((item, index) => ({ ...item, key: index + 1 }));
    },
    removeLastArtwork() {
      if (!this.artworks.length) {
        return;
      }
      this.removeArtwork(this.artworks[this.artworks.length - 1].key);
    },
    fillSample(record) {
      Object.assign(record, {
        name: record.name || "拟征集作品",
        category: record.category || "中国画",
        author: record.author || "待补充",
        sizeLength: record.sizeLength || "68",
        sizeWidth: record.sizeWidth || "46",
        sizeHeight: record.sizeHeight || "",
        year: record.year || "待补充",
        form: record.form || "镜片",
        source: record.source || "征集项目",
        image: "有"
      });
      this.syncArtworkSize(record);
    },
    fillArtworkSamples() {
      if (!this.artworks.length) {
        return;
      }
      const targetRows = this.selectedArtworkRows.length ? this.selectedArtworkRows : [this.artworks[this.artworks.length - 1]];
      targetRows.forEach((item) => this.fillSample(item));
    },
    addAttachment() {
      return false;
    },
    mockUpload(record) {
      this.$set(record, "status", "已上传");
      this.$set(record, "size", record.size === "--" ? "0.5 MB" : record.size);
      this.$message.success(`已完成 ${record.name} 的模拟上传`);
    },
    renameAttachment(record) {
      const ext = record.ext || "pdf";
      this.$set(record, "name", `${record.type || "附件"}-${record.key}.${ext}`);
      this.$message.success("附件名称已按规范更新");
    },
    attachmentStatusTagType(status) {
      return {
        已上传: "success",
        待上传: "warning",
        待审核: "info"
      }[status] || "info";
    },
    approvalStatusTagType(status) {
      return {
        草稿: "info",
        待审核: "warning",
        审核中: "",
        已通过: "success",
        已归档: "success",
        已退回: "danger"
      }[status] || "info";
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
    buildProject(approvalStatus, stage, stepIndex, currentTask) {
      const artworks = this.artworks.map((item, index) => {
        const normalized = normalizeArtworkRows([{ ...item, key: item.key || index + 1 }])[0];
        normalized.size = formatArtworkSize(normalized);
        normalized.image = normalized.imageUrl || normalized.image === "有" ? "有" : "无";
        return normalized;
      });
      return createAcquisitionProjectDraft({
        ...this.form,
        approvalStatus,
        stage,
        stepIndex,
        currentTask,
        approvalNode: stage,
        archiveStatus: approvalStatus === "草稿" ? "未归档" : "整理中",
        artworks,
        attachments: this.attachments
      });
    },
    persistProject(project, successMessage) {
      saveAcquisitionProject(project);
      this.$message.success(successMessage);
      this.dialogVisible = false;
      this.fetchProjects();
      this.currentPage = 1;
    },
    saveDraftProject() {
      const project = this.buildProject("草稿", "组建征集档案", 0, "等待补充申请信息");
      this.persistProject(project, "征集项目草稿已保存");
    },
    submitProject() {
      this.$refs.projectForm.validate((valid) => {
        if (!valid) {
          this.$message.warning("请先补全表单中的必填信息");
          return;
        }

        const hasArtworkName = this.artworks.some((item) => item.name);
        if (!hasArtworkName) {
          this.$message.warning("请至少录入一条作品信息");
          return;
        }

        const project = this.buildProject("待审核", "上传专家意见表", 1, "等待上传专家意见表并提交审核");
        this.persistProject(project, "征集项目已提交，已进入审核队列");
      });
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

.acquisition-editor {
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

.compact-editor-table /deep/ .artwork-entry-row > td {
  background: #eaf3ff;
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
  flex: 0 0 auto;
  color: #409eff;
  font-size: 14px;
  font-weight: 600;
}

.artwork-image-upload {
  display: flex;
  justify-content: center;
}

.artwork-image-upload /deep/ .el-upload {
  width: 100%;
}

.artwork-image-uploader {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  width: 100%;
  height: 98px;
  border: 1px solid #d7e4f7;
  border-radius: 4px;
  background: #f3f8ff;
  overflow: hidden;
  cursor: pointer;
}

.artwork-image-uploader__icon {
  color: #7d99bd;
  font-size: 30px;
  line-height: 1;
}

.artwork-image-uploader__text {
  margin-top: 6px;
  color: #7d99bd;
  font-size: 12px;
}

.artwork-image-uploader__preview {
  width: 100%;
  height: 100%;
}

.table-action-buttons {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.acquisition-editor__intro {
  margin-bottom: 16px;
}

.acquisition-editor__title {
  color: #1d3557;
  font-size: 18px;
  font-weight: 700;
}

.acquisition-editor__desc {
  margin-top: 6px;
  color: #70839e;
  line-height: 1.7;
}

.acquisition-summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.acquisition-summary-card {
  padding: 18px 18px 16px;
  border: 1px solid #e3ebf4;
  border-radius: 10px;
  background:
    radial-gradient(circle at top right, rgba(79, 150, 255, 0.14), transparent 34%),
    linear-gradient(145deg, #ffffff 0%, #f6fbff 100%);
}

.acquisition-summary-card__label {
  color: #6a7d97;
  font-size: 13px;
}

.acquisition-summary-card__value {
  margin-top: 10px;
  color: #173b67;
  font-size: 24px;
  font-weight: 700;
}

.acquisition-summary-card__meta {
  margin-top: 8px;
  color: #7f8fa8;
  line-height: 1.7;
}

.editor-section-card,
.editor-side-card {
  margin-bottom: 16px;
  border: 1px solid #e1e9f4;
  border-radius: 10px;
}

.editor-section-card /deep/ .el-card__body,
.editor-side-card /deep/ .el-card__body {
  padding: 18px;
}

.editor-steps {
  margin-bottom: 18px;
}

.project-form /deep/ .el-form-item {
  margin-bottom: 16px;
}

.editor-section-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.editor-section-toolbar__title,
.editor-side-card__title {
  color: #26466f;
  font-size: 16px;
  font-weight: 700;
}

.editor-section-toolbar__actions,
.editor-table-actions,
.acquisition-editor-dialog__footer {
  display: flex;
  gap: 8px;
}

.editor-data-table /deep/ .el-input-number {
  width: 100%;
}

.editor-data-table /deep/ .el-input-number .el-input__inner {
  text-align: left;
}

.editor-table-actions {
  justify-content: center;
}

.editor-side-card--flow {
  background:
    radial-gradient(circle at top right, rgba(255, 183, 77, 0.15), transparent 30%),
    linear-gradient(180deg, #fffdfa 0%, #fff8ef 100%);
}

.editor-side-card__desc {
  margin-top: 6px;
  color: #7f725d;
  line-height: 1.7;
}

.flow-group + .flow-group {
  margin-top: 18px;
}

.flow-group__title {
  margin-bottom: 10px;
  color: #705948;
  font-size: 13px;
  font-weight: 700;
}

.flow-node {
  margin-bottom: 8px;
  padding: 10px 12px;
  border: 1px solid #e9d9ca;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.92);
  color: #5f5248;
  line-height: 1.65;
}

.flow-node--common {
  border-color: #d8e5f8;
  background: #f7fbff;
  color: #45628a;
}

.flow-node--free {
  border-color: #ffe0b6;
}

.flow-node--paid {
  border-color: #d9dcff;
  background: #fbfbff;
}

.tip-item + .tip-item {
  margin-top: 12px;
}

.tip-item__title {
  color: #27466f;
  font-weight: 700;
}

.tip-item__desc {
  margin-top: 4px;
  color: #73839b;
  line-height: 1.65;
}

.acquisition-editor-dialog__footer {
  justify-content: flex-end;
}

.acquisition-editor-dialog /deep/ .el-dialog {
  border-radius: 2px;
  overflow: hidden;
}

.acquisition-editor-dialog /deep/ .el-dialog__header {
  padding: 12px 18px;
  border-bottom: 1px solid #e7eef7;
  background: #fff;
}

.acquisition-editor-dialog /deep/ .el-dialog__title {
  color: #303133;
  font-size: 16px;
  font-weight: 500;
}

.acquisition-editor-dialog /deep/ .el-dialog__body {
  padding: 10px 14px 8px;
  background: #fff;
}

.acquisition-editor-dialog /deep/ .el-dialog__footer {
  padding: 12px 18px 16px;
  border-top: 1px solid #e7eef7;
  background: #fff;
}

@media (max-width: 1440px) {
  .acquisition-flow-step {
    margin-bottom: 6px;
  }
}

@media (max-width: 1200px) {
  .acquisition-table-card__toolbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .acquisition-filter-form {
    display: block;
  }
}

@media (max-width: 768px) {
  .acquisition-create-page {
    padding: 12px;
  }

  .acquisition-filter-card /deep/ .el-card__body,
  .acquisition-table-card /deep/ .el-card__body {
    padding: 14px;
  }

  .acquisition-filter-form {
    display: block;
    width: 100%;
  }

  .acquisition-filter-form /deep/ .el-form-item {
    display: block;
    width: 100%;
    margin: 0 0 12px;
  }

  .acquisition-filter-form /deep/ .el-form-item__content,
  .acquisition-filter-form /deep/ .el-input,
  .acquisition-filter-form /deep/ .el-select {
    width: 100%;
  }

  .acquisition-table-actions {
    flex-direction: column;
  }

  .acquisition-table-card__summary {
    min-width: 100%;
  }

  .acquisition-section-block__header {
    flex-wrap: wrap;
  }
}
</style>





