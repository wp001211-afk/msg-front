<template>
    <div :class="['collection-call-page', { 'collection-call-page--embedded': embedded }]">
        <el-card v-if="showHeader" shadow="never" class="call-header-card">
            <div class="call-header">
                <div class="call-header__title">调用申请</div>
                <div class="call-header__actions">
                    <template v-if="isViewMode">
                        <el-button size="small" @click="goBack">返回</el-button>
                        <el-button size="small" type="primary" plain @click="printRecord">打印</el-button>
                    </template>
                    <template v-else>
                        <el-button size="small" :loading="saveLoading" @click="saveDraft">保存草稿</el-button>
                        <el-button size="small" type="primary" disabled @click="submitApply">提交</el-button>
                    </template>
                </div>
            </div>
        </el-card>

        <el-card v-if="showStepCard" shadow="never" class="step-card">
            <el-steps :active="activeStep" finish-status="success" align-center>
                <el-step v-for="item in steps" :key="item" :title="item" />
            </el-steps>
        </el-card>

        <el-row :gutter="16" class="content-row">
            <el-col :xl="16" :lg="16" :md="24" :sm="24">
                <el-card shadow="never" class="panel-card info-card">
                    <div slot="header" class="panel-title">调用信息</div>
                    <el-form :model="form" label-width="80px" class="call-form">
                        <!-- Row 1: 调用单号 | 馆内/外 -->
                        <el-row :gutter="14">
                            <el-col :span="12">
                                <el-form-item label="调用单号">
                                    <el-input v-model="form.recordNo" disabled placeholder="系统自动生成" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="馆内/外">
                                    <el-select v-model="form.requestType" :disabled="isViewMode" placeholder="请选择"
                                        style="width:100%" @change="handleRequestTypeChange">
                                        <el-option label="馆内" value="inside" />
                                        <el-option label="馆外" value="outside" />
                                    </el-select>
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row :gutter="14">
                            <el-col :span="12">
                                <el-form-item label="单位/个人">
                                    <el-select v-model="form.unitType" :disabled="isViewMode" placeholder="请选择"
                                        style="width:100%">
                                        <el-option label="单位" value="unit" />
                                        <el-option label="个人" value="person" />
                                    </el-select>
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="调用单位">
                                    <el-input v-model="form.callingUnit" :disabled="isViewMode" placeholder="请选调用单位" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row :gutter="14">
                            <el-col :span="12">
                                <el-form-item label="调用人">
                                    <el-input v-model="form.caller" :disabled="isViewMode" placeholder="调用人" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="经办人">
                                    <el-input v-model="form.handler" :disabled="isViewMode" placeholder="经办人" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <!-- Row 2: 调用时间 | 预计入库时间 -->
                        <el-row :gutter="14">
                            <el-col :span="12">
                                <el-form-item label="调用时间">
                                    <el-date-picker v-model="form.callTime" type="datetime" :disabled="isViewMode"
                                        placeholder="请选择调用时间" style="width:100%" value-format="yyyy-MM-dd HH:mm:ss" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="预计入库">
                                    <el-date-picker v-model="form.expectedInTime" type="datetime" :disabled="isViewMode"
                                        placeholder="请选择入库时间" style="width:100%" value-format="yyyy-MM-dd HH:mm:ss" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <!-- Row 3: 调用原因 | 备注 -->
                        <el-row :gutter="14">
                            <el-col :span="12">
                                <el-form-item label="调用原因" class="textarea-item">
                                    <el-input v-model="form.reason" :disabled="isViewMode" type="textarea" :rows="3"
                                        placeholder="调用原因" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="备注" class="textarea-item">
                                    <el-input v-model="form.remarks" :disabled="isViewMode" type="textarea" :rows="3"
                                        placeholder="备注" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                    </el-form>
                </el-card>

                <el-card shadow="never" class="panel-card list-card">
                    <div slot="header" class="list-header">
                        <div class="panel-title-wrap">
                            <span class="panel-title">调用清单</span>
                            <span v-if="selectedListName" class="list-source">来源清单：{{ selectedListName }}</span>
                        </div>
                        <div v-if="!isViewMode" class="list-header__actions">
                            <!-- <el-button size="small" type="primary" plain @click="goCollectionSearch">
                                从查询页添加
                            </el-button> -->
                            <el-button size="small" @click="openListDialog">
                                从清单选择
                            </el-button>
                        </div>
                    </div>

                    <el-table :data="selectedCollections" class="collection-table"
                        header-row-class-name="table-header-row">
                        <el-table-column prop="collectionCode" label="藏品编号" min-width="120" />
                        <el-table-column prop="name" label="藏品名称" min-width="220" />
                        <el-table-column prop="author" label="作者" min-width="120" />
                        <el-table-column label="当前状态" min-width="120">
                            <template slot-scope="{ row }">
                                <span
                                    :class="['status-pill', row.storageStatus === '在库' ? 'status-pill--success' : 'status-pill--warning']">
                                    {{ row.storageStatus }}
                                </span>
                            </template>
                        </el-table-column>
                    </el-table>
                </el-card>
            </el-col>

            <el-col :xl="8" :lg="8" :md="24" :sm="24">
                <el-card shadow="never" class="panel-card attachment-card">
                    <div slot="header" class="panel-title">附件材料</div>
                    <div v-for="item in attachments" :key="item.key" class="attachment-row">
                        <div class="attachment-row__info">
                            <div class="attachment-row__name">{{ item.name }}</div>
                            <div class="attachment-row__desc">{{ item.desc }}</div>
                        </div>
                        <div class="attachment-row__action">
                            <span
                                :class="['attachment-status', item.status === '已上传' ? 'attachment-status--done' : 'attachment-status--waiting']">
                                {{ item.status }}
                            </span>
                            <el-button size="small" plain :disabled="true" @click="triggerUpload(item.key)">
                                上传
                            </el-button>
                            <input :ref="'uploader-' + item.key" class="hidden-uploader" type="file"
                                @change="handleAttachmentUpload($event, item.key)" />
                        </div>
                    </div>
                </el-card>

                <el-card shadow="never" class="panel-card progress-card">
                    <div slot="header" class="panel-title">流程进度</div>
                    <div class="progress-list">
                        <div v-for="item in timeline" :key="item.title" class="progress-item">
                            <div class="progress-item__line"></div>
                            <span :class="['progress-item__dot', 'progress-item__dot--' + item.status]"></span>
                            <div class="progress-item__content">
                                <div class="progress-item__title">{{ item.title }}</div>
                                <div class="progress-item__desc">{{ item.desc }}</div>
                            </div>
                        </div>
                    </div>
                </el-card>
            </el-col>
        </el-row>

        <el-dialog title="藏品清单及明细" :visible.sync="listDialogVisible" width="1500px" top="4vh"
            :close-on-click-modal="false" append-to-body class="collection-list-dialog">
            <div class="dialog-block">
                <div class="dialog-block__title">藏品清单</div>
                <el-table ref="listTable" v-loading="listLoading" :data="listPageRows" highlight-current-row
                    height="235" border row-key="id"
                    @current-change="handleCurrentListChange" @row-click="handleCurrentListChange">
                    <el-table-column type="index" label="序" width="60" />
                    <el-table-column prop="name" label="清单名" min-width="320" />
                    <el-table-column prop="createdAt" label="创建时间" width="180" />
                    <el-table-column prop="count" label="藏品数" width="120" />
                </el-table>
                <div class="dialog-pagination">
                    <span class="dialog-pagination__total">共 {{ collectionLists.length }} 条</span>
                    <el-pagination small layout="prev, pager, next, sizes" :current-page="listPage"
                        :page-size="listPageSize" :page-sizes="[2, 5, 10, 20, 100]" :total="collectionLists.length"
                        @current-change="handleListPageChange" @size-change="handleListSizeChange" />
                </div>
            </div>

            <div class="dialog-block dialog-block--detail">
                <div class="dialog-block__title">清单详情</div>
                <el-table v-loading="detailLoading" :data="currentListDetails" height="365" border>
                    <el-table-column type="index" label="序" width="56" />
                    <el-table-column prop="name" label="藏品名称" min-width="220" />
                    <el-table-column prop="categoryLevel1" label="类别一级" width="110" />
                    <el-table-column prop="categoryLevel2" label="类别二级" width="130" />
                    <el-table-column prop="categoryLevel3" label="类别三级" width="100" />
                    <el-table-column prop="creationYear" label="创作年代" width="110" />
                    <el-table-column prop="material" label="质地" width="90" />
                    <el-table-column prop="size" label="尺寸" min-width="300" />
                    <el-table-column prop="actualCount" label="实际数量" width="96" />
                    <el-table-column prop="registerNo" label="藏品登记号" width="120" />
                    <el-table-column prop="author" label="作者" width="110" />
                    <el-table-column prop="form" label="形态形制" width="100" />
                    <el-table-column label="图片" width="118">
                        <template slot-scope="{ row }">
                            <div :class="['detail-thumb', 'detail-thumb--' + row.thumbTone]"></div>
                        </template>
                    </el-table-column>
                    <el-table-column prop="storageStatus" label="库存状态" width="100" />
                </el-table>
            </div>

            <span slot="footer" class="dialog-footer">
                <el-button @click="listDialogVisible = false">取消</el-button>
                <el-button type="primary" @click="confirmListSelection">确认</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
