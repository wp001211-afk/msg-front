<template>
    <div class="restoration-apply-page">
        <el-card class="restoration-filter-card" shadow="never">
            <el-form :inline="true" :model="filters" class="restoration-filter-form" @submit.native.prevent>
                <el-form-item label="单号">
                    <el-input
                        v-model.trim="filters.number"
                        clearable
                        placeholder="单号 / 关键字"
                        @keyup.enter.native="handleSearch"
                    />
                </el-form-item>

                <el-form-item label="出入库">
                    <el-select v-model="filters.direction" clearable placeholder="出入库">
                        <el-option v-for="item in directionOptions" :key="item" :label="item" :value="item" />
                    </el-select>
                </el-form-item>

                <el-form-item label="状态">
                    <el-select v-model="filters.status" clearable placeholder="状态">
                        <el-option v-for="item in statusOptions" :key="item" :label="item" :value="item" />
                    </el-select>
                </el-form-item>

                <el-form-item label="项目申请人">
                    <el-select v-model="filters.applicant" clearable filterable placeholder="请选择项目申请人">
                        <el-option
                            v-for="item in applicantFilterOptions"
                            :key="'filter-' + item.value"
                            :label="item.label"
                            :value="item.value"
                        />
                    </el-select>
                </el-form-item>

                <el-form-item class="restoration-filter-form__submit">
                    <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <el-card class="restoration-table-card" shadow="never">
            <div class="restoration-table-card__toolbar">
                <div class="restoration-table-card__summary">
                    当前总共 {{ filteredRows.length }} 条记录，可直接新增、查看并维护藏品修复申请信息。
                </div>
                <div class="restoration-table-card__actions">
                    <el-button plain @click="handleInboundApply">入库申请</el-button>
                    <el-button type="primary" icon="el-icon-plus" @click="openCreateDialog">出库申请</el-button>
                </div>
            </div>

            <div class="restoration-table-wrap">
                <el-table
                    ref="listTable"
                    :data="pagedRows"
                    class="restoration-table"
                    style="height: calc(100vh - 352px)"
                    empty-text="暂无藏品修复申请"
                    highlight-current-row
                    @current-change="handleCurrentRowChange"
                    @row-click="handleRowClick"
                >
                    <el-table-column label="序号" align="center" fixed="left" type="index" />
                    <el-table-column prop="number" label="单号" min-width="160" show-overflow-tooltip />
                    <el-table-column prop="projectName" label="项目名称" min-width="180" show-overflow-tooltip />

                    <el-table-column label="出入库" width="100" align="center">
                        <template slot-scope="scope">
                            <el-tag :type="directionTagType(scope.row.direction)" effect="plain">
                                {{ scope.row.direction || "--" }}
                            </el-tag>
                        </template>
                    </el-table-column>

                    <el-table-column prop="applicant" label="项目申请人" width="120" show-overflow-tooltip />
                    <el-table-column prop="name" label="藏品名称" min-width="220" show-overflow-tooltip />
                    <el-table-column prop="code" label="藏品编号" width="120" align="center" />
                    <el-table-column prop="currentNode" label="当前节点" min-width="180" show-overflow-tooltip />
                    <el-table-column prop="manager" label="库房管理员" width="120" show-overflow-tooltip />

                    <el-table-column label="状态" width="110" align="center">
                        <template slot-scope="scope">
                            <el-tag :type="statusTagType(scope.row.status)" effect="plain">
                                {{ scope.row.status || "--" }}
                            </el-tag>
                        </template>
                    </el-table-column>

                    <el-table-column label="操作" min-width="360" align="center" fixed="right">
                        <template slot-scope="scope">
                            <div class="restoration-table-actions">
                                <el-button size="mini" type="primary" @click="openViewDialog(scope.row)">查看</el-button>
                                <el-button
                                    v-if="canEditRow(scope.row)"
                                    size="mini"
                                    type="success"
                                    plain
                                    @click="openEditDialog(scope.row)"
                                >
                                    编辑
                                </el-button>
                                <el-button
                                    v-if="canSubmitRow(scope.row)"
                                    size="mini"
                                    type="warning"
                                    plain
                                    @click="handleSubmit(scope.row)"
                                >
                                    提交
                                </el-button>
                                <el-button size="mini" type="info" plain @click="openProcessDialog(scope.row)">
                                    审核流程
                                </el-button>
                                <el-button size="mini" type="danger" plain @click="removeRow(scope.row)">删除</el-button>
                            </div>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <div class="restoration-pagination">
                <el-pagination
                    :current-page="pagination.page"
                    :page-size="pagination.pageSize"
                    :page-sizes="[20, 50, 100]"
                    :total="filteredRows.length"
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
            width="1100px"
            top="5vh"
            :close-on-click-modal="false"
            class="apply-dialog"
            @closed="resetDialogState"
        >
            <div class="dialog-content">
                <el-steps :active="dialogStepActive" class="dialog-steps" align-center finish-status="success">
                    <el-step title="组建修复档案" />
                    <el-step title="审批流程" />
                    <el-step title="通知库房管理员" />
                </el-steps>

                <el-form :model="dialogForm" label-width="100px" size="small" class="detail-form">
                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="项目名称">
                                <el-input
                                    v-model.trim="dialogForm.projectName"
                                    :disabled="isDialogReadonly"
                                    placeholder="请输入项目名称"
                                />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="单据单号">
                                <el-input v-model="dialogForm.recordNo" disabled placeholder="系统自动生成" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="项目申请人">
                                <user-popup-select
                                    v-model="dialogForm.applicant"
                                    :disabled="isDialogReadonly"
                                    title="选择项目申请人"
                                    placeholder="请选择项目申请人"
                                />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="出入库">
                                <el-select v-model="dialogForm.direction" style="width: 100%" disabled>
                                    <el-option v-for="item in directionOptions" :key="item" :label="item" :value="item" />
                                </el-select>
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="藏品名称">
                                <el-input :value="dialogForm.collectionName" disabled placeholder="根据藏品编号自动带出" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="藏品编号">
                                <el-input
                                    :value="dialogForm.collectionCode"
                                    placeholder="请选择藏品编号"
                                    readonly
                                    suffix-icon="el-icon-search"
                                    class="clickable-input"
                                    @click.native="handleCollectionInputClick"
                                />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="类别一级">
                                <el-input :value="dialogForm.category1" disabled placeholder="根据藏品编号自动带出" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="类别二级">
                                <el-input :value="dialogForm.category2" disabled placeholder="根据藏品编号自动带出" />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="类别三级">
                                <el-input :value="dialogForm.category3" disabled placeholder="根据藏品编号自动带出" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="质地">
                                <el-input :value="dialogForm.material" disabled placeholder="根据藏品编号自动带出" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="尺寸">
                                <el-input :value="dialogForm.size" disabled placeholder="根据藏品编号自动带出" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="形态形制">
                                <el-input :value="dialogForm.form" disabled placeholder="根据藏品编号自动带出" />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="24">
                        <el-col :span="24">
                            <el-form-item label="修复原因">
                                <el-input
                                    v-model.trim="dialogForm.reason"
                                    :disabled="isDialogReadonly"
                                    placeholder="请输入修复原因"
                                />
                            </el-form-item>
                        </el-col>
                        <el-col :span="24">
                            <el-form-item label="修复方案">
                                <el-input
                                    v-model.trim="dialogForm.plan"
                                    :disabled="isDialogReadonly"
                                    placeholder="请输入修复方案"
                                />
                            </el-form-item>
                        </el-col>
                        <el-col :span="24">
                            <el-form-item label="备注">
                                <el-input
                                    v-model.trim="dialogForm.remarks"
                                    :disabled="isDialogReadonly"
                                    placeholder="请输入备注"
                                />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row v-if="dialogForm.id" :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="审批状态">
                                <el-input :value="dialogForm.approvalStatus || '--'" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="10">
                            <el-form-item label="当前节点">
                                <el-input :value="dialogForm.currentNode || '--'" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="8">
                            <el-form-item label="当前审批人">
                                <el-input :value="dialogForm.currentApprover || '--'" disabled />
                            </el-form-item>
                        </el-col>
                    </el-row>
                </el-form>

                <div class="sub-table-section">
                    <div class="sub-table-toolbar">
                        <el-upload
                            :action="imageUploadAction"
                            :headers="uploadHeaders"
                            :data="buildImageUploadData()"
                            :show-file-list="false"
                            :before-upload="beforeImageUpload"
                            :on-success="handleImageUploadSuccess"
                            :on-error="handleUploadError"
                            :disabled="isDialogReadonly"
                        >
                            <el-button
                                size="mini"
                                plain
                                icon="el-icon-plus"
                                :disabled="isDialogReadonly"
                                class="sub-table-toolbar__primary"
                            >
                                上传藏品现状全图/局部图
                            </el-button>
                        </el-upload>
                    </div>
                    <el-table :data="imagesData" border size="small" empty-text="暂无数据">
                        <el-table-column type="index" label="序" width="50" align="center" />
                        <el-table-column prop="fileName" label="文件名称" min-width="250" show-overflow-tooltip />
                        <el-table-column prop="fileSuffix" label="后缀名" width="100" align="center" />
                        <el-table-column prop="fileSize" label="大小" width="100" align="center" />
                        <el-table-column prop="remark" label="备注" min-width="120" show-overflow-tooltip />
                        <el-table-column label="操作" width="120" align="center">
                            <template slot-scope="{ row }">
                                <el-button type="text" size="mini" @click="handleFilePreview(row)">查看</el-button>
                                <el-button
                                    type="text"
                                    size="mini"
                                    class="danger-action"
                                    :disabled="isDialogReadonly"
                                    @click="handleFileDelete(row)"
                                >
                                    删除
                                </el-button>
                            </template>
                        </el-table-column>
                    </el-table>
                </div>

                <div class="sub-table-section">
                    <div class="sub-table-toolbar">
                        <el-upload
                            :action="attachmentUploadAction"
                            :headers="uploadHeaders"
                            :data="buildAttachmentUploadData()"
                            :show-file-list="false"
                            :before-upload="beforeAttachmentUpload"
                            :on-success="handleAttachmentUploadSuccess"
                            :on-error="handleUploadError"
                            :disabled="isDialogReadonly"
                        >
                            <el-button size="mini" type="primary" plain icon="el-icon-upload2" :disabled="isDialogReadonly">
                                上传附件
                            </el-button>
                        </el-upload>
                    </div>
                    <el-table :data="attachmentsData" border size="small" empty-text="暂无数据">
                        <el-table-column type="index" label="序" width="50" align="center" />
                        <el-table-column prop="fileName" label="文件名称" min-width="250" show-overflow-tooltip />
                        <el-table-column prop="fileSuffix" label="后缀名" width="100" align="center" />
                        <el-table-column prop="fileSize" label="大小" width="100" align="center" />
                        <el-table-column prop="remark" label="备注" min-width="120" show-overflow-tooltip />
                        <el-table-column label="操作" width="120" align="center">
                            <template slot-scope="{ row }">
                                <el-button type="text" size="mini" @click="handleFilePreview(row)">查看</el-button>
                                <el-button
                                    type="text"
                                    size="mini"
                                    class="danger-action"
                                    :disabled="isDialogReadonly"
                                    @click="handleFileDelete(row)"
                                >
                                    删除
                                </el-button>
                            </template>
                        </el-table-column>
                    </el-table>
                </div>
            </div>

            <div slot="footer" class="dialog-footer">
                <el-button size="small" @click="dialogVisible = false">{{ isDialogReadonly ? "关闭" : "取消" }}</el-button>
                <el-button v-if="!isDialogReadonly" size="small" @click="handleSave()">保存</el-button>
                <el-button
                    v-if="!isDialogReadonly"
                    type="primary"
                    size="small"
                    @click="handleDialogSubmit"
                >
                    提交审批
                </el-button>
            </div>
        </el-dialog>

        <el-dialog
            title="藏品"
            :visible.sync="collectionDialogVisible"
            width="1200px"
            top="4vh"
            append-to-body
            :close-on-click-modal="false"
            class="collection-dialog"
        >
            <div class="collection-dialog-content">
                <div class="search-bar">
                    <el-input
                        v-model.trim="collectionSearchQuery"
                        placeholder="藏品登记号 / 名称"
                        size="small"
                        style="width: 240px"
                    >
                        <el-button slot="append" icon="el-icon-search"></el-button>
                    </el-input>
                </div>
                <el-table
                    :data="filteredCollections"
                    border
                    size="small"
                    height="500px"
                    highlight-current-row
                    v-loading="collectionLoading"
                    @current-change="handleCollectionCurrentChange"
                    class="collection-table"
                >
                    <el-table-column type="index" label="序" width="50" align="center" />
                    <el-table-column prop="name" label="藏品名称" min-width="150" />
                    <el-table-column prop="category1" label="类别一级" width="90" />
                    <el-table-column prop="category2" label="类别二级" width="130" show-overflow-tooltip />
                    <el-table-column prop="category3" label="类别三级" width="90" />
                    <el-table-column prop="material" label="质地" width="70" />
                    <el-table-column prop="size" label="尺寸" min-width="180" show-overflow-tooltip />
                    <el-table-column prop="quantity" label="实际数量" width="80" align="center" />
                    <el-table-column prop="code" label="藏品登记号" width="120" />
                    <el-table-column prop="author" label="作者" width="90" />
                    <el-table-column prop="form" label="形态形制" width="90" />
                    <el-table-column label="图片" width="80" align="center">
                        <template slot="header">
                            图片 <el-checkbox checked disabled />
                        </template>
                        <template slot-scope="{ row }">
                            <img v-if="row.previewImage" :src="row.previewImage" class="collection-thumb-image" />
                            <div v-else class="thumb-box thumb-box--ink"></div>
                        </template>
                    </el-table-column>
                </el-table>
                <div class="pagination-bar">
                    <el-pagination
                        layout="sizes, total, prev, pager, next, jumper"
                        :current-page="1"
                        :page-size="20"
                        :page-sizes="[20, 50, 100]"
                        :total="filteredCollections.length"
                        background
                    />
                </div>
            </div>
            <div slot="footer" class="dialog-footer">
                <el-button size="small" @click="collectionDialogVisible = false">取消</el-button>
                <el-button type="primary" size="small" @click="confirmCollectionSelection">确定</el-button>
            </div>
        </el-dialog>

        <el-dialog
            title="审核流程"
            :visible.sync="processDialogVisible"
            width="1200px"
            top="8vh"
            append-to-body
            :close-on-click-modal="false"
            class="restoration-process-dialog"
            @closed="handleProcessDialogClosed"
        >
            <div v-loading="processDialogLoading" class="restoration-process-wrap">
                <div class="restoration-process-summary">
                    <div class="restoration-process-summary__item">
                        <div class="restoration-process-summary__label">单号</div>
                        <div class="restoration-process-summary__value">{{ processFlowData.recordNo || "--" }}</div>
                    </div>
                    <div class="restoration-process-summary__item">
                        <div class="restoration-process-summary__label">审批状态</div>
                        <div class="restoration-process-summary__value">{{ processFlowData.approvalStatus || "--" }}</div>
                    </div>
                    <div class="restoration-process-summary__item">
                        <div class="restoration-process-summary__label">当前节点</div>
                        <div class="restoration-process-summary__value">{{ processFlowData.currentTaskName || "--" }}</div>
                    </div>
                    <div class="restoration-process-summary__item">
                        <div class="restoration-process-summary__label">当前审批人</div>
                        <div class="restoration-process-summary__value">{{ processFlowData.currentApprover || "--" }}</div>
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

            <div slot="footer" class="dialog-footer">
                <el-button @click="processDialogVisible = false">关闭</el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script>
