<template>
    <div class="inbound-page">
        <el-card class="inbound-filter-card" shadow="never">
            <el-form :inline="true" :model="filters" class="inbound-filter-form" @submit.native.prevent>
                <el-form-item label="单号">
                    <el-input v-model.trim="filters.number" clearable placeholder="单号 / 关键字"
                        @keyup.enter.native="handleSearch" />
                </el-form-item>

                <el-form-item label="类型">
                    <el-select v-model="filters.type" clearable placeholder="类型">
                        <el-option v-for="item in typeOptions" :key="item" :label="item" :value="item" />
                    </el-select>
                </el-form-item>

                <el-form-item label="状态">
                    <el-select v-model="filters.status" clearable placeholder="状态">
                        <el-option v-for="item in statusOptions" :key="item" :label="item" :value="item" />
                    </el-select>
                </el-form-item>

                <el-form-item label="接收单位">
                    <el-input v-model.trim="filters.receiveOrg" clearable placeholder="接收单位"
                        @keyup.enter.native="handleSearch" />
                </el-form-item>

                <el-form-item class="inbound-filter-form__submit">
                    <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <el-card class="inbound-table-card" shadow="never">
            <div class="inbound-table-card__toolbar">
                <div class="inbound-table-card__summary">
                    当前总共 {{ filteredRows.length }} 条记录，可直接新增、查看并维护藏品入库信息。
                </div>
                <el-button type="primary" icon="el-icon-plus" @click="openCreateDialog">新增</el-button>
            </div>

            <div class="inbound-table-wrap">
                <el-table :data="pagedRows" class="inbound-table" style="height: calc(100vh - 352px)"
                    empty-text="暂无藏品入库记录">
                    <el-table-column label="序号" type="index" width="70" align="center" fixed="left" />
                    <el-table-column prop="number" label="入库单号" min-width="160" show-overflow-tooltip />

                    <el-table-column label="类型" width="100" align="center">
                        <template slot-scope="scope">
                            <el-tag :type="typeTagType(scope.row.type)" effect="plain">
                                {{ scope.row.type || "--" }}
                            </el-tag>
                        </template>
                    </el-table-column>

                    <el-table-column prop="transferOrg" label="移交单位" min-width="160" show-overflow-tooltip />
                    <el-table-column prop="receiveOrg" label="接收单位" min-width="160" show-overflow-tooltip />
                    <el-table-column prop="receivePerson" label="接收人" width="120" show-overflow-tooltip />
                    <el-table-column prop="reason" label="入库原因" min-width="220" show-overflow-tooltip />
                    <el-table-column prop="manager" label="库房管理员" width="120" align="center" />
                    <el-table-column prop="inDate" label="入库时间" width="120" align="center" />

                    <el-table-column label="状态" width="110" align="center">
                        <template slot-scope="scope">
                            <el-tag :type="statusTagType(scope.row.status)" effect="plain">
                                {{ scope.row.status || "--" }}
                            </el-tag>
                        </template>
                    </el-table-column>

                    <el-table-column label="操作" width="260" align="center" fixed="right">
                        <template slot-scope="scope">
                            <div class="inbound-table-actions">
                                <el-button size="mini" type="primary" @click="openViewDialog(scope.row)">查看</el-button>
                                <el-button v-if="canSubmitRow(scope.row)" size="mini" type="success" plain @click="handleSubmit(scope.row)">
                                    提交
                                </el-button>
                                <el-button size="mini" type="warning" plain @click="openProcessDialog(scope.row)">审核流程</el-button>
                                <el-button size="mini" type="danger" plain
                                    @click="handleDelete(scope.row)">删除</el-button>
                            </div>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <div class="inbound-pagination">
                <el-pagination :current-page="pagination.page" :page-size="pagination.pageSize" :page-sizes="pageSizes"
                    :total="filteredRows.length" background layout="total, sizes, prev, pager, next, jumper"
                    @current-change="handlePageChange" @size-change="handleSizeChange" />
            </div>
        </el-card>

        <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="1300px" top="4vh"
            :close-on-click-modal="false" class="apply-dialog parent-dialog">
            <div class="dialog-content">
                <div class="dialog-top-actions">
                    <el-button type="primary" plain size="small" @click="callDialogVisible = true">调用入库</el-button>
                    <el-button type="primary" plain size="small"
                        @click="restorationDialogVisible = true">修复入库</el-button>
                </div>

                <el-form :model="dialogForm" label-width="100px" size="small" class="detail-form">
                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="入库单号">
                                <el-input v-model="dialogForm.number" disabled placeholder="系统自动生成" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="类型">
                                <el-input v-model="dialogForm.type" disabled placeholder="请先选择关联业务" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="移交单位">
                                <el-input v-model.trim="dialogForm.transferOrg" placeholder="请输入移交单位" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="移交人">
                                <user-popup-select
                                    v-model="dialogForm.transferPerson"
                                    title="选择移交人"
                                    placeholder="请选择移交人"
                                />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="接收部门">
                                <el-input v-model.trim="dialogForm.receiveDept" placeholder="请输入接收部门" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="接收单位">
                                <el-input v-model.trim="dialogForm.receiveOrg" placeholder="请输入接收单位" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="接收人">
                                <user-popup-select
                                    v-model="dialogForm.receivePerson"
                                    title="选择接收人"
                                    placeholder="请选择接收人"
                                />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="入库时间">
                                <el-date-picker v-model="dialogForm.inDate" type="date" value-format="yyyy-MM-dd"
                                    placeholder="请选择入库时间" style="width: 100%" />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="24">
                        <el-col :span="18">
                            <el-form-item label="入库原因">
                                <el-input v-model.trim="dialogForm.reason" placeholder="请输入入库原因" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="库房管理员">
                                <user-popup-select
                                    v-model="dialogForm.manager"
                                    title="选择库房管理员"
                                    placeholder="请选择库房管理员"
                                />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-form-item label="备注">
                        <el-input v-model.trim="dialogForm.remark" placeholder="请输入备注" />
                    </el-form-item>
                </el-form>

                <div class="sub-table-header-block">入库单明细</div>
                <el-table :data="dialogDetails" size="small" class="detail-table" empty-text="暂无数据" max-height="250">
                    <el-table-column type="selection" width="45" align="center" />
                    <el-table-column type="index" label="序" width="50" align="center" />
                    <el-table-column prop="name" label="藏品名称" min-width="150" />
                    <el-table-column prop="year" label="创作年代" width="100" />
                    <el-table-column prop="size" label="尺寸" min-width="160" />
                    <el-table-column prop="quantity" label="实际数量" width="80" align="center" />
                    <el-table-column prop="code" label="藏品登记号" width="110" />
                    <el-table-column prop="form" label="形态形制" width="100" />
	                    <el-table-column label="图片" width="80" align="center">
	                        <template slot="header">
	                            图片 <el-checkbox checked disabled />
	                        </template>
	                        <template slot-scope="{ row }">
	                            <el-image
	                                v-if="getPreviewImageUrl(row)"
	                                :src="getPreviewImageUrl(row)"
	                                :preview-src-list="[getPreviewImageUrl(row)]"
	                                fit="cover"
	                                class="mock-img-box__image"
	                            >
	                                <div slot="error" class="mock-img-box mock-img-box--empty">
	                                    <i class="el-icon-picture-outline" />
	                                </div>
	                            </el-image>
	                            <div v-else class="mock-img-box mock-img-box--empty">
	                                <i class="el-icon-picture-outline" />
	                            </div>
	                        </template>
	                    </el-table-column>
                    <el-table-column prop="statusNote" label="现状备注" min-width="120" />
                    <el-table-column prop="storageArea" label="库存区域" min-width="100" />
                </el-table>

                <div class="sub-table-toolbar upload-toolbar">
                    <el-button size="mini" type="primary" plain icon="el-icon-printer">打印藏品入库交接表</el-button>
                    <el-upload
                        :action="uploadAction"
                        :headers="uploadHeaders"
                        :data="buildUploadData('transfer')"
                        :show-file-list="false"
                        :before-upload="beforeTransferUpload"
                        :on-success="handleTransferUploadSuccess"
                        :on-error="handleUploadError"
                        multiple>
                        <el-button size="mini" type="primary" plain icon="el-icon-upload2">上传藏品入库交接表</el-button>
                    </el-upload>
                </div>
                <el-table :data="dialogTransferFiles" size="small" empty-text="暂无数据">
                    <el-table-column type="index" label="序" width="50" align="center" />
                    <el-table-column prop="fileName" label="文件名称" min-width="220" show-overflow-tooltip />
                    <el-table-column prop="fileSuffix" label="后缀名" width="100" align="center" />
                    <el-table-column prop="fileSize" label="大小" width="100" align="center" />
                    <el-table-column prop="remark" label="备注" min-width="120" show-overflow-tooltip />
                    <el-table-column label="操作" width="120" align="center">
                        <template slot-scope="{ row }">
                            <el-button type="text" size="mini" @click="handleDialogFileAction(row)">查看</el-button>
                            <el-button type="text" size="mini" class="danger-action" @click="handleDialogFileDelete(row)">删除</el-button>
                        </template>
                    </el-table-column>
                </el-table>

                <div class="sub-table-toolbar upload-toolbar mt-16">
                    <el-button size="mini" type="primary" plain icon="el-icon-printer">打印藏品现状描述表</el-button>
                    <el-upload
                        :action="uploadAction"
                        :headers="uploadHeaders"
                        :data="buildUploadData('condition')"
                        :show-file-list="false"
                        :before-upload="beforeConditionUpload"
                        :on-success="handleConditionUploadSuccess"
                        :on-error="handleUploadError"
                        multiple>
                        <el-button size="mini" type="primary" plain icon="el-icon-upload2">上传藏品现状描述表</el-button>
                    </el-upload>
                </div>
                <el-table :data="dialogConditionFiles" size="small" empty-text="暂无数据">
                    <el-table-column type="index" label="序" width="50" align="center" />
                    <el-table-column prop="fileName" label="文件名称" min-width="220" show-overflow-tooltip />
                    <el-table-column prop="fileSuffix" label="后缀名" width="100" align="center" />
                    <el-table-column prop="fileSize" label="大小" width="100" align="center" />
                    <el-table-column prop="remark" label="备注" min-width="120" show-overflow-tooltip />
                    <el-table-column label="操作" width="120" align="center">
                        <template slot-scope="{ row }">
                            <el-button type="text" size="mini" @click="handleDialogFileAction(row)">查看</el-button>
                            <el-button type="text" size="mini" class="danger-action" @click="handleDialogFileDelete(row)">删除</el-button>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <div slot="footer" class="dialog-footer">
                <el-button size="small" @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" size="small" @click="handleSave">保存</el-button>
                <el-button v-if="dialogForm.id && dialogForm.status === '新增'" type="success" size="small" plain @click="handleDialogSubmit">
                    提交审批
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
            class="inbound-process-dialog"
            @closed="handleProcessDialogClosed">
            <div v-loading="processDialogLoading" class="inbound-process-wrap">
                <div class="inbound-process-summary">
                    <div class="inbound-process-summary__item">
                        <div class="inbound-process-summary__label">单号</div>
                        <div class="inbound-process-summary__value">{{ processFlowData.recordNo || "--" }}</div>
                    </div>
                    <div class="inbound-process-summary__item">
                        <div class="inbound-process-summary__label">审批状态</div>
                        <div class="inbound-process-summary__value">{{ processFlowData.approvalStatus || "--" }}</div>
                    </div>
                    <div class="inbound-process-summary__item">
                        <div class="inbound-process-summary__label">当前节点</div>
                        <div class="inbound-process-summary__value">{{ processFlowData.currentTaskName || "--" }}</div>
                    </div>
                    <div class="inbound-process-summary__item">
                        <div class="inbound-process-summary__label">当前审批人</div>
                        <div class="inbound-process-summary__value">{{ processFlowData.currentApprover || "--" }}</div>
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

            <div slot="footer" class="inbound-process-dialog__footer">
                <el-button @click="processDialogVisible = false">关闭</el-button>
            </div>
        </el-dialog>

        <el-dialog title="藏品调用单" :visible.sync="callDialogVisible" width="1200px" append-to-body class="nested-dialog">
            <div class="nested-dialog-filters">
                <el-input v-model.trim="callFilters.number" placeholder="请输入关键字" size="small" style="width: 150px">
                    <template slot="prepend">单号</template>
                </el-input>
                <div class="filter-group">
                    <span class="filter-label">馆内/外</span>
                    <el-select v-model="callFilters.inOut" placeholder="请选择" size="small" style="width: 120px"
                        clearable>
                        <el-option label="馆内" value="馆内" />
                        <el-option label="馆外" value="馆外" />
                    </el-select>
                </div>
                <div class="filter-group">
                    <span class="filter-label">调用人</span>
                    <el-select v-model="callFilters.person" placeholder="请选择" size="small" style="width: 150px"
                        clearable filterable>
                        <el-option v-for="item in userSelectOptions" :key="'call-filter-' + item.value" :label="item.label" :value="item.value" />
                    </el-select>
                </div>
                <el-button type="primary" size="small" plain @click="handleCallSearch">查询</el-button>
            </div>

            <el-table ref="callMasterTable" v-loading="callListLoading" :data="filteredCallMaster" size="small"
                highlight-current-row style="margin-bottom: 10px"
                @current-change="val => (callMasterSelected = val)">
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="number" label="单号" width="150" />
                <el-table-column prop="inOut" label="馆内/外" width="80" />
                <el-table-column prop="org" label="调用单位" width="120" />
                <el-table-column prop="person" label="调用人" width="90" />
                <el-table-column prop="dept" label="调用部门" width="100" />
                <el-table-column prop="operator" label="经办人" width="90" />
                <el-table-column prop="reason" label="调用原因" min-width="140" show-overflow-tooltip />
                <el-table-column prop="date" label="调用时间" width="110" />
                <el-table-column prop="inDate" label="预计入库时间" width="120" />
            </el-table>

            <div class="splitter-title"><i class="el-icon-document"></i> 清单详情</div>
            <el-table v-loading="callDetailLoading" :data="mockCallDetails" size="small"
                empty-text="请先点击上方调用单行查看清单详情"
                @selection-change="val => (callDetailsSelected = val)">
                <el-table-column type="selection" width="45" align="center" />
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="name" label="藏品名称" min-width="120" />
                <el-table-column prop="category1" label="类别一级" width="90" />
                <el-table-column prop="category2" label="类别二级" width="90" />
                <el-table-column prop="category3" label="类别三级" width="90" />
                <el-table-column prop="year" label="创作年代" width="90" />
                <el-table-column prop="material" label="质地" width="70" />
                <el-table-column prop="size" label="尺寸" min-width="120" />
                <el-table-column prop="quantity" label="实际数量" width="80" />
                <el-table-column prop="code" label="藏品登记号" width="100" />
                <el-table-column prop="author" label="作者" width="80" />
                <el-table-column prop="form" label="形态形制" width="90" />
	                <el-table-column label="图片" width="80" align="center">
	                    <template slot="header">
	                        图片 <el-checkbox checked disabled />
	                    </template>
	                    <template slot-scope="{ row }">
	                        <el-image
	                            v-if="getPreviewImageUrl(row)"
	                            :src="getPreviewImageUrl(row)"
	                            :preview-src-list="[getPreviewImageUrl(row)]"
	                            fit="cover"
	                            class="mock-img-box__image"
	                        >
	                            <div slot="error" class="mock-img-box mock-img-box--empty">
	                                <i class="el-icon-picture-outline" />
	                            </div>
	                        </el-image>
	                        <div v-else class="mock-img-box mock-img-box--empty">
	                            <i class="el-icon-picture-outline" />
	                        </div>
	                    </template>
	                </el-table-column>
            </el-table>

            <div slot="footer">
                <el-button size="small" @click="callDialogVisible = false">取消</el-button>
                <el-button type="primary" size="small" @click="confirmCall">确定</el-button>
            </div>
        </el-dialog>

        <el-dialog title="藏品修复单" :visible.sync="restorationDialogVisible" width="1200px" append-to-body
            class="nested-dialog">
            <div class="nested-dialog-filters">
                <el-input v-model.trim="restorationFilters.number" placeholder="请输入关键字" size="small"
                    style="width: 160px">
                    <template slot="prepend">单号</template>
                </el-input>
                <div class="filter-group">
                    <span class="filter-label">库管员</span>
                    <el-select v-model="restorationFilters.manager" size="small" style="width: 150px" clearable filterable>
                        <el-option v-for="item in userSelectOptions" :key="'rest-filter-' + item.value" :label="item.label" :value="item.value" />
                    </el-select>
                </div>
                <el-button type="primary" size="small" plain @click="handleRestorationSearch">查询</el-button>
            </div>

            <el-table ref="restorationMasterTable" v-loading="restorationListLoading"
                :data="filteredRestorationMaster" size="small" highlight-current-row style="margin-bottom: 10px"
                @current-change="handleCurrentRestorationChange">
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="projectName" label="项目名称" min-width="140" />
                <el-table-column prop="projectCode" label="单号" width="160" />
                <el-table-column prop="applicant" label="项目申请人" width="100" />
                <el-table-column prop="name" label="藏品名称" min-width="120" />
                <el-table-column prop="code" label="藏品编号" width="100" />
                <el-table-column prop="category1" label="类别一级" width="90" />
                <el-table-column prop="category2" label="类别二级" width="90" />
                <el-table-column prop="category3" label="类别三级" width="90" />
                <el-table-column prop="material" label="质地" width="70" />
                <el-table-column prop="size" label="尺寸" min-width="120" />
                <el-table-column prop="form" label="形态形制" width="90" />
                <el-table-column prop="reason" label="修复原因" min-width="120" show-overflow-tooltip />
            </el-table>

            <div class="splitter-title"><i class="el-icon-picture-outline"></i> 藏品详情</div>
            <el-table v-loading="restorationDetailLoading" :data="restorationDetailRows" size="small"
                empty-text="请先点击上方修复单行查看图片信息">
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="position" label="图片位置" min-width="150" align="center" />
                <el-table-column prop="code" label="图片编号" min-width="150" align="center" />
                <el-table-column label="图片" min-width="150" align="center">
                    <template slot-scope="{ row }">
                        <img v-if="row.fileUrl" :src="row.fileUrl" class="restoration-detail-image" />
                        <div v-else class="mock-img-box mock-img-box--blue"></div>
                    </template>
                </el-table-column>
            </el-table>

            <div slot="footer">
                <el-button size="small" @click="restorationDialogVisible = false">取消</el-button>
                <el-button type="primary" size="small" @click="confirmRestoration">确定</el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script>