import {
    inventoryList,
    inventoryDetail,
    collectionCallSave,
    collectionCallUpdate,
    collectionCallDetail
} from "@/api/yewu/sumapi";

const INSIDE_ATTACHMENTS = [
    { key: "request", name: "调用申请函", desc: "上传签字或盖章后的馆内调用申请函。", status: "待上传" },
    { key: "note", name: "馆内流转说明", desc: "可补充上传流转说明或交接记录。", status: "待上传" }
];

const OUTSIDE_ATTACHMENTS = [
    { key: "request", name: "调用申请函", desc: "上传签字或盖章后的调用申请函。", status: "待上传" },
    { key: "agreement", name: "调用协议", desc: "审批通过后补充上传调用协议。", status: "待上传" },
    { key: "insurance", name: "保险材料", desc: "可上传保单或承保书面说明。", status: "待上传" }
];

const INSIDE_TIMELINE = [
    { title: "申请创建", desc: "馆内调用申请单已保存，待补齐附件。", status: "done" },
    { title: "待馆部审批", desc: "等待馆部领导审核调用必要性与时间安排。", status: "active" },
    { title: "通知库房", desc: "审批通过后同步库房安排出入库流转。", status: "pending" }
];

const OUTSIDE_TIMELINE = [
    { title: "申请创建", desc: "调用申请单已保存，待补齐附件。", status: "done" },
    { title: "待馆部审批", desc: "等待馆部领导审核调用必要性与时间安排。", status: "active" },
    { title: "待上传协议", desc: "审批通过后上传外借协议和保险资料。", status: "pending" }
];

