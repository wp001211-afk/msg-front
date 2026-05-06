<template>
    <div class="repair-approval-page">
        <el-card class="repair-approval-filter-card" shadow="never">
            <el-form :inline="true" :model="filters" class="repair-approval-filter-form" @submit.native.prevent>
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
                    <el-input
                        v-model.trim="filters.applicant"
                        clearable
                        placeholder="项目申请人"
                        @keyup.enter.native="handleSearch"
                    />
                </el-form-item>

                <el-form-item class="repair-approval-filter-form__submit">
                    <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <el-card class="repair-approval-table-card" shadow="never">
            <div class="repair-approval-table-card__toolbar">
                <div class="repair-approval-table-card__summary">
                    当前总共 {{ total }} 条记录。
                </div>
            </div>

            <div class="repair-approval-table-wrap">
                <el-table
                    v-loading="loading"
                    :data="rows"
                    class="repair-approval-table"
                    style="height: calc(100vh - 336px)"
                    empty-text="暂无藏品修复审批记录"
                >
                    <el-table-column label="序号" width="72" align="center" fixed="left">
                        <template slot-scope="scope">
                            {{ (pagination.page - 1) * pagination.pageSize + scope.$index + 1 }}
                        </template>
                    </el-table-column>

                    <el-table-column prop="number" label="单号" min-width="170" show-overflow-tooltip />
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
                    <el-table-column prop="currentNode" label="当前节点" min-width="180" show-overflow-tooltip />
                    <el-table-column prop="currentApprover" label="当前审批人" width="120" align="center" />

                    <el-table-column label="状态" width="110" align="center">
                        <template slot-scope="scope">
                            <el-tag :type="statusTagType(scope.row.status)" effect="plain">
                                {{ scope.row.status || "--" }}
                            </el-tag>
                        </template>
                    </el-table-column>

                    <el-table-column label="操作" width="200" align="center" fixed="right">
                        <template slot-scope="scope">
                            <div class="repair-approval-table-actions">
                                <el-button size="mini" type="primary" @click="openApprovalDialog(scope.row)">审批</el-button>
                                <el-button size="mini" type="warning" plain @click="openProcessDialog(scope.row)">
                                    审核流程
                                </el-button>
                            </div>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <div class="repair-approval-pagination">
                <el-pagination
                    :current-page="pagination.page"
                    :page-size="pagination.pageSize"
                    :page-sizes="pageSizes"
                    :total="total"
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
            width="1180px"
            top="4vh"
            :close-on-click-modal="false"
            class="repair-approval-dialog"
            @closed="resetDialog"
        >
            <div v-loading="dialogLoading" class="repair-approval-dialog__body">
                <el-form v-if="dialogRecord" label-width="96px" class="repair-approval-form">
                    <el-row :gutter="20">
                        <el-col :span="6">
                            <el-form-item label="项目名称">
                                <el-input :value="dialogRecord.projectName" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="单号">
                                <el-input :value="dialogRecord.recordNo || dialogRecord.number" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="项目申请人">
                                <el-input :value="dialogRecord.applicant" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="出入库">
                                <el-input :value="dialogRecord.direction" disabled />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="20">
                        <el-col :span="6">
                            <el-form-item label="藏品名称">
                                <el-input :value="dialogRecord.collectionName || dialogRecord.name" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="藏品编号">
                                <el-input :value="dialogRecord.collectionCode || dialogRecord.code" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="类别一级">
                                <el-input :value="dialogRecord.category1" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="类别二级">
                                <el-input :value="dialogRecord.category2" disabled />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="20">
                        <el-col :span="6">
                            <el-form-item label="类别三级">
                                <el-input :value="dialogRecord.category3" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="质地">
                                <el-input :value="dialogRecord.material" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="尺寸">
                                <el-input :value="dialogRecord.size" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="形态形制">
                                <el-input :value="dialogRecord.form" disabled />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="20">
                        <el-col :span="8">
                            <el-form-item label="审批状态">
                                <el-input :value="dialogRecord.approvalStatus || dialogRecord.status" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="8">
                            <el-form-item label="当前节点">
                                <el-input :value="dialogRecord.currentNode || '--'" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="8">
                            <el-form-item label="当前审批人">
                                <el-input :value="dialogRecord.currentApprover || '--'" disabled />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-form-item label="修复原因">
                        <el-input :value="dialogRecord.reason" type="textarea" :rows="2" disabled />
                    </el-form-item>

                    <el-form-item label="修复方案">
                        <el-input :value="dialogRecord.plan" type="textarea" :rows="2" disabled />
                    </el-form-item>

                    <el-form-item label="备注">
                        <el-input :value="dialogRecord.remarks || dialogRecord.remark" type="textarea" :rows="2" disabled />
                    </el-form-item>

                    <div class="repair-approval-section">
                        <div class="repair-approval-section__title">修复图片</div>
                        <el-table :data="imageFiles" border size="small" empty-text="暂无数据">
                            <el-table-column type="index" label="序" width="50" align="center" />
                            <el-table-column prop="mimeType" label="类型说明" min-width="160" show-overflow-tooltip />
                            <el-table-column prop="fileName" label="文件名称" min-width="240" show-overflow-tooltip />
                            <el-table-column prop="fileSuffix" label="后缀名" width="100" align="center" />
                            <el-table-column prop="fileSize" label="大小" width="100" align="center" />
                            <el-table-column prop="remark" label="备注" min-width="120" show-overflow-tooltip />
                            <el-table-column label="操作" width="100" align="center">
                                <template slot-scope="{ row }">
                                    <el-button type="text" size="mini" @click="handleFilePreview(row)">查看</el-button>
                                </template>
                            </el-table-column>
                        </el-table>
                    </div>

                    <div class="repair-approval-section">
                        <div class="repair-approval-section__title">附件材料</div>
                        <el-table :data="attachmentFiles" border size="small" empty-text="暂无数据">
                            <el-table-column type="index" label="序" width="50" align="center" />
                            <el-table-column prop="mimeType" label="类型说明" min-width="160" show-overflow-tooltip />
                            <el-table-column prop="fileName" label="文件名称" min-width="240" show-overflow-tooltip />
                            <el-table-column prop="fileSuffix" label="后缀名" width="100" align="center" />
                            <el-table-column prop="fileSize" label="大小" width="100" align="center" />
                            <el-table-column prop="remark" label="备注" min-width="120" show-overflow-tooltip />
                            <el-table-column label="操作" width="100" align="center">
                                <template slot-scope="{ row }">
                                    <el-button type="text" size="mini" @click="handleFilePreview(row)">查看</el-button>
                                </template>
                            </el-table-column>
                        </el-table>
                    </div>

                    <el-form ref="approvalFormRef" :model="approvalForm" :rules="approvalRules" label-width="96px">
                        <el-form-item label="审批意见" prop="approvalRemark">
                            <el-input
                                v-model.trim="approvalForm.approvalRemark"
                                type="textarea"
                                :rows="4"
                                maxlength="300"
                                show-word-limit
                                placeholder="填写审批意见、修复要求或补充说明"
                            />
                        </el-form-item>
                    </el-form>
                </el-form>
            </div>

            <div slot="footer" class="repair-approval-dialog__footer">
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button plain :loading="reviewActionLoading && reviewActionType === 'reject'" @click="submitApproval('reject')">
                    退回
                </el-button>
                <el-button
                    type="primary"
                    :loading="reviewActionLoading && reviewActionType === 'approve'"
                    @click="submitApproval('approve')"
                >
                    通过
                </el-button>
            </div>
        </el-dialog>

        <el-dialog
            title="审核流程"
            :visible.sync="processDialogVisible"
            width="1200px"
            top="8vh"
            :close-on-click-modal="false"
            append-to-body
            class="repair-process-dialog"
            @closed="handleProcessDialogClosed"
        >
            <div v-loading="processDialogLoading" class="repair-process-wrap">
                <div class="repair-process-summary">
                    <div class="repair-process-summary__item">
                        <div class="repair-process-summary__label">单号</div>
                        <div class="repair-process-summary__value">{{ processFlowData.recordNo || "--" }}</div>
                    </div>
                    <div class="repair-process-summary__item">
                        <div class="repair-process-summary__label">审批状态</div>
                        <div class="repair-process-summary__value">{{ processFlowData.approvalStatus || "--" }}</div>
                    </div>
                    <div class="repair-process-summary__item">
                        <div class="repair-process-summary__label">当前节点</div>
                        <div class="repair-process-summary__value">{{ processFlowData.currentTaskName || "--" }}</div>
                    </div>
                    <div class="repair-process-summary__item">
                        <div class="repair-process-summary__label">当前审批人</div>
                        <div class="repair-process-summary__value">{{ processFlowData.currentApprover || "--" }}</div>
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

            <div slot="footer" class="repair-process-dialog__footer">
                <el-button @click="processDialogVisible = false">关闭</el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script>