import { getToken } from "@/utils/auth";
import {
    collectionCallDetail,
    collectionCallList,
    collectionFileList,
    collectionFilePreview,
    collectionFileDelete,
    inventoryDetail,
    restorationApplyDetail,
    restorationApplyList,
    storageMovementDelete,
    storageMovementDetail,
    storageMovementList,
    storageMovementProcessFlow,
    storageMovementSave,
    storageMovementSubmit,
    storageMovementUpdate
} from "@/api/yewu/sumapi";
import UserPopupSelect from "@/components/UserPopupSelect";
import {
    buildInboundPayload,
    createInboundDialogForm,
    formatDialogDate,
    mapCallInventoryToInboundDetail,
    mapMovementToInboundForm,
    normalizeImageUrl,
    normalizeCallListRows,
    normalizeFileRows,
    normalizeInventoryDetailRows,
    normalizeMovementDetailRows,
    normalizeMovementRows
} from "./storageMovement";
import { normalizeRestorationImageRows, normalizeRestorationRows } from "../xiufu/restorationApply";
import { fetchAllUserOptions, mergeCurrentUserOptions } from "../../common/userOptions";

const INBOUND_TRANSFER_ATTACHMENT_BIZ_TYPE = "cprkjj";
const INBOUND_CONDITION_ATTACHMENT_BIZ_TYPE = "cpxzms";