const INSIDE_STEPS = ["填写申请", "选择调用清单", "上传附件", "提交审批", "通知库房"];
const OUTSIDE_STEPS = ["填写申请", "选择调用清单", "上传附件", "提交审批", "上传协议与保单", "通知库房"];

function createEmptyForm() {
    return {
        id: null,
        recordNo: "",
        requestType: "inside",
        unitType: "unit",
        callingUnit: "",
        caller: "",
        handler: "",
        callTime: "",
        expectedInTime: "",
        reason: "",
        remarks: "",
        selectedInventoryName: "",
        approvalStatus: "draft"
    };
}

function buildStepsByRequestType(type) {
    return (type === "inside" ? INSIDE_STEPS : OUTSIDE_STEPS).slice();
}

function buildAttachmentsByRequestType(type) {
    var source = type === "inside" ? INSIDE_ATTACHMENTS : OUTSIDE_ATTACHMENTS;
    return source.map((item) => ({ ...item }));
}

function buildTimelineByRequestType(type) {
    var source = type === "inside" ? INSIDE_TIMELINE : OUTSIDE_TIMELINE;
    return source.map((item) => ({ ...item }));
}

function normalizeInventoryRows(rows) {
    return (rows || []).map(function (item) {
        var count = item.collectionCount;
        if (count === undefined || count === null || count === "") {
            count = item.count;
        }
        if ((count === undefined || count === null || count === "") && Array.isArray(item.itemList)) {
            count = item.itemList.length;
        }

        return {
            ...item,
            key: item.key || item.id,
            id: item.id || item.key,
            name: item.name || item.inventoryName || item.title || "",
            createdAt: item.createdAt || item.createTime || item.createDate || "",
            count: count === undefined || count === null || count === "" ? 0 : count
        };
    });
}

