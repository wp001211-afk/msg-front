<template>
  <div class="image-apply-page">
    <el-card class="image-apply-filter-card" shadow="never">
      <el-form :inline="true" :model="filters" class="image-apply-filter-form" @submit.native.prevent>
        <el-form-item label="单号">
          <el-input v-model.trim="filters.requestNo" clearable placeholder="单号 / 关键字" @keyup.enter.native="handleSearch" />
        </el-form-item>

        <el-form-item label="馆内/外">
          <el-select v-model="filters.requestType" clearable placeholder="馆内/外">
            <el-option label="馆内" value="馆内" />
            <el-option label="馆外" value="馆外" />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="filters.approvalStatus" clearable placeholder="状态">
            <el-option v-for="item in approvalStatusOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>

        <el-form-item label="调用单位">
          <el-input v-model.trim="filters.unitName" clearable placeholder="调用单位" @keyup.enter.native="handleSearch" />
        </el-form-item>

        <el-form-item class="image-apply-filter-form__submit">
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="image-apply-table-card" shadow="never">
      <div class="image-apply-table-card__toolbar">
        <div class="image-apply-table-card__summary">
          当前总共 {{ total }} 条记录，可直接新增、查看并维护高清图像调用信息。
        </div>
        <el-button type="primary" icon="el-icon-plus" @click="openCreateDialog">新增</el-button>
      </div>

      <div class="image-apply-table-wrap">
        <el-table
          ref="listTable"
          v-loading="loading"
          :data="rows"
          style="height: calc(100vh - 352px)"
          class="image-apply-table"
          empty-text="暂无高清图像调用申请"
        >
          <el-table-column label="序号" align="center" type="index" />
          <el-table-column prop="requestNo" label="单号" min-width="140" show-overflow-tooltip />
          <el-table-column label="馆内/外" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="requestTypeTagType(scope.row.requestType)" effect="plain">
                {{ scope.row.requestType || '--' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="unitName" label="调用单位" min-width="140" show-overflow-tooltip />
          <el-table-column prop="department" label="调用部门" width="120" show-overflow-tooltip />
          <el-table-column prop="applicant" label="申请人" width="120" show-overflow-tooltip />
          <el-table-column prop="reason" label="调用事由" min-width="230" show-overflow-tooltip />
          <el-table-column prop="manager" label="图像数据管理员" width="140" show-overflow-tooltip />
          <el-table-column label="状态" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="approvalTagType(scope.row.approvalStatus)" effect="plain">
                {{ scope.row.approvalStatus }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="300" align="center">
            <template slot-scope="scope">
              <div class="image-apply-table-actions">
                <el-button size="mini" type="primary" @click="handleView(scope.row)">查看</el-button>
                <el-button v-if="scope.row.approvalStatus === '草稿'" size="mini" type="success" plain
                  @click="handleSubmit(scope.row)">提交</el-button>
                <el-button size="mini" type="warning" plain @click="openProcessDialog(scope.row)">审核流程</el-button>
                <el-button size="mini" type="danger" plain @click="removeRow(scope.row)">删除</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="image-apply-pagination">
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

    <el-dialog :visible.sync="dialogVisible" :close-on-click-modal="false" custom-class="image-apply-dialog" title="申请"
      top="18px" width="96%" @closed="resetMainDialog">
      <div v-loading="dialogLoading" class="image-apply-dialog__content">
        <div class="image-apply-dialog__panel">
          <el-form ref="requestFormRef" :model="requestForm" :rules="requestFormRules" class="image-request-form"
            label-width="82px">
            <div class="image-request-form__grid">
              <el-form-item label="申请编号" prop="requestNo">
                <el-input v-model="requestForm.requestNo" disabled placeholder="系统自动生成" />
              </el-form-item>

              <el-form-item label="馆内/外" prop="requestType">
                <el-select v-model="requestForm.requestType" placeholder="请选择馆内/馆外">
                  <el-option label="馆内" value="馆内" />
                  <el-option label="馆外" value="馆外" />
                </el-select>
              </el-form-item>

              <el-form-item label="调用单位" prop="unitName">
                <el-input v-model.trim="requestForm.unitName" placeholder="调用单位" />
              </el-form-item>

              <el-form-item label="调用部门" prop="department">
                <el-input v-model.trim="requestForm.department" placeholder="调用部门" />
              </el-form-item>

              <el-form-item label="申请人" prop="applicant">
                <user-popup-select
                  v-model="requestForm.applicant"
                  title="选择申请人"
                  placeholder="请选择申请人"
                />
              </el-form-item>

              <el-form-item label="经办人" prop="manager">
                <user-popup-select
                  v-model="requestForm.manager"
                  title="选择经办人"
                  placeholder="请选择经办人"
                />
              </el-form-item>

              <el-form-item label="调用时间" prop="requestedAt">
                <el-date-picker v-model="requestForm.requestedAt" type="date" placeholder="调用时间"
                  style="width: 100%" value-format="yyyy-MM-dd" />
              </el-form-item>

              <el-form-item label="预计入库" prop="expectedAt">
                <el-date-picker v-model="requestForm.expectedAt" type="date" placeholder="预计入库"
                  style="width: 100%" value-format="yyyy-MM-dd" />
              </el-form-item>
            </div>

            <el-form-item label="调用事由" prop="reason">
              <el-input v-model.trim="requestForm.reason" :rows="3" maxlength="300" placeholder="调用事由" show-word-limit
                type="textarea" />
            </el-form-item>
          </el-form>

          <div class="image-request-items">
            <div class="image-request-items__header">
              <div class="image-request-items__title">高清图像调用清单</div>
              <el-button type="primary" plain @click="openListDialog">添加</el-button>
            </div>

            <el-table :data="requestItems" class="image-request-items__table" empty-text="暂无数据">
              <el-table-column label="序号" width="56" align="center">
                <template slot-scope="scope">
                  {{ scope.$index + 1 }}
                </template>
              </el-table-column>
              <el-table-column prop="name" label="藏品名称" min-width="280" show-overflow-tooltip />
              <el-table-column prop="creationYear" label="创作年代" width="100" align="center" />
              <el-table-column prop="size" label="尺寸" min-width="380" show-overflow-tooltip />
              <el-table-column prop="actualCount" label="实际数量" width="84" align="center" />
              <el-table-column prop="registerNo" label="藏品登记号" width="120" align="center" />
              <el-table-column prop="form" label="形态形制" width="100" align="center" />
              <el-table-column prop="storageStatus" label="库存状态" width="100" align="center" />
              <el-table-column label="图片" width="74" align="center">
                <template slot="header">
                  图片
                  <el-checkbox checked disabled class="image-column-check" />
                </template>
                <template slot-scope="scope">
                  <el-checkbox :checked="scope.row.imageNeeded === '是'" disabled />
                </template>
              </el-table-column>
            </el-table>
          </div>

          <div class="image-request-items image-request-attachments">
            <div class="image-request-items__header">
              <div class="image-request-items__title">附件材料</div>
              <div class="image-request-attachments__upload">
                <el-upload :action="uploadAction" :headers="uploadHeaders" :data="buildAttachmentUploadData()"
                  :show-file-list="false" :before-upload="beforeAttachmentUpload"
                  :on-success="handleAttachmentUploadSuccess" :on-error="handleAttachmentUploadError">
                  <el-button size="small" type="primary" plain>上传附件</el-button>
                </el-upload>
              </div>
            </div>

            <el-table v-loading="attachmentLoading" :data="requestFiles" class="image-request-items__table" empty-text="暂无数据">
              <el-table-column label="序号" width="72" align="center">
                <template slot-scope="scope">
                  {{ scope.$index + 1 }}
                </template>
              </el-table-column>
              <el-table-column prop="fileName" label="文件名称" min-width="320" show-overflow-tooltip />
              <el-table-column prop="fileSuffix" label="后缀名" width="110" align="center" />
              <el-table-column prop="fileSize" label="大小" width="110" align="center" />
              <el-table-column prop="remark" label="备注" min-width="160" show-overflow-tooltip />
              <el-table-column label="操作" width="120" align="center">
                <template slot-scope="scope">
                  <el-button type="text" size="mini" @click="previewAttachment(scope.row)">查看</el-button>
                  <el-button type="text" size="mini" @click="deleteAttachment(scope.row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>

      <div slot="footer" class="image-apply-dialog__footer">
        <el-button @click="closeMainDialog">取消</el-button>
        <el-button :loading="dialogSubmitLoading" type="primary" @click="submitRequestForm">保存草稿</el-button>
      </div>
    </el-dialog>

    <el-dialog :visible.sync="processDialogVisible" :close-on-click-modal="false" append-to-body
      custom-class="image-process-dialog" title="审核流程" top="8vh" width="1200px" @closed="handleProcessDialogClosed">
      <div v-loading="processDialogLoading" class="image-process-wrap">
        <div class="image-process-summary">
          <div class="image-process-summary__item">
            <div class="image-process-summary__label">单号</div>
            <div class="image-process-summary__value">{{ processFlowData.requestNo || "--" }}</div>
          </div>
          <div class="image-process-summary__item">
            <div class="image-process-summary__label">当前状态</div>
            <div class="image-process-summary__value">{{ processFlowData.approvalStatus || "--" }}</div>
          </div>
          <div class="image-process-summary__item">
            <div class="image-process-summary__label">当前节点</div>
            <div class="image-process-summary__value">{{ processFlowData.currentTaskName || "--" }}</div>
          </div>
          <div class="image-process-summary__item">
            <div class="image-process-summary__label">当前审批人</div>
            <div class="image-process-summary__value">{{ processFlowData.currentApprover || "--" }}</div>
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

      <div slot="footer" class="image-process-dialog__footer">
        <el-button @click="processDialogVisible = false">关闭</el-button>
      </div>
    </el-dialog>

    <el-dialog :visible.sync="listDialogVisible" :close-on-click-modal="false" append-to-body
      custom-class="image-list-select-dialog" title="高清图像调用清单" top="4vh" width="1500px">
      <div class="image-list-select">
        <div class="image-list-select__block">
          <div class="image-list-select__title">藏品清单</div>
          <el-table ref="dialogListTable" v-loading="listLoading" :data="listPageRows" class="image-list-select__table" height="235"
            highlight-current-row row-key="id" @current-change="handleCurrentListChange">
            <el-table-column type="index" label="序号" width="60" align="center" />
            <el-table-column prop="name" label="清单名称" min-width="320" show-overflow-tooltip />
            <el-table-column prop="createdAt" label="创建时间" width="180" align="center" />
            <el-table-column prop="count" label="藏品数" width="120" align="center" />
          </el-table>

          <div class="image-list-select__pagination">
            <span class="image-list-select__total">共 {{ collectionLists.length }} 条</span>
            <el-pagination :current-page="listPage" :page-size="listPageSize" :page-sizes="[2, 5, 10, 20, 100]"
              layout="prev, pager, next, sizes" small :total="collectionLists.length"
              @current-change="handleListPageChange" @size-change="handleListSizeChange" />
          </div>
        </div>

        <div class="image-list-select__block image-list-select__block--detail">
          <div class="image-list-select__title">清单详情</div>
          <el-table v-loading="detailLoading" :data="currentListDetails" class="image-list-select__table" height="365">
            <el-table-column type="index" label="序号" width="56" align="center" />
            <el-table-column prop="name" label="藏品名称" min-width="220" show-overflow-tooltip />
            <el-table-column prop="category1" label="类别一级" width="110" align="center" />
            <el-table-column prop="category2" label="类别二级" width="130" align="center" />
            <el-table-column prop="category3" label="类别三级" width="100" align="center" />
            <el-table-column prop="creationYear" label="创作年代" width="110" align="center" />
            <el-table-column prop="material" label="质地" width="90" align="center" />
            <el-table-column prop="size" label="尺寸" min-width="300" show-overflow-tooltip />
            <el-table-column prop="actualCount" label="实际数量" width="96" align="center" />
            <el-table-column prop="registerNo" label="藏品登记号" width="120" align="center" />
            <el-table-column prop="author" label="作者" width="110" align="center" />
            <el-table-column prop="form" label="形态形制" width="100" align="center" />
            <el-table-column label="图片" width="118" align="center">
              <template slot-scope="scope">
                <el-image
                  v-if="getDetailImageUrl(scope.row)"
                  :src="getDetailImageUrl(scope.row)"
                  :preview-src-list="[getDetailImageUrl(scope.row)]"
                  fit="cover"
                  class="detail-thumb__image"
                >
                  <div slot="error" class="detail-thumb detail-thumb--empty">
                    <i class="el-icon-picture-outline" />
                  </div>
                </el-image>
                <div v-else class="detail-thumb detail-thumb--empty">
                  <i class="el-icon-picture-outline" />
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="storageStatus" label="库存状态" width="100" align="center" />
          </el-table>
        </div>
      </div>

      <div slot="footer" class="image-list-select__footer">
        <el-button @click="listDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmListSelection">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template><script>
import { getToken } from "@/utils/auth";
import {
  imageCallList,
  imageCallDetail,
  imageCallSave,
  imageCallUpdate,
  imageCallSubmit,
  imageCallProcessFlow,
  imageCallDelete,
  collectionFileList,
  collectionFilePreview,
  collectionFileDelete,
  inventoryList,
  inventoryDetail
} from "@/api/yewu/sumapi";
import UserPopupSelect from "@/components/UserPopupSelect";
import { fetchAllUserOptions, mergeCurrentUserOptions } from "../common/userOptions";

const approvalStatusOptions = ["草稿", "待审核", "审核中", "已通过", "已归档"];
const IMAGE_CALL_ATTACHMENT_BIZ_TYPE = "cpdygq";

const createEmptyProcessFlow = () => ({
  id: "",
  requestNo: "",
  approvalStatus: "",
  currentTaskName: "",
  currentApprover: "",
  processFinished: true,
  logList: []
});

function createDefaultForm() {
  return {
    id: null,
    requestNo: "",
    unitName: "浙江美术馆",
    department: "典藏部",
    applicant: "",
    reason: "",
    requestType: "馆内",
    manager: "",
    expectedAt: "",
    requestedAt: "",
    approvalStatus: "草稿",
    archiveStatus: "待归档",
    selectedInventoryId: null,
    selectedInventoryName: ""
  };
}

function normalizeRequestRow(row) {
  return {
    ...createDefaultForm(),
    ...row,
    id: row.id,
    requestNo: row.requestNo || "",
    requestType: row.requestType || "馆内",
    unitName: row.unitName || "",
    department: row.department || "",
    applicant: row.applicant || "",
    reason: row.reason || "",
    manager: row.manager || "",
    expectedAt: row.expectedAt || "",
    requestedAt: row.requestedAt || "",
    approvalStatus: row.approvalStatus || "草稿",
    archiveStatus: row.archiveStatus || "待归档",
    selectedInventoryId: row.selectedInventoryId || null,
    selectedInventoryName: row.selectedInventoryName || "",
    itemCount: row.itemCount === undefined || row.itemCount === null ? 0 : row.itemCount,
    itemList: Array.isArray(row.itemList) ? row.itemList : [],
    currentTaskName: row.currentTaskName || "",
    currentApprover: row.currentApprover || "",
    approvalRemark: row.approvalRemark || ""
  };
}

function normalizeInventoryRows(rows) {
  return (rows || []).map((item) => {
    let count = item.collectionCount;
    if ((count === undefined || count === null || count === "") && Array.isArray(item.itemList)) {
      count = item.itemList.length;
    }

    return {
      ...item,
      id: item.id,
      name: item.name || "",
      createdAt: item.createdAt || item.createTime || item.createDate || "",
      count: count === undefined || count === null || count === "" ? 0 : count
    };
  });
}

function normalizeDetailRows(source) {
  const rows = Array.isArray(source) ? source : ((source && source.itemList) || []);
  return rows.map((item) => {
    const detail = item.collectionDetail || item;
    return {
      id: detail.id || item.collectionDetailId || item.id,
      name: detail.name || "",
      category1: detail.category1 || detail.categoryLevel1 || "",
      category2: detail.category2 || detail.categoryLevel2 || "",
      category3: detail.category3 || detail.categoryLevel3 || "",
      creationYear: detail.creationYear || "",
      material: detail.material || "",
      size: detail.size || "",
      actualCount: detail.actualCount || 0,
      registerNo: detail.registerNo || "",
      author: detail.author || "",
      form: detail.form || "",
      storageStatus: detail.storageStatus || "",
      imageNeeded: detail.imageNeeded || "是",
      previewImage: detail.previewImage || item.previewImage || "",
      thumbTone: detail.thumbTone || "plain"
    };
  });
}

function mapDetailRow(row) {
  return {
    id: row.id || row.collectionDetailId || null,
    collectionDetailId: row.collectionDetailId || row.id || null,
    name: row.name,
    creationYear: row.creationYear,
    size: row.size,
    actualCount: row.actualCount,
    registerNo: row.registerNo,
    form: row.form,
    storageStatus: row.storageStatus,
    imageNeeded: row.imageNeeded || "是"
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

function normalizeImageUrl(source) {
  if (!source) {
    return "";
  }
  if (/^(data:|blob:|https?:\/\/)/i.test(source)) {
    return source;
  }
  const baseApi = process.env.VUE_APP_BASE_API || "";
  if (!baseApi) {
    return source;
  }
  if (source.indexOf(baseApi) === 0) {
    return source;
  }
  if (source.charAt(0) === "/") {
    return `${baseApi}${source}`;
  }
  return `${baseApi}/${source}`;
}

function normalizeAttachmentRows(rows) {
  return (rows || []).map((item) => ({
    ...item,
    mimeType: item.mimeType || item.typeName || item.type || "",
    fileName: item.fileName || item.name || "",
    fileSuffix: item.fileSuffix || item.ext || "",
    fileSize: formatFileSize(item.fileSize || item.size || ""),
    remark: item.remark || item.description || "",
    fileUrl: item.fileUrl || item.url || ""
  }));
}

export default {
  name: "ImageCallApply",
  components: {
    UserPopupSelect
  },
  data() {
    return {
      filters: {
        requestNo: "",
        requestType: "",
        approvalStatus: "",
        unitName: ""
      },
      loading: false,
      rows: [],
      total: 0,
      currentPage: 1,
      pageSize: 20,
      pageSizes: [20, 50, 100],
      approvalStatusOptions,
      dialogLoading: false,
      dialogSubmitLoading: false,
      dialogVisible: false,
      dialogMode: "create",
      dialogStep: 0,
      requestForm: createDefaultForm(),
      requestItems: [],
      selectedListId: "",
      listDialogVisible: false,
      listLoading: false,
      detailLoading: false,
      listPage: 1,
      listPageSize: 2,
      currentDialogListId: "",
      currentListDetails: [],
      collectionLists: [],
      attachmentLoading: false,
      requestFiles: [],
      processDialogVisible: false,
      processDialogLoading: false,
      processFlowData: createEmptyProcessFlow(),
      userOptions: [],
      uploadAction: process.env.VUE_APP_BASE_API + "/collection/file/upload",
      uploadHeaders: {
        Authorization: "Bearer " + getToken()
      },
      requestFormRules: {
        requestType: [
          { required: true, message: "请选择馆内或馆外", trigger: "change" }
        ],
        unitName: [
          { required: true, message: "请输入调用单位", trigger: "blur" }
        ],
        department: [
          { required: true, message: "请输入调用部门", trigger: "blur" }
        ],
        applicant: [
          { required: true, message: "请选择申请人", trigger: "change" }
        ],
        reason: [
          { required: true, message: "请输入调用事由", trigger: "blur" }
        ]
      }
    };
  },
  computed: {
    dialogSteps() {
      const requestType = (this.requestForm && this.requestForm.requestType) || "馆内";
      if (requestType === "馆外") {
        return ["填写申请表", "审批流程", "签订并上传调用协议", "通知图像数据管理员"];
      }
      return ["填写申请表", "审批流程", "通知图像数据管理员"];
    },
    selectedListName() {
      const matched = this.collectionLists.find((item) => String(item.id) === String(this.selectedListId));
      return matched ? matched.name : "";
    },
    listPageRows() {
      const start = (this.listPage - 1) * this.listPageSize;
      return this.collectionLists.slice(start, start + this.listPageSize);
    },
    applicantUserOptions() {
      return mergeCurrentUserOptions(this.userOptions, this.requestForm.applicant);
    },
    managerUserOptions() {
      return mergeCurrentUserOptions(this.userOptions, this.requestForm.manager);
    }
  },
  created() {
    this.fetchList();
    this.loadCollectionLists();
    this.loadUserOptions();
  },
  methods: {
    getDetailImageUrl(row) {
      if (!row) {
        return "";
      }
      return normalizeImageUrl(
        row.previewImage || row.imageUrl || row.fileUrl || row.url || row.pictureUrl
      );
    },
    async loadUserOptions() {
      try {
        this.userOptions = await fetchAllUserOptions();
      } catch (error) {
        this.userOptions = [];
      }
    },
    approvalTagType(status) {
      return {
        草稿: "info",
        待审核: "warning",
        审核中: "info",
        已通过: "success",
        已归档: "success"
      }[status] || "info";
    },
    requestTypeTagType(type) {
      return {
        馆内: "primary",
        馆外: "info"
      }[type] || "info";
    },
    logActionTagType(action) {
      return {
        submit: "primary",
        approve: "success",
        reject: "danger",
        pending: "warning",
        completed: "info"
      }[action] || "info";
    },
    async fetchList() {
      this.loading = true;
      try {
        const res = await imageCallList({
          pageNum: this.currentPage,
          pageSize: this.pageSize,
          ...this.filters
        });
        this.rows = ((res && res.rows) || []).map((item) => normalizeRequestRow(item));
        this.total = res && res.total !== undefined ? res.total : this.rows.length;
      } catch (error) {
        this.rows = [];
        this.total = 0;
      } finally {
        this.loading = false;
      }
    },
    async loadCollectionLists() {
      this.listLoading = true;
      try {
        const res = await inventoryList({ pageNum: 1, pageSize: 9999 });
        this.collectionLists = normalizeInventoryRows((res && res.rows) || []);
        if (!this.currentDialogListId && this.collectionLists.length) {
          this.currentDialogListId = this.collectionLists[0].id;
        }
      } catch (error) {
        this.collectionLists = [];
      } finally {
        this.listLoading = false;
      }
    },
    async loadInventoryDetailRows(listId) {
      if (!listId) {
        this.currentListDetails = [];
        return [];
      }
      this.detailLoading = true;
      try {
        const res = await inventoryDetail({ id: listId });
        const rows = normalizeDetailRows((res && res.data) || {});
        this.currentListDetails = rows.map((item) => ({ ...item }));
        return rows;
      } catch (error) {
        this.currentListDetails = [];
        return [];
      } finally {
        this.detailLoading = false;
      }
    },
    getAttachmentBizld() {
      return this.requestForm && this.requestForm.requestNo ? this.requestForm.requestNo : "";
    },
    buildAttachmentUploadData() {
      const bizld = this.getAttachmentBizld();
      return {
        bizType: IMAGE_CALL_ATTACHMENT_BIZ_TYPE,
        bizld,
        bizId: bizld
      };
    },
    beforeAttachmentUpload() {
      return true;
    },
    async loadAttachmentFiles(recordNo) {
      this.attachmentLoading = true;
      try {
        const bizld = recordNo || "";
        const res = await collectionFileList({
          bizType: IMAGE_CALL_ATTACHMENT_BIZ_TYPE,
          bizld,
          bizId: bizld
        });
        this.requestFiles = normalizeAttachmentRows((res && res.rows) || (res && res.data) || []);
      } catch (error) {
        this.requestFiles = [];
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
      await this.loadAttachmentFiles(this.getAttachmentBizld());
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
        await this.loadAttachmentFiles(this.getAttachmentBizld());
      } catch (error) {
        if (error !== "cancel") {
          this.$message.error("附件删除失败");
        }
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
    async openCreateDialog() {
      if (!this.collectionLists.length) {
        await this.loadCollectionLists();
      }

      this.dialogMode = "create";
      this.dialogStep = 0;
      this.requestForm = createDefaultForm();
      this.requestItems = [];
      this.selectedListId = "";
      this.requestFiles = [];
      this.currentDialogListId = this.collectionLists.length ? this.collectionLists[0].id : "";
      if (this.currentDialogListId) {
        await this.loadInventoryDetailRows(this.currentDialogListId);
      }
      await this.loadAttachmentFiles("");
      this.dialogVisible = true;
      this.$nextTick(() => {
        if (this.$refs.requestFormRef) {
          this.$refs.requestFormRef.clearValidate();
        }
      });
    },
    async openEditDialog(record) {
      if (!record) {
        return;
      }

      this.dialogLoading = true;
      try {
        if (!this.collectionLists.length) {
          await this.loadCollectionLists();
        }

        const res = await imageCallDetail(record.id ? { id: record.id } : { requestNo: record.requestNo });
        const data = normalizeRequestRow((res && res.data) || {});
        this.dialogMode = "edit";
        this.dialogStep = 0;
        this.requestForm = {
          ...createDefaultForm(),
          ...data
        };
        this.requestItems = (data.itemList || []).map((item) => mapDetailRow(item));
        this.selectedListId = data.selectedInventoryId || "";
        await this.loadAttachmentFiles(data.requestNo || "");
        this.currentDialogListId = this.selectedListId || (this.collectionLists.length ? this.collectionLists[0].id : "");
        if (this.currentDialogListId) {
          await this.loadInventoryDetailRows(this.currentDialogListId);
        }
        this.dialogVisible = true;
        this.$nextTick(() => {
          if (this.$refs.requestFormRef) {
            this.$refs.requestFormRef.clearValidate();
          }
        });
      } catch (error) {
        this.$message.error("申请详情加载失败");
      } finally {
        this.dialogLoading = false;
      }
    },
    handleView(record) {
      this.openEditDialog(record);
    },
    async openProcessDialog(record) {
      if (!record || !record.id) {
        this.$message.warning("申请记录不存在");
        return;
      }

      this.processDialogVisible = true;
      this.processDialogLoading = true;
      try {
        const res = await imageCallProcessFlow({
          id: record.id,
          requestNo: record.requestNo
        });
        const data = (res && res.data) || {};
        this.processFlowData = {
          ...createEmptyProcessFlow(),
          ...data,
          logList: Array.isArray(data.logList) ? data.logList : []
        };
      } catch (error) {
        this.processFlowData = createEmptyProcessFlow();
      } finally {
        this.processDialogLoading = false;
      }
    },
    handleProcessDialogClosed() {
      this.processDialogLoading = false;
      this.processFlowData = createEmptyProcessFlow();
    },
    closeMainDialog() {
      this.dialogVisible = false;
    },
    resetMainDialog() {
      this.dialogMode = "create";
      this.dialogStep = 0;
      this.dialogLoading = false;
      this.dialogSubmitLoading = false;
      this.requestForm = createDefaultForm();
      this.requestItems = [];
      this.selectedListId = "";
      this.currentListDetails = [];
      this.requestFiles = [];
      this.attachmentLoading = false;
    },
    submitRequestForm() {
      if (!this.$refs.requestFormRef) {
        return;
      }

      this.$refs.requestFormRef.validate(async (valid) => {
        if (!valid) {
          return;
        }

        if (!this.selectedListId) {
          this.$message.warning("请先选择高清图像调用清单");
          return;
        }

        this.dialogSubmitLoading = true;
        try {
          const payload = {
            id: this.requestForm.id,
            requestType: this.requestForm.requestType,
            unitName: this.requestForm.unitName,
            department: this.requestForm.department,
            applicant: this.requestForm.applicant,
            manager: this.requestForm.manager,
            requestedAt: this.requestForm.requestedAt,
            expectedAt: this.requestForm.expectedAt,
            reason: this.requestForm.reason,
            selectedInventoryId: this.selectedListId
          };
          const request = payload.id ? imageCallUpdate : imageCallSave;
          const res = await request(payload);
          const savedData = (res && res.data) || {};
          if (savedData && savedData.requestNo) {
            this.requestForm = {
              ...this.requestForm,
              ...savedData
            };
            await this.loadAttachmentFiles(savedData.requestNo);
          }
          this.currentPage = 1;
          await this.fetchList();
          this.closeMainDialog();
          this.$message.success((res && res.msg) || "草稿保存成功");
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

      const targetNo = record.requestNo || "当前记录";
      try {
        await this.$confirm(`确定提交 ${targetNo} 进入审批吗？`, "提示", {
          type: "warning"
        });
        const res = await imageCallSubmit({
          id: record.id,
          requestNo: record.requestNo
        });
        this.$message.success((res && res.msg) || "提交成功");
        await this.fetchList();
      } catch (error) { }
    },
    async removeRow(record) {
      if (!record || !record.id) {
        return;
      }
      try {
        await this.$confirm(`确定删除 ${record.requestNo} 吗？`, "提示", {
          type: "warning"
        });
      } catch (error) {
        return;
      }

      if (this.rows.length === 1 && this.currentPage > 1) {
        this.currentPage -= 1;
      }
      await imageCallDelete({ id: record.id });
      await this.fetchList();
      this.$message.success("申请记录已删除");
    },
    async openListDialog() {
      if (!this.collectionLists.length) {
        await this.loadCollectionLists();
      }

      this.listDialogVisible = true;
      if (!this.currentDialogListId) {
        this.currentDialogListId = this.selectedListId || (this.collectionLists.length ? this.collectionLists[0].id : "");
      }
      this.$nextTick(() => {
        const currentRow = this.collectionLists.find((item) => String(item.id) === String(this.currentDialogListId))
          || this.listPageRows[0];
        if (currentRow && this.$refs.dialogListTable) {
          this.$refs.dialogListTable.setCurrentRow(currentRow);
        }
      });
    },
    handleCurrentListChange(row) {
      if (!row) {
        return;
      }
      this.currentDialogListId = row.id;
      this.loadInventoryDetailRows(row.id);
    },
    handleListPageChange(page) {
      this.listPage = page;
      this.$nextTick(() => {
        const first = this.listPageRows[0];
        if (first && this.$refs.dialogListTable) {
          this.$refs.dialogListTable.setCurrentRow(first);
        }
      });
    },
    handleListSizeChange(size) {
      this.listPageSize = size;
      this.listPage = 1;
      this.$nextTick(() => {
        const first = this.listPageRows[0];
        if (first && this.$refs.dialogListTable) {
          this.$refs.dialogListTable.setCurrentRow(first);
        }
      });
    },
    confirmListSelection() {
      if (!this.currentDialogListId) {
        this.$message.warning("请选择一条清单后再确认");
        return;
      }

      const matched = this.collectionLists.find((item) => String(item.id) === String(this.currentDialogListId));
      this.selectedListId = this.currentDialogListId;
      this.requestForm.selectedInventoryId = this.currentDialogListId;
      this.requestForm.selectedInventoryName = matched ? matched.name : "";
      this.requestItems = this.currentListDetails.map((item) => mapDetailRow(item));
      this.listDialogVisible = false;
      this.$message.success("已添加清单明细");
    }
  }
};
</script>

<style scoped>
.image-apply-page {
  padding: 15px;
  background: #eef4fb;
  box-sizing: border-box;
}

.image-apply-filter-card,
.image-apply-table-card,
.image-request-items,
.image-list-select__block {
  border: 1px solid #d9e1ec;
  border-radius: 10px;
  background: #ffffff;
}

.image-apply-filter-card,
.image-apply-table-card {
  margin-bottom: 16px;
}

.image-apply-filter-card /deep/ .el-card__body,
.image-apply-table-card /deep/ .el-card__body {
  padding: 18px 20px;
}

.image-apply-filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 0;
}

.image-apply-filter-form /deep/ .el-form-item {
  margin-bottom: 0;
  margin-right: 14px;
}

.image-apply-filter-form /deep/ .el-form-item__label {
  padding-right: 10px;
  color: #17365d;
  font-weight: 600;
}

.image-apply-filter-form /deep/ .el-input,
.image-apply-filter-form /deep/ .el-select {
  width: 210px;
}

.image-apply-filter-form__submit {
  margin-right: 0;
}

.image-apply-table-card__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.image-apply-table-card__summary {
  flex: 1;
  min-width: 260px;
  color: #667085;
  line-height: 1.6;
}

.image-apply-table-wrap {
  overflow-x: auto;
}

.image-apply-table /deep/ th {
  background: #f7faff;
  color: #17365d;
}

.image-apply-table /deep/ td,
.image-apply-table /deep/ th {
  padding: 10px 0;
}

.image-apply-table {
  /* min-width: 1600px; */
}

.image-apply-table-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
}

.image-apply-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.image-apply-pagination /deep/ .el-pagination {
  padding: 0;
}

.image-apply-page /deep/ .image-apply-dialog {
  border-radius: 4px;
  overflow: hidden;
}

.image-apply-page /deep/ .image-apply-dialog .el-dialog__header {
  padding: 12px 18px;
  border-bottom: 1px solid #dbe4ee;
}

.image-apply-page /deep/ .image-apply-dialog .el-dialog__title {
  color: #2c3f57;
  font-size: 18px;
  font-weight: 600;
}

.image-apply-page /deep/ .image-apply-dialog .el-dialog__body {
  padding: 0 10px 0;
}

.image-apply-page /deep/ .image-apply-dialog .el-dialog__footer {
  padding: 10px 16px 14px;
  border-top: 1px solid #dbe4ee;
  background: #ffffff;
}

.image-apply-dialog__panel {
  min-height: 610px;
  padding: 14px 10px 16px;
}

.image-request-form {
  margin-bottom: 14px;
}

.image-request-form__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0 18px;
}

.image-request-form__grid /deep/ .el-form-item {
  margin-bottom: 12px;
}

.image-request-form /deep/ .el-form-item__label {
  color: #2c3f57;
  font-weight: 600;
}

.image-request-form /deep/ .el-input,
.image-request-form /deep/ .el-select,
.image-request-form /deep/ .el-date-editor {
  width: 100%;
}

.image-request-form /deep/ .el-input__inner,
.image-request-form /deep/ .el-textarea__inner {
  border-radius: 6px;
  border-color: #d7e3f3;
  background: #fbfdff;
}

.image-request-items {
  padding: 0;
}

.image-request-items__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 10px 12px;
  border-bottom: 1px solid #dbe4ee;
  background: #f8fbff;
}

.image-request-items__title {
  color: #2c3f57;
  font-size: 15px;
  font-weight: 600;
}

.image-request-items__source {
  margin-left: auto;
  color: #6e86a6;
  font-size: 13px;
}

.image-request-items__table /deep/ th {
  background: #f7faff;
  color: #17365d;
  font-weight: 700;
}

.image-request-items__table /deep/ td,
.image-request-items__table /deep/ th {
  padding: 12px 0;
}

.image-request-items__table /deep/ .el-table__empty-block {
  max-height: 280px;
}

.image-column-check {
  margin-left: 4px;
}

.image-request-attachments {
  margin-top: 16px;
}

.image-request-attachments__upload {
  margin-left: auto;
}

.image-apply-dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.image-apply-page /deep/ .image-process-dialog .el-dialog__body {
  padding-top: 12px;
}

.image-process-wrap {
  min-height: 180px;
}

.image-process-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.image-process-summary__item {
  padding: 14px 16px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #f8fbff;
}

.image-process-summary__label {
  color: #6b7280;
  font-size: 13px;
}

.image-process-summary__value {
  margin-top: 10px;
  color: #17365d;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.5;
  word-break: break-all;
}

.image-process-dialog__footer {
  display: flex;
  justify-content: flex-end;
}

.image-apply-page /deep/ .image-list-select-dialog {
  border-radius: 6px;
  overflow: hidden;
}

.image-apply-page /deep/ .image-list-select-dialog .el-dialog__body {
  padding: 16px 18px 10px;
}

.image-list-select__block {
  padding: 12px;
  margin-bottom: 16px;
}

.image-list-select__block--detail {
  margin-bottom: 0;
}

.image-list-select__title {
  margin-bottom: 10px;
  color: #2c3f57;
  font-size: 15px;
  font-weight: 600;
}

.image-list-select__table /deep/ th {
  background: #f7faff;
  color: #2c3f57;
  font-weight: 700;
}

.image-list-select__table /deep/ td,
.image-list-select__table /deep/ th {
  padding: 10px 0;
}

.image-list-select__pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
}

.image-list-select__total {
  color: #5f6b7a;
  font-size: 13px;
}

.image-list-select__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.detail-thumb {
  width: 70px;
  height: 50px;
  margin: 0 auto;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  border: 1px solid #dcdfe6;
  color: #b7c0cd;
}

.detail-thumb--empty {
  background: #f5f7fa;
}

.detail-thumb__image {
  width: 70px;
  height: 50px;
  margin: 0 auto;
  border-radius: 4px;
  display: block;
}

.detail-thumb__image ::v-deep .el-image__inner {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

@media (max-width: 1400px) {
  .image-process-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .image-request-form__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 1200px) {
  .image-apply-table-card__toolbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .image-apply-filter-form {
    display: block;
  }
}

@media (max-width: 768px) {
  .image-apply-page {
    padding: 12px;
  }

  .image-process-summary {
    grid-template-columns: minmax(0, 1fr);
  }

  .image-apply-filter-card /deep/ .el-card__body,
  .image-apply-table-card /deep/ .el-card__body {
    padding: 14px;
  }

  .image-apply-filter-form {
    display: block;
    width: 100%;
  }

  .image-apply-filter-form /deep/ .el-form-item {
    display: block;
    width: 100%;
    margin: 0 0 12px;
  }

  .image-apply-filter-form /deep/ .el-form-item__content,
  .image-apply-filter-form /deep/ .el-input,
  .image-apply-filter-form /deep/ .el-select {
    width: 100%;
  }

  .image-apply-table-actions {
    flex-direction: column;
  }

  .image-apply-table-card__summary {
    min-width: 100%;
  }

  .image-request-form__grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }

  .image-list-select__pagination {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}
</style>