import { getToken } from "@/utils/auth";
import {
    collectionFileDelete,
    collectionFileList,
    collectionFilePreview,
    collectionList,
    restorationApplyDelete,
    restorationApplyDetail,
    restorationApplyList,
    restorationApplyProcessFlow,
    restorationApplySave,
    restorationApplySubmit,
    restorationApplyUpdate
} from "@/api/yewu/sumapi";
import UserPopupSelect from "@/components/UserPopupSelect";
import {
    buildRestorationPayload,
    createDialogForm,
    mapRestorationToDialogForm,
    normalizeCollectionRows,
    normalizeFileRows,
    normalizeRestorationRows
} from "./restorationApply";
import { fetchAllUserOptions, mergeCurrentUserOptions } from "../../common/userOptions";

const statusOptions = ["新增", "待审批", "审批中", "已完成", "已归档"];
const directionOptions = ["出库", "入库"];
const RESTORATION_ATTACHMENT_UPLOAD_BIZ_TYPE = "cpxffj";
const RESTORATION_IMAGE_ATTACHMENT_BIZ_TYPE = "cpxfjb";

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

export default {
    name: "StorageRestorationApply",
    components: {
        UserPopupSelect
    },
    data() {
        return {
            imageUploadAction: process.env.VUE_APP_BASE_API + "/collection/file/upload",
            attachmentUploadAction: process.env.VUE_APP_BASE_API + "/collection/file/upload",
            uploadHeaders: {
                Authorization: "Bearer " + getToken()
            },
            filters: {
                direction: "",
                status: "",
                number: "",
                applicant: ""
            },
            directionOptions,
            statusOptions,
            pagination: {
                page: 1,
                pageSize: 20
            },
            rows: [],
            userOptions: [],
            currentRow: null,
            dialogVisible: false,
            dialogMode: "create",
            dialogForm: createDialogForm("出库"),
            imagesData: [],
            attachmentsData: [],
            collectionDialogVisible: false,
            collectionLoading: false,
            collectionSearchQuery: "",
            collectionRows: [],
            tempSelectedCollection: null,
            processDialogVisible: false,
            processDialogLoading: false,
            processFlowData: createEmptyProcessFlow()
        };
    },
    created() {
        this.loadUserOptions();
        this.fetchList();
    },
    computed: {
        filteredRows() {
            return this.rows.filter((row) => {
                const keyword = this.filters.number;
                const matchDirection = !this.filters.direction || row.direction === this.filters.direction;
                const matchStatus = !this.filters.status || row.status === this.filters.status;
                const matchApplicant =
                    !this.filters.applicant || String(row.applicant || "").includes(this.filters.applicant);
                const matchKeyword =
                    !keyword ||
                    [row.number, row.projectName, row.name, row.code].some((item) =>
                        String(item || "").includes(keyword)
                    );
                return matchDirection && matchStatus && matchApplicant && matchKeyword;
            });
        },
        pagedRows() {
            const start = (this.pagination.page - 1) * this.pagination.pageSize;
            return this.filteredRows.slice(start, start + this.pagination.pageSize);
        },
        dialogTitle() {
            if (this.dialogMode === "view") {
                return "查看修复申请";
            }
            if (this.dialogMode === "edit") {
                return this.dialogForm.direction === "入库" ? "编辑入库申请" : "编辑出库申请";
            }
            return this.dialogForm.direction === "入库" ? "入库申请" : "出库申请";
        },
        dialogStepActive() {
            if (this.dialogForm.status === "已完成" || this.dialogForm.approvalStatus === "已完成") {
                return 2;
            }
            return this.dialogForm.id ? 1 : 0;
        },
        isDialogReadonly() {
            return this.dialogMode === "view";
        },
        filteredCollections() {
            const keyword = this.collectionSearchQuery;
            if (!keyword) {
                return this.collectionRows;
            }
            return this.collectionRows.filter((item) =>
                [item.name, item.code, item.author].some((field) => String(field || "").includes(keyword))
            );
        },
        applicantFilterOptions() {
            return mergeCurrentUserOptions(this.userOptions, this.filters.applicant);
        },
        applicantDialogOptions() {
            return mergeCurrentUserOptions(this.userOptions, this.dialogForm.applicant);
        }
    },
    methods: {
        async loadUserOptions() {
            try {
                this.userOptions = await fetchAllUserOptions();
            } catch (error) {
                this.userOptions = [];
            }
        },
        canEditRow(row) {
            return row && row.status === "新增";
        },
        canSubmitRow(row) {
            return row && row.id && row.status === "新增";
        },
        directionTagType(direction) {
            return direction === "入库" ? "success" : "primary";
        },
        statusTagType(status) {
            return {
                新增: "info",
                待审批: "warning",
                审批中: "info",
                已完成: "success",
                已归档: "success"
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
            try {
                const res = await restorationApplyList({
                    pageNum: 1,
                    pageSize: 9999,
                    recordNo: this.filters.number || undefined,
                    direction: this.filters.direction || undefined,
                    approvalStatus: this.filters.status || undefined,
                    applicant: this.filters.applicant || undefined
                });
                this.rows = normalizeRestorationRows((res && res.rows) || []);
            } catch (error) {
                this.rows = [];
                this.$message.error("修复申请列表加载失败");
            }
        },
        async handleSearch() {
            this.pagination.page = 1;
            await this.fetchList();
        },
        handleSizeChange(val) {
            this.pagination.pageSize = val;
            this.pagination.page = 1;
        },
        handlePageChange(val) {
            this.pagination.page = val;
        },
        handleCurrentRowChange(row) {
            this.currentRow = row || null;
        },
        handleRowClick(row) {
            this.currentRow = row || null;
            if (this.$refs.listTable) {
                this.$refs.listTable.setCurrentRow(row);
            }
        },
        openCreateDialog() {
            this.dialogMode = "create";
            this.dialogForm = createDialogForm("出库");
            this.imagesData = [];
            this.attachmentsData = [];
            this.dialogVisible = true;
        },
        async handleInboundApply() {
            if (!this.currentRow) {
                this.$message.warning("请先点击一条已完成的出库记录后再生成入库申请");
                return;
            }
            if (this.currentRow.status !== "已完成" || this.currentRow.direction !== "出库") {
                this.$message.warning("仅支持从已完成的出库记录生成入库申请");
                return;
            }
            if (this.currentRow.inboundLinked) {
                this.$message.warning("当前记录已生成过入库申请");
                return;
            }

            let sourceRecord = this.currentRow;
            if (this.currentRow.id) {
                try {
                    const res = await restorationApplyDetail({ id: this.currentRow.id });
                    sourceRecord = normalizeRestorationRows([(res && res.data) || {}])[0] || this.currentRow;
                } catch (error) {}
            }

            this.dialogMode = "create";
            this.dialogForm = {
                ...createDialogForm("入库"),
                projectName: sourceRecord.projectName,
                applicant: sourceRecord.applicant,
                direction: "入库",
                collectionDetailId: sourceRecord.collectionDetailId,
                collectionName: sourceRecord.name,
                collectionCode: sourceRecord.code,
                category1: sourceRecord.category1,
                category2: sourceRecord.category2,
                category3: sourceRecord.category3,
                material: sourceRecord.material,
                size: sourceRecord.size,
                form: sourceRecord.form,
                author: sourceRecord.author,
                previewImage: sourceRecord.previewImage,
                reason: sourceRecord.reason || "",
                plan: sourceRecord.plan || "",
                remarks: "由已完成的出库申请自动发起入库流程",
                sourceApplyId: sourceRecord.id || this.currentRow.id || null,
                sourceApplyNo: sourceRecord.number || this.currentRow.number || "",
                approvalStatus: "新增"
            };
            this.imagesData = [];
            this.attachmentsData = [];
            this.dialogVisible = true;
        },
        async openViewDialog(row) {
            this.dialogMode = "view";
            this.dialogForm = mapRestorationToDialogForm(row || {});
            this.imagesData = [];
            this.attachmentsData = [];
            this.dialogVisible = true;
            if (row && row.id) {
                await this.loadDetail(row.id);
            }
        },
        async openEditDialog(row) {
            this.dialogMode = "edit";
            this.dialogForm = mapRestorationToDialogForm(row || {});
            this.imagesData = [];
            this.attachmentsData = [];
            this.dialogVisible = true;
            if (row && row.id) {
                await this.loadDetail(row.id);
            }
        },
        async loadDetail(id) {
            try {
                const res = await restorationApplyDetail({ id });
                const data = normalizeRestorationRows([(res && res.data) || {}])[0] || {};
                this.dialogForm = mapRestorationToDialogForm(data);
                await Promise.all([this.loadImageFiles(), this.loadAttachmentFiles()]);
            } catch (error) {
                this.$message.error("修复申请详情加载失败");
            }
        },
        getAttachmentBizId() {
            return this.dialogForm && this.dialogForm.id ? String(this.dialogForm.id) : "";
        },
        async loadImageFiles() {
            const bizId = this.getAttachmentBizId();
            if (!bizId) {
                this.imagesData = [];
                return;
            }
            try {
                const res = await collectionFileList({
                    bizType: RESTORATION_IMAGE_ATTACHMENT_BIZ_TYPE,
                    bizId
                });
                this.imagesData = normalizeFileRows((res && res.data) || []);
            } catch (error) {
                this.imagesData = [];
            }
        },
        async loadAttachmentFiles() {
            const bizId = this.getAttachmentBizId();
            if (!bizId) {
                this.attachmentsData = [];
                return;
            }
            try {
                const res = await collectionFileList({
                    bizType: RESTORATION_ATTACHMENT_UPLOAD_BIZ_TYPE,
                    bizId
                });
                this.attachmentsData = normalizeFileRows((res && res.data) || []);
            } catch (error) {
                this.attachmentsData = [];
            }
        },
        buildImageUploadData() {
            return {
                bizType: RESTORATION_IMAGE_ATTACHMENT_BIZ_TYPE,
                bizId: this.getAttachmentBizId() || undefined
            };
        },
        buildAttachmentUploadData() {
            return {
                bizType: RESTORATION_ATTACHMENT_UPLOAD_BIZ_TYPE,
                bizId: this.getAttachmentBizId() || undefined
            };
        },
        beforeUpload(message) {
            if (this.isDialogReadonly) {
                return false;
            }
            if (!this.dialogForm.id) {
                this.$message.warning(message);
                return false;
            }
            return true;
        },
        beforeImageUpload() {
            return this.beforeUpload("请先保存修复申请后再上传图片");
        },
        beforeAttachmentUpload() {
            return this.beforeUpload("请先保存修复申请后再上传附件");
        },
        async handleImageUploadSuccess(res) {
            if (!res || res.code !== 200) {
                this.$message.error((res && res.msg) || "图片上传失败");
                return;
            }
            this.$message.success("图片上传成功");
            await this.loadImageFiles();
        },
        async handleAttachmentUploadSuccess(res) {
            if (!res || res.code !== 200) {
                this.$message.error((res && res.msg) || "附件上传失败");
                return;
            }
            this.$message.success("附件上传成功");
            await this.loadAttachmentFiles();
        },
        handleUploadError() {
            this.$message.error("上传失败");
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
        },
        async handleFileDelete(row) {
            if (!row || !row.id) {
                this.$message.warning("附件信息不存在");
                return;
            }
            try {
                await this.$confirm("确定删除当前附件吗？", "提示", {
                    confirmButtonText: "确定",
                    cancelButtonText: "取消",
                    type: "warning"
                });
                await collectionFileDelete({ fileIds: [row.id] });
                this.$message.success("附件删除成功");
                await Promise.all([this.loadImageFiles(), this.loadAttachmentFiles()]);
            } catch (error) {
                if (error !== "cancel" && error !== "close") {
                    this.$message.error("附件删除失败");
                }
            }
        },
        validateDialogForm() {
            if (!this.dialogForm.projectName) {
                this.$message.warning("请先填写项目名称");
                return false;
            }
            if (!this.dialogForm.applicant) {
                this.$message.warning("请先填写项目申请人");
                return false;
            }
            if (!this.dialogForm.collectionDetailId) {
                this.$message.warning("请先选择藏品");
                return false;
            }
            if (!this.dialogForm.reason) {
                this.$message.warning("请先填写修复原因");
                return false;
            }
            return true;
        },
        async handleSave() {
            if (!this.validateDialogForm()) {
                return null;
            }

            const payload = buildRestorationPayload(this.dialogForm);
            try {
                const res = this.dialogForm.id
                    ? await restorationApplyUpdate(payload)
                    : await restorationApplySave(payload);
                const data = normalizeRestorationRows([(res && res.data) || {}])[0] || {};
                this.dialogForm = mapRestorationToDialogForm(data);
                await Promise.all([this.loadImageFiles(), this.loadAttachmentFiles()]);
                this.$message.success(this.dialogForm.direction === "入库" ? "入库申请已保存" : "修复申请已保存");
                await this.fetchList();
                return data;
            } catch (error) {
                return null;
            }
        },
        async handleDialogSubmit() {
            let targetRow = null;
            if (!this.dialogForm.id) {
                targetRow = await this.handleSave();
                if (!targetRow) {
                    return;
                }
            } else {
                targetRow = normalizeRestorationRows([this.dialogForm])[0] || { ...this.dialogForm };
            }
            await this.handleSubmit(targetRow, true);
        },
        async handleSubmit(row, closeAfter) {
            const target = row || this.dialogForm;
            if (!this.canSubmitRow(target)) {
                this.$message.warning("当前状态的修复申请不能提交审批");
                return;
            }
            try {
                await this.$confirm(`确定提交 ${target.number || target.recordNo} 进入审批流程吗？`, "提示", {
                    type: "warning"
                });
            } catch (error) {
                return;
            }

            try {
                await restorationApplySubmit({
                    id: target.id,
                    recordNo: target.number || target.recordNo
                });
                this.$message.success("提交成功");
                await this.fetchList();
                if (closeAfter) {
                    this.dialogVisible = false;
                }
            } catch (error) {}
        },
        async openProcessDialog(row) {
            if (!row || !row.id) {
                this.$message.warning("记录不存在");
                return;
            }
            this.processDialogVisible = true;
            this.processDialogLoading = true;
            try {
                const response = await restorationApplyProcessFlow({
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
        async removeRow(row) {
            try {
                await this.$confirm("确定删除该条修复申请吗？", "提示", {
                    type: "warning"
                });
                await restorationApplyDelete({ id: row.id });
                this.$message.success("删除成功");
                if (this.currentRow && this.currentRow.id === row.id) {
                    this.currentRow = null;
                    if (this.$refs.listTable) {
                        this.$refs.listTable.setCurrentRow();
                    }
                }
                await this.fetchList();
            } catch (error) {}
        },
        resetDialogState() {
            this.dialogMode = "create";
            this.dialogForm = createDialogForm("出库");
            this.imagesData = [];
            this.attachmentsData = [];
            this.tempSelectedCollection = null;
            this.collectionSearchQuery = "";
        },
        async handleCollectionInputClick() {
            if (this.isDialogReadonly) {
                return;
            }
            this.tempSelectedCollection = null;
            this.collectionSearchQuery = "";
            this.collectionDialogVisible = true;
            await this.fetchCollectionRows();
        },
        async fetchCollectionRows() {
            this.collectionLoading = true;
            try {
                const res = await collectionList({
                    pageNum: 1,
                    pageSize: 9999
                });
                this.collectionRows = normalizeCollectionRows((res && res.rows) || []);
            } catch (error) {
                this.collectionRows = [];
                this.$message.error("藏品列表加载失败");
            } finally {
                this.collectionLoading = false;
            }
        },
        handleCollectionCurrentChange(val) {
            this.tempSelectedCollection = val;
        },
        confirmCollectionSelection() {
            if (!this.tempSelectedCollection) {
                this.$message.warning("请选择一条藏品");
                return;
            }
            const item = this.tempSelectedCollection;
            this.dialogForm.collectionDetailId = item.id;
            this.dialogForm.collectionName = item.name;
            this.dialogForm.collectionCode = item.code;
            this.dialogForm.category1 = item.category1;
            this.dialogForm.category2 = item.category2;
            this.dialogForm.category3 = item.category3;
            this.dialogForm.material = item.material;
            this.dialogForm.size = item.size;
            this.dialogForm.form = item.form;
            this.dialogForm.author = item.author;
            this.dialogForm.previewImage = item.previewImage;
            this.collectionDialogVisible = false;
        }
    }
};
</script>

<style scoped>
.restoration-apply-page {
    padding: 16px;
    min-height: 100%;
    background: #eef4fb;
}

.restoration-filter-card,
.restoration-table-card {
    border: 1px solid #dbe7f6;
    border-radius: 12px;
    box-shadow: none;
}

.restoration-filter-card {
    margin-bottom: 16px;
}

.restoration-filter-form {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 8px;
}

.restoration-filter-form ::v-deep .el-form-item {
    margin-bottom: 0;
    margin-right: 0;
}

.restoration-filter-form ::v-deep .el-form-item__label {
    padding-right: 10px;
    color: #16375b;
    font-weight: 700;
}

.restoration-filter-form ::v-deep .el-input,
.restoration-filter-form ::v-deep .el-select {
    width: 220px;
}

.restoration-filter-form__submit {
    margin-left: auto;
}

.restoration-table-card__toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 12px;
}

.restoration-table-card__summary {
    flex: 1;
    min-width: 320px;
    color: #445976;
    line-height: 1.7;
}

.restoration-table-card__actions {
    display: flex;
    align-items: center;
    gap: 10px;
}

.restoration-table-wrap {
    overflow-x: auto;
}

.restoration-table {
    width: 100%;
}

.restoration-table ::v-deep .el-table__header-wrapper th {
    background: #f8fbff;
    color: #15365d;
    font-weight: 700;
}

.restoration-table ::v-deep td,
.restoration-table ::v-deep th {
    padding: 10px 0;
}

.restoration-table-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    flex-wrap: wrap;
}

.restoration-pagination {
    display: flex;
    justify-content: flex-end;
    padding-top: 16px;
}

.apply-dialog ::v-deep .el-dialog,
.restoration-process-dialog ::v-deep .el-dialog {
    border-radius: 12px;
}

.apply-dialog ::v-deep .el-dialog__body {
    padding: 12px 24px;
    max-height: 75vh;
    overflow-y: auto;
}

.dialog-steps {
    margin: 10px 0 20px;
}

.detail-form ::v-deep .el-form-item {
    margin-bottom: 12px;
}

.detail-form ::v-deep .el-input__inner,
.detail-form ::v-deep .el-textarea__inner {
    border-color: #d7e3f3;
    color: #23395d;
}

.detail-form ::v-deep .el-input.is-disabled .el-input__inner,
.detail-form ::v-deep .el-textarea.is-disabled .el-textarea__inner {
    background-color: #fafcff;
    border-color: #e4eaf4;
    color: #a7b6c8;
}

.sub-table-section {
    margin-top: 16px;
    border-top: 1px solid #f0f4fb;
    padding-top: 16px;
}

.sub-table-toolbar {
    margin-bottom: 10px;
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
}

.sub-table-toolbar ::v-deep .el-upload {
    display: inline-block;
}

.sub-table-toolbar__primary {
    color: #409eff;
    border-color: #c6e2ff;
    background: #ecf5ff;
}

.sub-table-section ::v-deep th,
.collection-table ::v-deep th {
    background: #fdfdfe;
    color: #466488;
    font-weight: 600;
}

.dialog-footer {
    text-align: right;
    padding-top: 10px;
}

.danger-action {
    color: #f56c6c;
}

.clickable-input ::v-deep .el-input__inner {
    cursor: pointer !important;
}

.collection-dialog-content {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.search-bar {
    display: flex;
    justify-content: flex-start;
    margin-bottom: 4px;
}

.search-bar ::v-deep .el-input-group__append {
    background: #fff;
    padding: 0 12px;
}

.collection-table ::v-deep .el-table__row {
    cursor: pointer;
}

.collection-table ::v-deep .current-row td {
    background: #e6f0ff !important;
}

.pagination-bar {
    display: flex;
    justify-content: flex-end;
}

.collection-thumb-image {
    width: 44px;
    height: 44px;
    object-fit: cover;
    border-radius: 6px;
    border: 1px solid #dbe5f0;
}

.thumb-box {
    width: 44px;
    height: 44px;
    border-radius: 6px;
    margin: 0 auto;
    background: linear-gradient(135deg, #d8e5f6, #aabedc);
}

.thumb-box--ink {
    background: linear-gradient(135deg, #d8e5f6, #8ba3c7);
}

.restoration-process-dialog ::v-deep .el-dialog__body {
    padding: 20px 20px 12px;
}

.restoration-process-wrap {
    background: #ffffff;
}

.restoration-process-summary {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 16px;
}

.restoration-process-summary__item {
    border: 1px solid #d9e1ec;
    border-radius: 8px;
    padding: 12px 14px;
    background: #f8fbff;
}

.restoration-process-summary__label {
    font-size: 12px;
    color: #6b7c93;
    margin-bottom: 6px;
}

.restoration-process-summary__value {
    color: #17365d;
    line-height: 1.5;
    word-break: break-all;
}

@media (max-width: 1200px) {
    .restoration-process-summary {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}
</style>