function normalizeDetailRows(source) {
    var rows = [];

    if (Array.isArray(source)) {
        rows = source;
    } else if (source && Array.isArray(source.itemList)) {
        rows = source.itemList;
    }

    return rows.map(function (item) {
        var detail = item.collectionDetail || item.item || item;
        return {
            ...detail,
            key: detail.key || detail.id || item.collectionDetailId || item.id,
            id: detail.id || item.collectionDetailId || item.id,
            name: detail.name || detail.collectionName || "",
            categoryLevel1: detail.categoryLevel1 || detail.category1 || "",
            categoryLevel2: detail.categoryLevel2 || detail.category2 || "",
            categoryLevel3: detail.categoryLevel3 || detail.category3 || "",
            collectionCode: detail.collectionCode || detail.displayCode || detail.display_code || detail.registerNo || detail.code || "",
            displayCode: detail.displayCode || detail.display_code || detail.collectionCode || detail.registerNo || detail.code || "",
            thumbTone: detail.thumbTone || "plain"
        };
    });
}

export default {
    name: "CollectionCall",
    props: {
        recordId: {
            type: [String, Number],
            default: ""
        },
        recordNoValue: {
            type: String,
            default: ""
        },
        mode: {
            type: String,
            default: ""
        },
        showHeader: {
            type: Boolean,
            default: true
        },
        showStepCard: {
            type: Boolean,
            default: true
        },
        embedded: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            isViewMode: false,
            recordNo: "",
            saveLoading: false,
            listLoading: false,
            detailLoading: false,
            activeStep: 2,
            steps: buildStepsByRequestType("inside"),
            form: createEmptyForm(),
            selectedListId: null,
            selectedCollections: [],
            listDialogVisible: false,
            listPage: 1,
            listPageSize: 2,
            currentDialogListId: "",
            currentListDetails: [],
            collectionLists: [],
            detailCacheMap: {},
            attachments: buildAttachmentsByRequestType("inside"),
            timeline: buildTimelineByRequestType("inside")
        };
    },
    computed: {
        resolvedMode() {
            if (this.mode) {
                return this.mode;
            }
            return ((this.$route && this.$route.query) || {}).mode || "";
        },
        resolvedRecordId() {
            if (this.recordId !== "" && this.recordId !== null && this.recordId !== undefined) {
                return this.recordId;
            }
            return ((this.$route && this.$route.query) || {}).id || "";
        },
        resolvedRecordNo() {
            if (this.recordNoValue) {
                return this.recordNoValue;
            }
            return ((this.$route && this.$route.query) || {}).record || "";
        },
        contextSignature() {
            return [this.resolvedMode || "", this.resolvedRecordId || "", this.resolvedRecordNo || ""].join("|");
        },
        selectedListName() {
            const matched = this.collectionLists.find((item) => String(item.id) === String(this.selectedListId));
            return matched ? matched.name : (this.form.selectedInventoryName || "");
        },
        listPageRows() {
            const start = (this.listPage - 1) * this.listPageSize;
            return this.collectionLists.slice(start, start + this.listPageSize);
        }
    },
    watch: {
        contextSignature: {
            immediate: true,
            handler() {
                this.initPage();
            }
        }
    },
    methods: {
        resetPageState() {
            this.isViewMode = false;
            this.recordNo = "";
            this.saveLoading = false;
            this.listLoading = false;
            this.detailLoading = false;
            this.form = createEmptyForm();
            this.selectedListId = null;
            this.selectedCollections = [];
            this.listDialogVisible = false;
            this.listPage = 1;
            this.listPageSize = 2;
            this.currentDialogListId = "";
            this.currentListDetails = [];
            this.collectionLists = [];
            this.detailCacheMap = {};
            this.steps = buildStepsByRequestType(this.form.requestType);
            this.attachments = buildAttachmentsByRequestType(this.form.requestType);
            this.timeline = buildTimelineByRequestType(this.form.requestType);
        },
        async initPage() {
            const recordId = this.resolvedRecordId;
            const recordNo = this.resolvedRecordNo;
            this.resetPageState();
            this.isViewMode = this.resolvedMode === "view";
            this.recordNo = recordNo || "";
            await this.loadCollectionLists();
            if (recordId || this.recordNo) {
                await this.loadDraftDetail({ id: recordId || undefined, recordNo: this.recordNo || undefined });
                return;
            }
            if (!this.currentDialogListId && this.collectionLists.length) {
                this.currentDialogListId = this.collectionLists[0].id;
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
        async loadDraftDetail(query) {
            try {
                const res = await collectionCallDetail(query);
                const data = (res && res.data) || {};
                this.form = {
                    ...createEmptyForm(),
                    ...data
                };
                this.recordNo = this.form.recordNo || "";
                this.syncRequestTypePresentation(this.form.requestType);
                this.selectedListId = data.selectedInventoryId || null;
                this.currentDialogListId = this.selectedListId || this.currentDialogListId;
                if (this.selectedListId) {
                    await this.applySelectedList(this.selectedListId);
                } else {
                    this.selectedCollections = [];
                }
            } catch (error) {
                this.$message.error("调用申请详情加载失败");
            }
        },
        async loadInventoryDetailRows(listId) {
            if (!listId) {
                this.currentListDetails = [];
                return [];
            }

            const cacheKey = String(listId);
            if (this.detailCacheMap[cacheKey]) {
                this.currentListDetails = this.detailCacheMap[cacheKey].map((item) => ({ ...item }));
                return this.currentListDetails;
            }

            this.detailLoading = true;
            try {
                const res = await inventoryDetail({ id: listId });
                const rows = normalizeDetailRows((res && res.data) || res || {});
                this.$set(this.detailCacheMap, cacheKey, rows);
                this.currentListDetails = rows.map((item) => ({ ...item }));
                return rows;
            } catch (error) {
                this.currentListDetails = [];
                return [];
            } finally {
                this.detailLoading = false;
            }
        },
        async applySelectedList(listId) {
            const rows = await this.loadInventoryDetailRows(listId);
            this.selectedCollections = rows.map(this.mapToSelectedRow);
            const matched = this.collectionLists.find((item) => String(item.id) === String(listId));
            if (matched) {
                this.form.selectedInventoryName = matched.name || "";
            }
        },
        mapToSelectedRow(row) {
            return {
                collectionCode: row.collectionCode || row.displayCode || row.registerNo || "",
                name: row.name,
                author: row.author,
                storageStatus: row.storageStatus || "--"
            };
        },
        goBack() {
            this.$router.back();
        },
        goCollectionSearch() {
            this.$router.push({
                path: "/collections/search",
                query: {
                    from: "call",
                    draftId: this.form.id || "",
                    record: this.form.recordNo || ""
                }
            });
        },
        handleRequestTypeChange(value) {
            this.syncRequestTypePresentation(value);
        },
        syncRequestTypePresentation(type) {
            var targetType = type || "inside";
            this.steps = buildStepsByRequestType(targetType);
            this.attachments = buildAttachmentsByRequestType(targetType);
            this.timeline = buildTimelineByRequestType(targetType);
        },
        async saveDraft() {
            if (!this.selectedListId) {
                this.$message.warning("请先选择调用清单");
                return;
            }

            const payload = {
                id: this.form.id,
                recordNo: this.form.recordNo,
                requestType: this.form.requestType,
                unitType: this.form.unitType,
                callingUnit: this.form.callingUnit,
                caller: this.form.caller,
                handler: this.form.handler,
                callTime: this.form.callTime,
                expectedInTime: this.form.expectedInTime,
                reason: this.form.reason,
                remarks: this.form.remarks,
                selectedInventoryId: this.selectedListId,
                approvalStatus: this.form.approvalStatus || "draft"
            };

            this.saveLoading = true;
            this.$emit("saving-change", true);
            try {
                const request = payload.id ? collectionCallUpdate : collectionCallSave;
                const res = await request(payload);
                const data = (res && res.data) || {};
                if (data && data.id) {
                    this.form = {
                        ...createEmptyForm(),
                        ...this.form,
                        ...data
                    };
                    this.recordNo = data.recordNo || this.recordNo;
                    this.selectedListId = data.selectedInventoryId || this.selectedListId;
                    this.currentDialogListId = this.selectedListId || this.currentDialogListId;
                    if (!this.embedded && this.$route && this.$route.path) {
                        this.$router.replace({
                            path: this.$route.path,
                            query: {
                                id: data.id,
                                record: data.recordNo
                            }
                        });
                    }
                }
                this.$message.success((res && res.msg) || "草稿已保存");
                this.$emit("saved", {
                    data: { ...this.form },
                    response: res
                });
                return {
                    data: { ...this.form },
                    response: res
                };
            } finally {
                this.saveLoading = false;
                this.$emit("saving-change", false);
            }
        },
        submitApply() {
            this.$message.warning("提交功能暂未实现");
        },
        printRecord() {
            this.$message.success("已发送打印任务");
        },
        async openListDialog() {
            this.listDialogVisible = true;
            if (!this.currentDialogListId && this.collectionLists.length) {
                this.currentDialogListId = this.collectionLists[0].id;
                await this.loadInventoryDetailRows(this.currentDialogListId);
            } else if (this.currentDialogListId) {
                await this.loadInventoryDetailRows(this.currentDialogListId);
            }
            const currentIndex = this.collectionLists.findIndex((item) => String(item.id) === String(this.currentDialogListId));
            if (currentIndex >= 0) {
                this.listPage = Math.floor(currentIndex / this.listPageSize) + 1;
            }
            this.$nextTick(() => {
                const pageRow = this.listPageRows.find((item) => String(item.id) === String(this.currentDialogListId));
                if (pageRow) {
                    if (this.$refs.listTable) {
                        this.$refs.listTable.setCurrentRow(pageRow);
                    }
                }
            });
        },
        async handleCurrentListChange(row) {
            if (!row) return;
            this.currentDialogListId = row.id || row.key;
            await this.loadInventoryDetailRows(this.currentDialogListId);
        },
        handleListPageChange(page) {
            this.listPage = page;
            this.$nextTick(() => {
                const first = this.listPageRows[0];
                if (first && this.$refs.listTable) {
                    this.$refs.listTable.setCurrentRow(first);
                    this.handleCurrentListChange(first);
                }
            });
        },
        handleListSizeChange(size) {
            this.listPageSize = size;
            this.listPage = 1;
            this.$nextTick(() => {
                const first = this.listPageRows[0];
                if (first && this.$refs.listTable) {
                    this.$refs.listTable.setCurrentRow(first);
                    this.handleCurrentListChange(first);
                }
            });
        },
        async confirmListSelection() {
            if (!this.currentDialogListId) {
                this.$message.warning("请选择一条调用清单");
                return;
            }
            this.selectedListId = this.currentDialogListId;
            await this.applySelectedList(this.selectedListId);
            this.listDialogVisible = false;
            this.$message.success("已添加清单明细");
        },
        triggerUpload(key) {
            this.$message.warning("附件上传暂未实现");
        },
        handleAttachmentUpload(event, key) {
            if (event && event.target) {
                event.target.value = "";
            }
            this.$message.warning("附件上传暂未实现");
        }
    }
};
</script>

<style scoped>
.collection-call-page {
    padding: 16px;
    background: #eef4fb;
}

.collection-call-page--embedded {
    padding: 0;
    background: transparent;
}

.call-header-card,
.step-card,
.panel-card {
    border: 1px solid #dbe7f6;
    border-radius: 8px;
    box-shadow: none;
}

.call-header-card {
    margin-bottom: 14px;
}

.call-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 44px;
}