import {
    collectionFileList,
    collectionFilePreview,
    restorationApplyApprovalList,
    restorationApplyApprove,
    restorationApplyDetail,
    restorationApplyProcessFlow,
    restorationApplyReject
} from "@/api/yewu/sumapi";
import { normalizeFileRows, normalizeRestorationRows } from "./restorationApply";

const directionOptions = ["出库", "入库"];
const statusOptions = ["待审批", "审批中"];
const pageSizes = [8, 16, 24];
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
    name: "StorageRestorationApproval",
    data() {
        return {
            filters: {
                number: "",
                direction: "",
                status: "",
                applicant: ""
            },
            directionOptions,
            statusOptions,
            pageSizes,
            pagination: {
                page: 1,
                pageSize: 8
            },
            loading: false,
            total: 0,
            rows: [],
            dialogVisible: false,
            dialogLoading: false,
            dialogRecord: null,
            imageFiles: [],
            attachmentFiles: [],
            reviewActionLoading: false,
            reviewActionType: "",
            approvalForm: {
                approvalRemark: ""
            },
            approvalRules: {},
            processDialogVisible: false,
            processDialogLoading: false,
            processFlowData: createEmptyProcessFlow()
        };
    },
    computed: {
        dialogTitle() {
            return "审批修复申请";
        }
    },
    created() {
        this.fetchList();
    },
    methods: {
        directionTagType(direction) {
            return direction === "入库" ? "success" : "primary";
        },
        statusTagType(status) {
            return {
                待审批: "warning",
                审批中: "info",
                已完成: "success"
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
            this.loading = true;
            try {
                const res = await restorationApplyApprovalList({
                    pageNum: this.pagination.page,
                    pageSize: this.pagination.pageSize,
                    recordNo: this.filters.number || undefined,
                    direction: this.filters.direction || undefined,
                    approvalStatus: this.filters.status || undefined,
                    applicant: this.filters.applicant || undefined
                });
                this.rows = normalizeRestorationRows((res && res.rows) || []);
                this.total = res && res.total !== undefined ? res.total : this.rows.length;
            } catch (error) {
                this.rows = [];
                this.total = 0;
                this.$message.error("修复审批列表加载失败");
            } finally {
                this.loading = false;
            }
        },
        handleSearch() {
            this.pagination.page = 1;
            this.fetchList();
        },
        handlePageChange(page) {
            this.pagination.page = page;
            this.fetchList();
        },
        handleSizeChange(size) {
            this.pagination.pageSize = size;
            this.pagination.page = 1;
            this.fetchList();
        },
        async openApprovalDialog(row) {
            if (!row || !row.id) {
                this.$message.warning("审批记录不存在");
                return;
            }

            this.dialogVisible = true;
            this.dialogLoading = true;
            this.dialogRecord = { ...row };
            this.imageFiles = [];
            this.attachmentFiles = [];
            this.approvalForm = {
                approvalRemark: ""
            };

            try {
                const [detailRes, imageRes, attachmentRes] = await Promise.all([
                    restorationApplyDetail({ id: row.id }),
                    collectionFileList({
                        bizType: RESTORATION_IMAGE_ATTACHMENT_BIZ_TYPE,
                        bizId: String(row.id)
                    }),
                    collectionFileList({
                        bizType: RESTORATION_ATTACHMENT_UPLOAD_BIZ_TYPE,
                        bizId: String(row.id)
                    })
                ]);
                const detailData = normalizeRestorationRows([(detailRes && detailRes.data) || {}])[0] || row;
                this.dialogRecord = detailData;
                this.imageFiles = normalizeFileRows((imageRes && imageRes.data) || []);
                this.attachmentFiles = normalizeFileRows((attachmentRes && attachmentRes.data) || []);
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
        resetDialog() {
            this.dialogVisible = false;
            this.dialogLoading = false;
            this.dialogRecord = null;
            this.imageFiles = [];
            this.attachmentFiles = [];
            this.reviewActionLoading = false;
            this.reviewActionType = "";
            this.approvalForm = {
                approvalRemark: ""
            };
            if (this.$refs.approvalFormRef) {
                this.$refs.approvalFormRef.clearValidate();
            }
        },
        async submitApproval(action) {
            if (!this.dialogRecord || !this.dialogRecord.id) {
                this.$message.warning("审批记录不存在");
                return;
            }

            const isApprove = action === "approve";
            const request = isApprove ? restorationApplyApprove : restorationApplyReject;
            const actionText = isApprove ? "通过" : "退回";

            try {
                await this.$confirm(`确定将 ${this.dialogRecord.number || this.dialogRecord.recordNo} 审批${actionText}吗？`, "提示", {
                    type: isApprove ? "success" : "warning"
                });
            } catch (error) {
                return;
            }

            this.reviewActionLoading = true;
            this.reviewActionType = action;
            try {
                await request({
                    id: this.dialogRecord.id,
                    recordNo: this.dialogRecord.number || this.dialogRecord.recordNo,
                    approvalRemark: this.approvalForm.approvalRemark
                });
                this.$message.success(isApprove ? "审批已通过" : "审批已退回");
                this.dialogVisible = false;
                await this.fetchList();
            } catch (error) {
                this.$message.error("审批失败");
            } finally {
                this.reviewActionLoading = false;
                this.reviewActionType = "";
            }
        },
        async openProcessDialog(row) {
            if (!row || !row.id) {
                this.$message.warning("审批记录不存在");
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
        }
    }
};
</script>

<style scoped>
.repair-approval-page {
    padding: 16px;
    min-height: 100%;
    background: #eef4fb;
}

.repair-approval-filter-card,
.repair-approval-table-card {
    border: 1px solid #dbe7f6;
    border-radius: 12px;
    box-shadow: none;
}

.repair-approval-filter-card {
    margin-bottom: 16px;
}

.repair-approval-filter-form {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 8px;
}

.repair-approval-filter-form ::v-deep .el-form-item {
    margin-right: 0;
    margin-bottom: 0;
}

.repair-approval-filter-form ::v-deep .el-form-item__label {
    padding-right: 10px;
    color: #16375b;
    font-weight: 700;
}

.repair-approval-filter-form ::v-deep .el-input,
.repair-approval-filter-form ::v-deep .el-select {
    width: 220px;
}

.repair-approval-filter-form__submit {
    margin-left: auto;
}

.repair-approval-table-card__toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 12px;
}

.repair-approval-table-card__summary {
    flex: 1;
    min-width: 240px;
    color: #445976;
    line-height: 1.7;
}

.repair-approval-table-wrap {
    overflow-x: auto;
}

.repair-approval-table {
    width: 100%;
}

.repair-approval-table ::v-deep .el-table__header-wrapper th {
    background: #f8fbff;
    color: #15365d;
    font-weight: 700;
}

.repair-approval-table ::v-deep td,
.repair-approval-table ::v-deep th {
    padding: 10px 0;
}

.repair-approval-table-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    flex-wrap: wrap;
}

.repair-approval-pagination {
    display: flex;
    justify-content: flex-end;
    padding-top: 16px;
}

.repair-approval-dialog ::v-deep .el-dialog,
.repair-process-dialog ::v-deep .el-dialog {
    border-radius: 12px;
}

.repair-approval-dialog ::v-deep .el-dialog__body,
.repair-process-dialog ::v-deep .el-dialog__body {
    padding: 16px 20px 12px;
}

.repair-approval-dialog__body {
    max-height: calc(100vh - 180px);
    overflow-y: auto;
}

.repair-approval-form ::v-deep .el-form-item {
    margin-bottom: 12px;
}

.repair-approval-form ::v-deep .el-input__inner,
.repair-approval-form ::v-deep .el-textarea__inner {
    border-color: #d7e3f3;
    color: #23395d;
}

.repair-approval-form ::v-deep .el-input.is-disabled .el-input__inner,
.repair-approval-form ::v-deep .el-textarea.is-disabled .el-textarea__inner {
    background-color: #fafcff;
    border-color: #e4eaf4;
    color: #97a7bc;
}

.repair-approval-section {
    margin-bottom: 16px;
}

.repair-approval-section__title {
    margin-bottom: 10px;
    color: #17365d;
    font-weight: 600;
}

.repair-approval-dialog__footer,
.repair-process-dialog__footer {
    text-align: right;
}

.repair-process-wrap {
    background: #ffffff;
}

.repair-process-summary {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 16px;
}

.repair-process-summary__item {
    border: 1px solid #d9e1ec;
    border-radius: 8px;
    padding: 12px 14px;
    background: #f8fbff;
}

.repair-process-summary__label {
    font-size: 12px;
    color: #6b7c93;
    margin-bottom: 6px;
}

.repair-process-summary__value {
    color: #17365d;
    line-height: 1.5;
    word-break: break-all;
}

@media (max-width: 1200px) {
    .repair-process-summary {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}
</style>