function normalizeRestorationMasterRows(rows) {
    return normalizeRestorationRows(rows)
        .filter((item) => item.direction === "出库")
        .map((item) => ({
            ...item,
            projectCode: item.number || item.recordNo || "",
            quantity: item.quantity || 1
        }));
}

function mapRestorationToInboundDetail(row, previewImage) {
    return {
        collectionDetailId: row.collectionDetailId || row.id || null,
        name: row.name || "",
        year: row.creationYear || row.year || "未知",
        size: row.size || "",
        quantity: row.quantity || row.actualCount || 1,
        code: row.code || "",
        form: row.form || "",
        hasImg: Boolean(previewImage || row.previewImage),
        previewImage: previewImage || row.previewImage || "",
        statusNote: "修复完成",
        storageArea: "修复暂存区"
    };
}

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
    name: "StorageInbound",
    components: {
        UserPopupSelect
    },
    data() {
        return {
            uploadAction: process.env.VUE_APP_BASE_API + "/collection/file/upload",
            uploadHeaders: {
                Authorization: "Bearer " + getToken()
            },
            typeOptions: ["调用", "修复"],
            statusOptions: ["新增", "待审批", "审批中", "已完成", "已归档"],
            pageSizes: [20, 50, 100],
            filters: {
                number: "",
                type: "",
                status: "",
                receiveOrg: ""
            },
            pagination: {
                page: 1,
                pageSize: 20
            },
            rows: [],
            userOptions: [],
            dialogVisible: false,
            dialogTitle: "入库申请",
            dialogForm: createInboundDialogForm(),
            dialogDetails: [],
            dialogTransferFiles: [],
            dialogConditionFiles: [],
            callDialogVisible: false,
            callListLoading: false,
            callDetailLoading: false,
            callMasterSelected: null,
            callSelectedDetailData: null,
            callDetailsSelected: [],
            callFilters: {
                number: "",
                inOut: "",
                person: ""
            },
            mockCallMaster: [],
            mockCallDetails: [],
            callDetailCacheMap: {},
            callInventoryDetailCacheMap: {},
            restorationDialogVisible: false,
            restorationListLoading: false,
            restorationDetailLoading: false,
            restMasterSelected: null,
            restorationSelectedDetailData: null,
            restorationFilters: {
                number: "",
                manager: ""
            },
            restorationRows: [],
            restorationDetailRows: [],
            restorationDetailCacheMap: {},
            processDialogVisible: false,
            processDialogLoading: false,
            processFlowData: createEmptyProcessFlow()
        };
    },
    created() {
        this.loadUserOptions();
        this.fetchList();
    },
    watch: {
        callDialogVisible(val) {
            if (val) {
                this.handleCallDialogOpen();
            } else {
                this.handleCallDialogClosed();
            }
        },
        restorationDialogVisible(val) {
            if (val) {
                this.handleRestorationDialogOpen();
            } else {
                this.handleRestorationDialogClosed();
            }
        },
        callMasterSelected(row) {
            if (!this.callDialogVisible) {
                return;
            }
            this.handleCurrentCallChange(row);
        }
    },
    computed: {
        filteredRows() {
            return this.rows.filter((row) => {
                const keyword = this.filters.number;
                const matchType = !this.filters.type || row.type === this.filters.type;
                const matchStatus = !this.filters.status || row.status === this.filters.status;
                const matchReceiveOrg =
                    !this.filters.receiveOrg || String(row.receiveOrg || "").includes(this.filters.receiveOrg);
                const matchKeyword =
                    !keyword ||
                    [row.number, row.transferOrg, row.receiveOrg, row.reason].some((item) =>
                        String(item || "").includes(keyword)
                    );
                return matchType && matchStatus && matchReceiveOrg && matchKeyword;
            });
        },
        pagedRows() {
            const start = (this.pagination.page - 1) * this.pagination.pageSize;
            return this.filteredRows.slice(start, start + this.pagination.pageSize);
        },
        filteredCallMaster() {
            return this.mockCallMaster.filter((row) => {
                const matchNumber =
                    !this.callFilters.number ||
                    [row.number, row.org, row.reason, row.inventoryName].some((item) =>
                        String(item || "").includes(this.callFilters.number)
                    );
                const matchInOut = !this.callFilters.inOut || row.inOut === this.callFilters.inOut;
                const matchPerson =
                    !this.callFilters.person ||
                    [row.person, row.operator].some((item) => String(item || "").includes(this.callFilters.person));
                return matchNumber && matchInOut && matchPerson;
            });
        },
        filteredRestorationMaster() {
            return this.restorationRows.filter((row) => {
                const matchNumber =
                    !this.restorationFilters.number ||
                    [row.projectCode, row.projectName, row.code, row.number].some((item) =>
                        String(item || "").includes(this.restorationFilters.number)
                    );
                const matchManager =
                    !this.restorationFilters.manager ||
                    [row.applicant, row.manager].some((item) =>
                        String(item || "").includes(this.restorationFilters.manager)
                    );
                return matchNumber && matchManager;
            });
        },
        userSelectOptions() {
            return mergeCurrentUserOptions(this.userOptions, [
                this.dialogForm.transferPerson,
                this.dialogForm.receivePerson,
                this.dialogForm.manager,
                this.callFilters.person,
                this.restorationFilters.manager
            ]);
        }
    },
    methods: {
        getPreviewImageUrl(row) {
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
        canSubmitRow(row) {
            return row && row.id && row.status === "新增";
        },
        async fetchList() {
            try {
                const res = await storageMovementList({
                    pageNum: 1,
                    pageSize: 9999,
                    direction: "入库",
                    recordNo: this.filters.number || undefined,
                    movementType: this.filters.type || undefined,
                    approvalStatus: this.filters.status || undefined,
                    receiveOrg: this.filters.receiveOrg || undefined
                });
                this.rows = normalizeMovementRows((res && res.rows) || []);
            } catch (error) {
                this.rows = [];
                this.$message.error("入库列表加载失败");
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
        typeTagType(type) {
            return {
                调用: "primary",
                修复: "warning"
            }[type] || "info";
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
        getDialogFileBizld() {
            return String(this.dialogForm.number || "").trim();
        },
        buildUploadData(category) {
            if (category === "condition") {
                return {
                    bizType: INBOUND_CONDITION_ATTACHMENT_BIZ_TYPE,
                    bizld: this.getDialogFileBizld()
                };
            }
            return {
                bizType: INBOUND_TRANSFER_ATTACHMENT_BIZ_TYPE,
                bizld: this.getDialogFileBizld()
            };
        },
        beforeTransferUpload() {
            return true;
        },
        beforeConditionUpload() {
            return true;
        },
        beforeFileUpload(message) {
            if (!this.dialogForm.id) {
                this.$message.warning(message);
                return false;
            }
            return true;
        },
        async handleFileUploadSuccess(res, category) {
            if (!res || res.code !== 200) {
                this.$message.error((res && res.msg) || "上传失败");
                return;
            }
            this.$message.success("上传成功");
            if (category === "condition") {
                await this.loadConditionFiles(this.getDialogFileBizld());
                return;
            }
            await this.loadTransferFiles(this.getDialogFileBizld());
        },
        handleTransferUploadSuccess(res) {
            this.handleFileUploadSuccess(res, "transfer");
        },
        handleConditionUploadSuccess(res) {
            this.handleFileUploadSuccess(res, "condition");
        },
        handleUploadError() {
            this.$message.error("附件上传失败");
        },
        async handleDialogFileAction(row) {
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
        async handleDialogFileDelete(row) {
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
                await this.loadDialogFiles();
            } catch (error) {
                if (error !== "cancel" && error !== "close") {
                    this.$message.error("附件删除失败");
                }
            }
        },
        async openCreateDialog() {
            this.dialogTitle = "入库申请";
            this.dialogForm = createInboundDialogForm();
            this.dialogDetails = [];
            this.dialogTransferFiles = [];
            this.dialogConditionFiles = [];
            this.callMasterSelected = null;
            this.callSelectedDetailData = null;
            this.callDetailsSelected = [];
            this.mockCallDetails = [];
            this.restMasterSelected = null;
            this.restorationSelectedDetailData = null;
            this.restorationDetailRows = [];
            this.dialogVisible = true;
            await this.loadDialogFiles("");
        },
        async openViewDialog(record) {
            this.dialogTitle = "查看/修改入库申请";
            this.dialogForm = mapMovementToInboundForm(record || {});
            this.dialogDetails = normalizeMovementDetailRows((record && record.details) || []);
            this.dialogTransferFiles = [];
            this.dialogConditionFiles = [];
            this.callMasterSelected = null;
            this.callSelectedDetailData = null;
            this.callDetailsSelected = [];
            this.mockCallDetails = [];
            this.restMasterSelected = null;
            this.restorationSelectedDetailData = null;
            this.restorationDetailRows = [];
            this.dialogVisible = true;
            if (record && record.id) {
                await this.loadMovementDetail(record.id);
            }
        },
        async loadMovementDetail(id) {
            try {
                const res = await storageMovementDetail({ id });
                const data = (res && res.data) || {};
                this.dialogForm = mapMovementToInboundForm(data);
                this.dialogDetails = normalizeMovementDetailRows(data.itemList || []);
                await this.loadDialogFiles(id);
            } catch (error) {
                this.$message.error("入库详情加载失败");
            }
        },
        async loadTransferFiles(recordNo) {
            const bizValue = recordNo === undefined || recordNo === null ? "" : String(recordNo).trim();
            try {
                const res = await collectionFileList({
                    bizType: INBOUND_TRANSFER_ATTACHMENT_BIZ_TYPE,
                    bizld: bizValue
                });
                this.dialogTransferFiles = normalizeFileRows((res && res.data) || [], "藏品入库单-交接表");
            } catch (error) {
                this.dialogTransferFiles = [];
            }
        },
        async loadConditionFiles(recordNo) {
            const bizValue = recordNo === undefined || recordNo === null ? "" : String(recordNo).trim();
            try {
                const res = await collectionFileList({
                    bizType: INBOUND_CONDITION_ATTACHMENT_BIZ_TYPE,
                    bizld: bizValue
                });
                this.dialogConditionFiles = normalizeFileRows((res && res.data) || [], "藏品现状描述表");
            } catch (error) {
                this.dialogConditionFiles = [];
            }
        },
        async loadDialogFiles(id) {
            await Promise.all([this.loadTransferFiles(this.getDialogFileBizld()), this.loadConditionFiles(this.getDialogFileBizld())]);
        },
        async handleDelete(record) {
            try {
                await this.$confirm("确定删除该条入库记录吗？", "提示", {
                    confirmButtonText: "确定",
                    cancelButtonText: "取消",
                    type: "warning"
                });
                await storageMovementDelete({ id: record.id });
                this.$message.success("删除成功");
                await this.fetchList();
            } catch (error) { }
        },
        async handleSave() {
            const payload = buildInboundPayload(this.dialogForm, this.dialogDetails);
            try {
                const res = this.dialogForm.id
                    ? await storageMovementUpdate(payload)
                    : await storageMovementSave(payload);
                const data = (res && res.data) || {};
                this.dialogTitle = "查看/修改入库申请";
                this.dialogForm = mapMovementToInboundForm(data);
                this.dialogDetails = normalizeMovementDetailRows(data.itemList || []);
                await this.loadDialogFiles(data.id || this.dialogForm.id);
                this.$message.success("保存成功");
                await this.fetchList();
                return data;
            } catch (error) {
                return null;
            }
        },
        async handleDialogSubmit() {
            let target = null;
            if (!this.dialogForm.id) {
                target = await this.handleSave();
            } else {
                target = {
                    id: this.dialogForm.id,
                    number: this.dialogForm.number,
                    status: this.dialogForm.status
                };
            }
            if (!target || !target.id) {
                return;
            }
            await this.handleSubmit(target, true);
        },
        async handleSubmit(row, closeAfter) {
            const target = row || this.dialogForm;
            if (!this.canSubmitRow(target)) {
                this.$message.warning("当前状态的入库申请不能提交审批");
                return;
            }
            try {
                await this.$confirm(`确定提交 ${target.number || "--"} 进入审批流程吗？`, "提示", {
                    type: "warning"
                });
            } catch (error) {
                return;
            }

            try {
                const res = await storageMovementSubmit({
                    id: target.id,
                    recordNo: target.number
                });
                const data = (res && res.data) || {};
                if (this.dialogForm.id && String(this.dialogForm.id) === String(target.id)) {
                    this.dialogForm = mapMovementToInboundForm(data);
                    this.dialogDetails = normalizeMovementDetailRows(data.itemList || this.dialogDetails);
                }
                this.$message.success((res && res.msg) || "提交成功");
                if (closeAfter) {
                    this.dialogVisible = false;
                }
                await this.fetchList();
            } catch (error) {}
        },
        async openProcessDialog(row) {
            if (!row || !row.id) {
                this.$message.warning("申请记录不存在");
                return;
            }

            this.processDialogVisible = true;
            this.processDialogLoading = true;
            try {
                const response = await storageMovementProcessFlow({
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
        getCallRecordKey(row) {
            return String((row && (row.id || row.recordNo || row.number)) || "");
        },
        async fetchCallMasterList() {
            this.callListLoading = true;
            try {
                const res = await collectionCallList({
                    pageNum: 1,
                    pageSize: 9999
                });
                this.mockCallMaster = normalizeCallListRows((res && res.rows) || []);
            } catch (error) {
                this.mockCallMaster = [];
                this.$message.error("调用归档列表加载失败");
            } finally {
                this.callListLoading = false;
            }
        },
        async handleCallDialogOpen() {
            this.callFilters = {
                number: "",
                inOut: "",
                person: ""
            };
            this.callMasterSelected = null;
            this.callSelectedDetailData = null;
            this.callDetailsSelected = [];
            this.mockCallDetails = [];
            this.callDetailCacheMap = {};
            this.callInventoryDetailCacheMap = {};
            await this.fetchCallMasterList();
        },
        handleCallDialogClosed() {
            this.callMasterSelected = null;
            this.callSelectedDetailData = null;
            this.callDetailsSelected = [];
            this.mockCallDetails = [];
            this.callDetailLoading = false;
            if (this.$refs.callMasterTable) {
                this.$refs.callMasterTable.setCurrentRow();
            }
        },
        handleCallSearch() {
            const selectedKey = this.getCallRecordKey(this.callMasterSelected);
            const exists = this.filteredCallMaster.some((item) => this.getCallRecordKey(item) === selectedKey);
            if (!exists) {
                this.callMasterSelected = null;
                this.callSelectedDetailData = null;
                this.callDetailsSelected = [];
                this.mockCallDetails = [];
                if (this.$refs.callMasterTable) {
                    this.$refs.callMasterTable.setCurrentRow();
                }
            }
        },
        async loadCallInventoryDetailRows(listId) {
            if (!listId) {
                return [];
            }
            const cacheKey = String(listId);
            if (this.callInventoryDetailCacheMap[cacheKey]) {
                return this.callInventoryDetailCacheMap[cacheKey].map((item) => ({ ...item }));
            }
            const res = await inventoryDetail({ id: listId });
            const rows = normalizeInventoryDetailRows((res && res.data) || res || {});
            this.$set(this.callInventoryDetailCacheMap, cacheKey, rows);
            return rows.map((item) => ({ ...item }));
        },
        async handleCurrentCallChange(row) {
            if (!row) {
                this.callSelectedDetailData = null;
                this.callDetailsSelected = [];
                this.mockCallDetails = [];
                return;
            }
            const cacheKey = this.getCallRecordKey(row);
            const cached = this.callDetailCacheMap[cacheKey];
            if (cached) {
                this.callSelectedDetailData = { ...cached.formData };
                this.mockCallDetails = cached.detailRows.map((item) => ({ ...item }));
                this.callDetailsSelected = [];
                return;
            }
            this.callDetailLoading = true;
            try {
                const res = await collectionCallDetail({
                    id: row.id || undefined,
                    recordNo: row.recordNo || row.number || undefined
                });
                const data = (res && res.data) || {};
                const selectedInventoryId = data.selectedInventoryId || row.selectedInventoryId || "";
                const detailRows = selectedInventoryId ? await this.loadCallInventoryDetailRows(selectedInventoryId) : [];
                this.$set(this.callDetailCacheMap, cacheKey, {
                    formData: { ...data },
                    detailRows: detailRows.map((item) => ({ ...item }))
                });
                this.callSelectedDetailData = { ...data };
                this.mockCallDetails = detailRows.map((item) => ({ ...item }));
                this.callDetailsSelected = [];
            } catch (error) {
                this.callSelectedDetailData = null;
                this.callDetailsSelected = [];
                this.mockCallDetails = [];
                this.$message.error("调用详情加载失败");
            } finally {
                this.callDetailLoading = false;
            }
        },
        async confirmCall() {
            const master = this.callMasterSelected || this.filteredCallMaster[0];
            if (!master) {
                this.$message.warning("请选择一条调用单");
                return;
            }
            if (!this.callSelectedDetailData || !this.mockCallDetails.length) {
                await this.handleCurrentCallChange(master);
            }
            if (!this.mockCallDetails.length) {
                this.$message.warning("当前调用单未获取到调用清单详情");
                return;
            }
            const detailData = this.callSelectedDetailData || {};
            const selectedDetails = this.callDetailsSelected.length ? this.callDetailsSelected : this.mockCallDetails;
            this.dialogForm.type = "调用";
            this.dialogForm.transferOrg = detailData.callingUnit || master.org || "";
            this.dialogForm.transferPerson = detailData.caller || master.person || "";
            this.dialogForm.receiveDept = this.dialogForm.receiveDept || master.dept || "典藏部";
            this.dialogForm.receiveOrg = "浙江美术馆";
            this.dialogForm.receivePerson = detailData.handler || master.operator || this.dialogForm.receivePerson || "";
            this.dialogForm.manager = detailData.handler || master.operator || this.dialogForm.manager || "";
            this.dialogForm.inDate = formatDialogDate(detailData.expectedInTime || master.inDate);
            this.dialogForm.reason = detailData.reason || master.reason || "";
            this.dialogForm.remark = detailData.remarks || this.dialogForm.remark || "";
            this.dialogForm.relatedCallId = detailData.id || master.id || null;
            this.dialogForm.relatedCallNo = detailData.recordNo || master.recordNo || master.number || "";
            this.dialogForm.selectedInventoryId = detailData.selectedInventoryId || master.selectedInventoryId || null;
            this.dialogForm.selectedInventoryName = detailData.selectedInventoryName || master.inventoryName || "";
            this.dialogDetails = selectedDetails.map(mapCallInventoryToInboundDetail);
            this.$message.success("调用单内容已关联");
            this.callDialogVisible = false;
        },
        async fetchRestorationMasterList() {
            this.restorationListLoading = true;
            try {
                const res = await restorationApplyList({
                    pageNum: 1,
                    pageSize: 9999,
                    direction: "出库"
                });
                this.restorationRows = normalizeRestorationMasterRows((res && res.rows) || []);
            } catch (error) {
                this.restorationRows = [];
                this.$message.error("修复申请列表加载失败");
            } finally {
                this.restorationListLoading = false;
            }
        },
        async handleRestorationDialogOpen() {
            this.restorationFilters = {
                number: "",
                manager: ""
            };
            this.restMasterSelected = null;
            this.restorationSelectedDetailData = null;
            this.restorationDetailRows = [];
            this.restorationDetailCacheMap = {};
            await this.fetchRestorationMasterList();
        },
        handleRestorationDialogClosed() {
            this.restMasterSelected = null;
            this.restorationSelectedDetailData = null;
            this.restorationDetailRows = [];
            this.restorationDetailLoading = false;
            if (this.$refs.restorationMasterTable) {
                this.$refs.restorationMasterTable.setCurrentRow();
            }
        },
        handleRestorationSearch() {
            const selectedKey = this.getCallRecordKey(this.restMasterSelected);
            const exists = this.filteredRestorationMaster.some((item) => this.getCallRecordKey(item) === selectedKey);
            if (!exists) {
                this.restMasterSelected = null;
                this.restorationSelectedDetailData = null;
                this.restorationDetailRows = [];
                if (this.$refs.restorationMasterTable) {
                    this.$refs.restorationMasterTable.setCurrentRow();
                }
            }
        },
        async handleCurrentRestorationChange(row) {
            this.restMasterSelected = row || null;
            if (!row) {
                this.restorationSelectedDetailData = null;
                this.restorationDetailRows = [];
                return;
            }
            const cacheKey = this.getCallRecordKey(row);
            const cached = this.restorationDetailCacheMap[cacheKey];
            if (cached) {
                this.restorationSelectedDetailData = { ...cached.formData };
                this.restorationDetailRows = cached.detailRows.map((item) => ({ ...item }));
                return;
            }
            this.restorationDetailLoading = true;
            try {
                const res = await restorationApplyDetail({ id: row.id });
                const rawData = (res && res.data) || {};
                const formData = normalizeRestorationMasterRows([rawData])[0] || {
                    ...row,
                    imageList: rawData.imageList || []
                };
                const detailRows = normalizeRestorationImageRows(rawData.imageList || []);
                this.$set(this.restorationDetailCacheMap, cacheKey, {
                    formData: { ...formData },
                    detailRows: detailRows.map((item) => ({ ...item }))
                });
                this.restorationSelectedDetailData = { ...formData };
                this.restorationDetailRows = detailRows.map((item) => ({ ...item }));
            } catch (error) {
                this.restMasterSelected = null;
                this.restorationSelectedDetailData = null;
                this.restorationDetailRows = [];
                this.$message.error("修复申请详情加载失败");
            } finally {
                this.restorationDetailLoading = false;
            }
        },
        async confirmRestoration() {
            const item = this.restMasterSelected || this.filteredRestorationMaster[0];
            if (!item) {
                this.$message.warning("请选择一条修复单");
                return;
            }

            if (!this.restorationSelectedDetailData || !this.restorationDetailRows.length) {
                await this.handleCurrentRestorationChange(item);
            }

            const detailData = this.restorationSelectedDetailData || item;
            const previewImage =
                (this.restorationDetailRows[0] && this.restorationDetailRows[0].fileUrl) || detailData.previewImage || "";

            this.dialogForm.type = "修复";
            this.dialogForm.transferOrg = "馆内修复工作室";
            this.dialogForm.transferPerson = detailData.applicant || item.applicant || "";
            this.dialogForm.receiveDept = "典藏部";
            this.dialogForm.receiveOrg = "浙江美术馆";
            this.dialogForm.receivePerson = detailData.manager || item.manager || this.dialogForm.receivePerson || "吴佳宁";
            this.dialogForm.manager = detailData.manager || item.manager || this.dialogForm.manager || "吴佳宁";
            this.dialogForm.inDate = formatDialogDate(detailData.inDate || item.inDate || this.dialogForm.inDate);
            this.dialogForm.reason = detailData.reason || item.reason || "";
            this.dialogForm.relatedCallId = null;
            this.dialogForm.relatedCallNo = "";
            this.dialogForm.selectedInventoryId = null;
            this.dialogForm.selectedInventoryName = "";
            this.dialogDetails = [mapRestorationToInboundDetail(detailData, previewImage)];
            this.$message.success("修复单内容已关联");
            this.restorationDialogVisible = false;
        }
    }
};
</script>

<style scoped>
.inbound-page {
    padding: 16px;
    background: #eef4fb;
    min-height: 100%;
}

.inbound-filter-card,
.inbound-table-card {
    border: 1px solid #dbe7f6;
    border-radius: 12px;
    box-shadow: none;
}

.inbound-filter-card {
    margin-bottom: 16px;
}

.inbound-filter-form {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 8px;
}

.inbound-filter-form ::v-deep .el-form-item {
    margin-right: 0;
    margin-bottom: 0;
}

.inbound-filter-form ::v-deep .el-form-item__label {
    padding-right: 10px;
    color: #16375b;
    font-weight: 700;
}

.inbound-filter-form ::v-deep .el-input,
.inbound-filter-form ::v-deep .el-select {
    width: 220px;
}

.inbound-filter-form__submit {
    margin-left: auto;
}

.inbound-table-card__toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 12px;
}

.inbound-table-card__summary {
    flex: 1;
    min-width: 320px;
    color: #445976;
    line-height: 1.7;
}

.inbound-table-wrap {
    overflow-x: auto;
}

.inbound-table ::v-deep .el-table__header-wrapper th {
    background: #f8fbff;
    color: #15365d;
    font-weight: 700;
}

.inbound-table ::v-deep td,
.inbound-table ::v-deep th {
    padding: 10px 0;
}

.inbound-table-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 8px;
}

.inbound-pagination {
    display: flex;
    justify-content: flex-end;
    padding-top: 16px;
}

.inbound-process-wrap {
    min-height: 260px;
}

.inbound-process-summary {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 18px;
}

.inbound-process-summary__item {
    padding: 14px 16px;
    border: 1px solid #dce7f6;
    border-radius: 10px;
    background: #f7faff;
}

.inbound-process-summary__label {
    margin-bottom: 6px;
    color: #6b8198;
    font-size: 13px;
}

.inbound-process-summary__value {
    color: #173a5e;
    font-size: 15px;
    font-weight: 700;
}

.inbound-process-dialog__footer {
    display: flex;
    justify-content: flex-end;
}

.parent-dialog ::v-deep .el-dialog {
    border-radius: 12px;
}

.parent-dialog ::v-deep .el-dialog__body {
    padding: 16px 24px;
    max-height: 75vh;
    overflow-y: auto;
}

.dialog-top-actions {
    margin-bottom: 20px;
    display: flex;
    gap: 12px;
}

.detail-form ::v-deep .el-form-item {
    margin-bottom: 14px;
}

.sub-table-header-block {
    margin: 16px 0 10px 0;
    padding: 8px 12px;
    background: #f7f9fc;
    border: 1px solid #e6ebf5;
    border-bottom: none;
    font-weight: 600;
    color: #333;
}

.detail-table ::v-deep th {
    background: #fdfdfe;
}

.upload-toolbar {
    margin-top: 10px;
    margin-bottom: 6px;
    display: flex;
    gap: 8px;
}

.mt-16 {
    margin-top: 16px;
}

.mock-img-box {
    width: 40px;
    height: 28px;
    background: #f0f2f5;
    border: 1px solid #d9d9d9;
    border-radius: 2px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #b7c0cd;
}

.mock-img-box--empty {
    background: #f5f7fa;
}

.mock-img-box__image {
    width: 40px;
    height: 28px;
    border-radius: 2px;
    display: block;
    margin: 0 auto;
}

.mock-img-box__image ::v-deep .el-image__inner {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.mock-img-box--blue {
    background: #e6f7ff;
    border-color: #91d5ff;
}

.restoration-detail-image {
    width: 56px;
    height: 56px;
    border-radius: 4px;
    object-fit: cover;
    border: 1px solid #d9e1ec;
    display: block;
    margin: 0 auto;
    background: #f8fafc;
}

.dialog-footer {
    text-align: right;
}

.danger-action {
    color: #f56c6c;
}

.nested-dialog-filters {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
    flex-wrap: wrap;
}

.filter-group {
    display: flex;
    align-items: center;
}

.filter-label {
    font-size: 13px;
    color: #606266;
    margin-right: 8px;
}

.splitter-title {
    margin: 16px 0 10px 0;
    font-weight: 600;
    color: #333;
    display: flex;
    align-items: center;
    gap: 6px;
    justify-content: center;
    border-top: 1px solid #eee;
    padding-top: 16px;
}

@media (max-width: 1280px) {
    .inbound-filter-form__submit {
        margin-left: 0;
    }

    .inbound-process-summary {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 900px) {
    .inbound-table-card__summary {
        min-width: 100%;
    }

    .inbound-table-actions {
        flex-direction: column;
    }
}

@media (max-width: 768px) {
    .inbound-process-summary {
        grid-template-columns: minmax(0, 1fr);
    }
}
</style>