.call-header__title {
    font-size: 18px;
    font-weight: 700;
    color: #17345f;
    letter-spacing: 0.5px;
}

.call-header__actions {
    display: flex;
    gap: 10px;
}

.step-card {
    margin-bottom: 14px;
}

.content-row {
    margin-bottom: 6px;
}

.panel-card {
    margin-bottom: 14px;
}

.panel-title,
.panel-title-wrap {
    font-size: 15px;
    font-weight: 700;
    color: #16396a;
}

.list-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.list-header__actions {
    display: flex;
    gap: 8px;
}

.panel-title-wrap {
    display: flex;
    align-items: center;
    gap: 12px;
}

.list-source {
    font-size: 12px;
    font-weight: 400;
    color: #6e86a6;
}

.call-form ::v-deep .el-form-item {
    margin-bottom: 14px;
}

.call-form ::v-deep .el-input__inner,
.call-form ::v-deep .el-textarea__inner {
    border-radius: 6px;
    border-color: #d7e3f3;
    background: #fbfdff;
    color: #23395d;
}

.textarea-item {
    margin-bottom: 0 !important;
}

.collection-table {
    border-radius: 6px;
    overflow: hidden;
}

.collection-table ::v-deep .table-header-row th {
    background: #eef5ff;
    color: #466488;
    font-weight: 600;
}

.collection-table ::v-deep td,
.collection-table ::v-deep th {
    padding: 10px 0;
}

.status-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 42px;
    padding: 3px 10px;
    border-radius: 6px;
    font-size: 12px;
    line-height: 1;
}

.status-pill--success {
    color: #51a445;
    background: #f0faea;
    border: 1px solid #bde1ac;
}

.status-pill--warning {
    color: #ff8c1a;
    background: #fff4e8;
    border: 1px solid #ffd296;
}

.attachment-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 0;
    border-bottom: 1px solid #edf2fa;
}

.attachment-row:last-child {
    border-bottom: none;
    padding-bottom: 0;
}

.attachment-row__name {
    font-size: 15px;
    font-weight: 600;
    color: #17345f;
    margin-bottom: 4px;
}

.attachment-row__desc {
    font-size: 13px;
    color: #7890af;
    line-height: 1.5;
}

.attachment-row__action {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
}

.attachment-status {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 58px;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 12px;
}

.attachment-status--waiting {
    color: #f1a100;
    background: #fff7dc;
    border: 1px solid #ffe39b;
}

.attachment-status--done {
    color: #2f9f63;
    background: #eefaf4;
    border: 1px solid #b6e5c9;
}

.hidden-uploader {
    display: none;
}

.progress-list {
    position: relative;
    padding-left: 6px;
}

.progress-item {
    position: relative;
    padding-left: 26px;
    padding-bottom: 26px;
}

.progress-item:last-child {
    padding-bottom: 0;
}

.progress-item__line {
    position: absolute;
    left: 8px;
    top: 14px;
    bottom: -14px;
    width: 2px;
    background: #dbe5f2;
}

.progress-item:last-child .progress-item__line {
    display: none;
}

.progress-item__dot {
    position: absolute;
    left: 0;
    top: 4px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #c9d5e3;
    border: 3px solid #fff;
    box-shadow: 0 0 0 2px currentColor;
}

.progress-item__dot--done {
    color: #2d89ff;
}

.progress-item__dot--active {
    color: #f5a623;
}

.progress-item__dot--pending {
    color: #c7ced8;
}

.progress-item__title {
    font-size: 16px;
    color: #17345f;
    margin-bottom: 4px;
}

.progress-item__desc {
    color: #6f87a5;
    font-size: 13px;
    line-height: 1.6;
}

.dialog-block {
    margin-bottom: 14px;
}

.dialog-block--detail {
    margin-bottom: 0;
}

.dialog-block__title {
    font-size: 15px;
    font-weight: 700;
    color: #17345f;
    margin-bottom: 10px;
}

.dialog-pagination {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 10px;
}

.dialog-pagination__total {
    color: #6f87a5;
    font-size: 13px;
}

.detail-thumb {
    width: 76px;
    height: 52px;
    border-radius: 4px;
    margin: 0 auto;
    background-size: cover;
    background-position: center;
}

.detail-thumb--forest {
    background: linear-gradient(135deg, #7ab977, #2f6f5f);
}

.detail-thumb--jade {
    background: linear-gradient(135deg, #95b9d8, #4b7f8f);
}

.detail-thumb--rose {
    background: linear-gradient(135deg, #d3a36d, #c46f4e);
}

.detail-thumb--gold {
    background: linear-gradient(135deg, #ead39c, #c6944e);
}

.detail-thumb--ink {
    background: linear-gradient(135deg, #818792, #313947);
}

.dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}

.collection-list-dialog ::v-deep .el-dialog {
    border-radius: 10px;
}

.collection-list-dialog ::v-deep .el-dialog__body {
    padding-top: 14px;
}

@media (max-width: 1440px) {
    .call-form ::v-deep .el-col {
        width: 100%;
    }
}

@media (max-width: 1200px) {
    .call-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
    }

    .call-header__actions {
        width: 100%;
        justify-content: flex-end;
    }
}

@media (max-width: 768px) {
    .collection-call-page--embedded .call-header__actions {
        justify-content: flex-start;
    }
}
</style>
