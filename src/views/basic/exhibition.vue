<template>
    <div class="exhibition-page">
        <div class="stat-row">
            <span>监测点位总数: {{ totalCount }}</span>
            <span>报警: {{ alarmCount }}</span>
            <span>预警: {{ warnCount }}</span>
            <span>正常: {{ normalCount }}</span>
            <span>数据异常: {{ errorCount }}</span>
        </div>

        <el-card shadow="never" class="exhibition-filter-card">
            <el-form :model="filters" class="exhibition-filter-form" label-width="84px" @submit.native.prevent>
                <el-row :gutter="18" type="flex" align="middle" class="exhibition-filter-row">
                    <el-col :xl="5" :lg="6" :md="8" :sm="12" :xs="24">
                        <el-form-item label="展厅类型">
                            <el-select v-model="filters.hallType" clearable placeholder="展厅类型" class="full-width">
                                <el-option v-for="item in hallTypes" :key="item" :label="item" :value="item" />
                            </el-select>
                        </el-form-item>
                    </el-col>

                    <el-col :xl="5" :lg="6" :md="8" :sm="12" :xs="24">
                        <el-form-item label="监测状态">
                            <el-select
                                v-model="filters.monitorStatus"
                                clearable
                                placeholder="监测状态"
                                class="full-width"
                            >
                                <el-option
                                    v-for="item in monitorStatusList"
                                    :key="item"
                                    :label="item"
                                    :value="item"
                                />
                            </el-select>
                        </el-form-item>
                    </el-col>

                    <el-col :xl="14" :lg="12" :md="8" :sm="24" :xs="24" class="exhibition-filter-actions-col">
                        <div class="exhibition-filter-actions">
                            <el-button type="primary" class="amber-action" @click="handleSearch">查询</el-button>
                            <el-button @click="resetFilters">重置</el-button>
                            <el-button type="primary" class="amber-action" icon="el-icon-plus" @click="openDialog()">
                                新增
                            </el-button>
                        </div>
                    </el-col>
                </el-row>
            </el-form>
        </el-card>

        <el-card shadow="never" class="exhibition-table-card">
            <div class="exhibition-table-wrap">
                <el-table
                    :data="records"
                    row-key="id"
                    class="exhibition-table"
                    style="height: calc(100vh - 344px)"
                    empty-text="暂无符合条件的数据"
                >
                    <el-table-column prop="hallCode" label="编号" min-width="120" sortable />
                    <el-table-column prop="hallName" label="展厅名称" min-width="180" sortable show-overflow-tooltip />
                    <el-table-column prop="hallType" label="展厅类型" min-width="160" show-overflow-tooltip />
                    <el-table-column prop="location" label="展厅所在位置" min-width="160" show-overflow-tooltip />
                    <el-table-column prop="monitorStatus" label="监测状态" min-width="120" />
                    <el-table-column prop="monitorData" label="实时监测数据" min-width="320" show-overflow-tooltip />
                    <el-table-column label="操作" width="140" align="center">
                        <template slot-scope="scope">
                            <div class="table-actions">
                                <el-button type="text" class="action-link" @click="openDialog(scope.row)">编辑</el-button>
                                <el-button
                                    type="text"
                                    class="action-link action-link--danger"
                                    @click="removeRecord(scope.row.id)"
                                >
                                    删除
                                </el-button>
                            </div>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <div class="exhibition-pagination">
                <el-pagination
                    :current-page="currentPage"
                    :page-size="pageSize"
                    :page-sizes="pageSizes"
                    :total="pageCount"
                    background
                    layout="total, prev, pager, next, sizes"
                    @current-change="handleCurrentChange"
                    @size-change="handleSizeChange"
                />
            </div>
        </el-card>

        <el-dialog
            :visible.sync="dialogVisible"
            :title="editingId ? '编辑' : '新增'"
            width="1400px"
            top="18px"
            :close-on-click-modal="false"
            class="exhibition-modal"
            @closed="handleDialogClosed"
        >
            <div class="exhibition-form">
                <div class="exhibition-form__body">
                    <el-form ref="exhibitionForm" :model="form" :rules="formRules" label-width="140px" class="exhibition-detail-form">
                        <el-row :gutter="28">
                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="展厅编号" prop="hallCode">
                                    <div class="input-with-prefix">
                                        <span class="prefix">ZT</span>
                                        <el-input
                                            v-model.trim="form.hallCode"
                                            placeholder="编号为数字或数字与字母的组合，不能重复。建议：如陶瓷厅可命名为 TCT01"
                                        />
                                    </div>
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="展厅名称" prop="hallName">
                                    <el-input v-model.trim="form.hallName" placeholder="此处为必填" />
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="展厅负责人">
                                    <el-select v-model="form.managerName" clearable placeholder="请选择展厅负责人" class="full-width">
                                        <el-option v-for="item in managerList" :key="item" :label="item" :value="item" />
                                    </el-select>
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="展厅类型" prop="hallType">
                                    <el-select v-model="form.hallType" clearable placeholder="请选择展厅类型" class="full-width">
                                        <el-option v-for="item in hallTypes" :key="item" :label="item" :value="item" />
                                    </el-select>
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="展厅大小(m)">
                                    <div class="size-input-group">
                                        <el-input v-model.number="form.length" placeholder="长" class="size-input-group__field" />
                                        <span class="unit">m</span>
                                        <span class="divider">×</span>
                                        <el-input v-model.number="form.width" placeholder="宽" class="size-input-group__field" />
                                        <span class="unit">m</span>
                                        <el-input v-model="form.area" placeholder="面积" class="size-input-group__field" disabled />
                                        <span class="unit">m² (平方米)</span>
                                    </div>
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24" />

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="展厅所在位置">
                                    <el-select v-model="form.location" clearable placeholder="请选择展厅所在位置" class="full-width">
                                        <el-option v-for="item in locationList" :key="item" :label="item" :value="item" />
                                    </el-select>
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="详细位置">
                                    <el-input v-model.trim="form.detailLocation" placeholder="详细位置" />
                                </el-form-item>
                            </el-col>

                            <el-col :span="24">
                                <el-form-item label="展厅平面图" class="form-item--upload">
                                    <div class="plan-upload-panel">
                                        <div class="plan-upload-panel__toolbar">
                                            <el-upload
                                                :action="uploadAction"
                                                :headers="uploadHeaders"
                                                :data="buildPlanUploadData()"
                                                :show-file-list="false"
                                                :multiple="true"
                                                :before-upload="beforePlanUpload"
                                                :on-success="handlePlanUploadSuccess"
                                                :on-error="handlePlanUploadError"
                                                class="plan-upload"
                                            >
                                                <el-button type="primary" class="amber-action" :loading="attachmentUploading">
                                                    上传附件
                                                </el-button>
                                            </el-upload>
                                            <span class="upload-tip">
                                                您可以上传多张图片，若您开通了监测预警与评估子系统，请务必及时补充展厅平面图
                                            </span>
                                        </div>

                                        <div v-loading="attachmentLoading" class="plan-file-list">
                                            <div v-if="planFiles.length">
                                                <div v-for="item in planFiles" :key="item.id" class="plan-file-list__row">
                                                    <span class="plan-file-list__name">{{ item.fileName }}</span>
                                                    <el-button type="text" class="plan-file-list__action" @click="previewPlanFile(item)">
                                                        查看
                                                    </el-button>
                                                    <el-button
                                                        type="text"
                                                        class="plan-file-list__action plan-file-list__action--danger"
                                                        @click="removePlanFile(item)"
                                                    >
                                                        删除
                                                    </el-button>
                                                </div>
                                            </div>
                                            <div v-else class="plan-file-list__empty">暂无附件</div>
                                        </div>
                                    </div>
                                </el-form-item>
                            </el-col>

                            <el-col :span="24">
                                <el-form-item label="当前展览" class="form-item--status">
                                    <div class="status-group">
                                        <el-tag :type="currentExhibitionTagType" effect="plain">
                                            {{ currentExhibitionStatus || "空闲" }}
                                        </el-tag>
                                        <div class="status-tip">
                                            <p v-if="currentExhibitionName">当前展览：{{ currentExhibitionName }}</p>
                                            <p>
                                                您可以通过
                                                <el-link type="warning" :underline="false">展览信息管理</el-link>
                                                设置本展厅展览信息
                                            </p>
                                            <p>
                                                您可以通过
                                                <el-link type="warning" :underline="false">展柜信息管理</el-link>
                                                设置此展厅所拥有的展柜
                                            </p>
                                        </div>
                                    </div>
                                </el-form-item>
                            </el-col>
                        </el-row>
                    </el-form>

                    <div class="detail-block">
                        <div class="detail-block__header">
                            <div class="detail-block__label">展览藏品</div>
                            <div class="detail-block__actions">
                                <span v-if="currentSelectedExhibitionName" class="detail-source">
                                    来源展览：{{ currentSelectedExhibitionName }}
                                </span>
                                <el-button size="small" @click="openExhibitionDialog">从展览信息选择</el-button>
                                <el-button type="text" class="download-link" @click="downloadCollections">
                                    下载当前展厅藏品信息
                                </el-button>
                            </div>
                        </div>

                        <el-table
                            :data="displayCollectionRows"
                            border
                            size="small"
                            row-key="collectionCode"
                            class="exhibition-detail-table"
                            empty-text="暂无藏品列表"
                        >
                            <el-table-column prop="hallName" label="展厅名称" min-width="140" show-overflow-tooltip />
                            <el-table-column prop="cabinetCode" label="展柜编号" min-width="160" show-overflow-tooltip />
                            <el-table-column prop="ownership" label="藏品归属" min-width="140" show-overflow-tooltip />
                            <el-table-column prop="collectionCode" label="藏品编号" min-width="160" show-overflow-tooltip />
                            <el-table-column prop="collectionName" label="藏品名称" min-width="160" show-overflow-tooltip />
                        </el-table>
                    </div>
                </div>

                <div class="exhibition-form__footer">
                    <el-button type="primary" class="amber-action" @click="saveRecord">保存</el-button>
                    <el-button @click="closeDialog">取消</el-button>
                </div>
            </div>
        </el-dialog>

        <el-dialog
            title="展览信息及展览藏品"
            :visible.sync="exhibitionDialogVisible"
            width="1500px"
            top="4vh"
            :close-on-click-modal="false"
            append-to-body
            class="exhibition-source-dialog"
        >
            <div class="dialog-block">
                <div class="dialog-block__title">展览信息</div>
                <el-table
                    ref="exhibitionTable"
                    v-loading="exhibitionListLoading"
                    :data="exhibitionPageRows"
                    highlight-current-row
                    height="235"
                    border
                    row-key="id"
                    @current-change="handleCurrentExhibitionChange"
                >
                    <el-table-column type="index" label="序号" width="60" />
                    <el-table-column prop="name" label="展览名称" min-width="220" show-overflow-tooltip />
                    <el-table-column prop="type" label="展览类型" width="140" show-overflow-tooltip />
                    <el-table-column prop="hallName" label="所在展厅" min-width="160" show-overflow-tooltip />
                    <el-table-column label="展期" min-width="220" show-overflow-tooltip>
                        <template slot-scope="{ row }">
                            {{ formatExhibitionPeriod(row) }}
                        </template>
                    </el-table-column>
                </el-table>
                <div class="dialog-pagination">
                    <span class="dialog-pagination__total">共 {{ exhibitionRecords.length }} 条</span>
                    <el-pagination
                        small
                        layout="prev, pager, next, sizes"
                        :current-page="exhibitionPage"
                        :page-size="exhibitionPageSize"
                        :page-sizes="[2, 5, 10, 20, 100]"
                        :total="exhibitionRecords.length"
                        @current-change="handleExhibitionPageChange"
                        @size-change="handleExhibitionSizeChange"
                    />
                </div>
            </div>

            <div class="dialog-block dialog-block--detail">
                <div class="dialog-block__title">展览藏品</div>
                <el-table v-loading="exhibitionDetailLoading" :data="currentExhibitionDetailCollections" height="365" border>
                    <el-table-column type="index" label="序号" width="56" />
                    <el-table-column prop="hallName" label="展厅名称" min-width="140" show-overflow-tooltip />
                    <el-table-column prop="cabinetCode" label="展柜编号" min-width="140" show-overflow-tooltip />
                    <el-table-column prop="ownership" label="藏品归属" min-width="140" show-overflow-tooltip />
                    <el-table-column prop="collectionCode" label="藏品编号" min-width="160" show-overflow-tooltip />
                    <el-table-column prop="collectionName" label="藏品名称" min-width="180" show-overflow-tooltip />
                </el-table>
            </div>

            <span slot="footer" class="dialog-footer">
                <el-button @click="exhibitionDialogVisible = false">取消</el-button>
                <el-button type="primary" @click="confirmExhibitionSelection">确定</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
import {
    exhibitionHallList,
    exhibitionHallDetail,
    exhibitionHallSave,
    exhibitionHallUpdate,
    exhibitionHallDelete,
    exhibitionInfoList,
    exhibitionInfoDetail,
    collectionFileList,
    collectionFilePreview,
    collectionFileDelete
} from "@/api/yewu/sumapi";
import { getToken } from "@/utils/auth";

const hallTypes = ["基本陈列厅", "专题展厅", "临时展厅", "特展厅", "典藏厅"];
const monitorStatusList = ["正常", "报警", "预警", "数据异常"];
const managerList = ["张三", "李四", "王五", "赵六"];
const locationList = ["一层", "二层", "三层", "地下一层"];
const EXHIBITION_PLAN_BIZ_TYPE = "jczt";

const createEmptyForm = () => ({
    hallCode: "",
    hallName: "",
    managerName: "",
    hallType: "",
    length: null,
    width: null,
    area: "",
    location: "",
    detailLocation: "",
    selectedExhibitionId: null,
    selectedExhibitionName: ""
});

function normalizePlanFileRows(rows) {
    return (rows || []).map((item, index) => ({
        id: item.id || item.fileId || item.uid || `${item.fileName || "file"}-${index}`,
        fileName: item.fileName || "",
        fileUrl: item.fileUrl || item.url || ""
    }));
}

function normalizeCollectionRows(rows) {
    return (rows || []).map((item, index) => ({
        id: item.id || `${item.collectionCode || "collection"}-${index}`,
        hallName: item.hallName || "",
        cabinetCode: item.cabinetCode || "",
        ownership: item.ownership || "",
        collectionCode: item.collectionCode || "",
        collectionName: item.collectionName || ""
    }));
}

function normalizeExhibitionRows(rows) {
    return (rows || []).map((item) => ({
        ...item,
        id: item.id || null,
        name: item.name || "",
        type: item.type || "",
        hallName: item.hallName || "",
        startDate: item.startDate || "",
        endDate: item.endDate || "",
        longTerm: !!item.longTerm
    }));
}

export default {
    name: "ExhibitionHallManagement",
    data() {
        return {
            hallTypes,
            monitorStatusList,
            managerList,
            locationList,
            filters: {
                hallType: "",
                monitorStatus: ""
            },
            records: [],
            dialogVisible: false,
            editingId: "",
            form: createEmptyForm(),
            currentExhibitionName: "",
            currentExhibitionStatus: "空闲",
            attachmentLoading: false,
            attachmentUploading: false,
            planFiles: [],
            uploadAction: process.env.VUE_APP_BASE_API + "/collection/file/upload",
            uploadHeaders: {
                Authorization: "Bearer " + getToken()
            },
            pageSize: 50,
            pageSizes: [10, 20, 50],
            currentPage: 1,
            pageCount: 0,
            formRules: {
                hallCode: [{ required: true, message: "请填写展厅编号", trigger: "blur" }],
                hallName: [{ required: true, message: "请填写展厅名称", trigger: "blur" }],
                hallType: [{ required: true, message: "请选择展厅类型", trigger: "change" }],
                length: [{ required: true, message: "请填写展厅长度", trigger: "blur" }],
                width: [{ required: true, message: "请填写展厅宽度", trigger: "blur" }]
            },
            hallCollections: [],
            selectedExhibitionCollections: [],
            exhibitionDialogVisible: false,
            exhibitionListLoading: false,
            exhibitionDetailLoading: false,
            exhibitionRecords: [],
            exhibitionPage: 1,
            exhibitionPageSize: 2,
            currentDialogExhibitionId: "",
            lastLoadedExhibitionId: "",
            currentExhibitionDetailCollections: []
        };
    },
    computed: {
        totalCount() {
            return this.records.reduce((sum, item) => sum + Number(item.monitorPointCount || 0), 0);
        },
        alarmCount() {
            return this.records.reduce((sum, item) => sum + Number(item.alarmCount || 0), 0);
        },
        warnCount() {
            return this.records.reduce((sum, item) => sum + Number(item.warningCount || 0), 0);
        },
        normalCount() {
            return this.records.reduce((sum, item) => sum + Number(item.normalCount || 0), 0);
        },
        errorCount() {
            return this.records.reduce((sum, item) => sum + Number(item.errorCount || 0), 0);
        },
        currentExhibitionTagType() {
            return this.currentExhibitionName ? "success" : "danger";
        },
        currentSelectedExhibitionName() {
            if (this.form.selectedExhibitionName) {
                return this.form.selectedExhibitionName;
            }
            const matched = this.exhibitionRecords.find((item) => String(item.id) === String(this.form.selectedExhibitionId));
            return matched ? matched.name : "";
        },
        displayCollectionRows() {
            return this.form.selectedExhibitionId ? this.selectedExhibitionCollections : this.hallCollections;
        },
        exhibitionPageRows() {
            const start = (this.exhibitionPage - 1) * this.exhibitionPageSize;
            return this.exhibitionRecords.slice(start, start + this.exhibitionPageSize);
        }
    },
    watch: {
        "form.length"() {
            this.calcArea();
        },
        "form.width"() {
            this.calcArea();
        }
    },
    mounted() {
        this.listQuery();
    },
    methods: {
        formatExhibitionPeriod(record) {
            if (!record) {
                return "";
            }
            const start = record.startDate ? String(record.startDate).slice(0, 10) : "";
            if (record.longTerm) {
                return start ? `${start} 起长期` : "长期";
            }
            const end = record.endDate ? String(record.endDate).slice(0, 10) : "";
            if (!start && !end) {
                return "";
            }
            return `${start} 至 ${end}`;
        },
        calcArea() {
            const { length, width } = this.form;
            if (length && width) {
                this.form.area = (Number(length) * Number(width)).toFixed(2);
            } else {
                this.form.area = "";
            }
        },
        listQuery() {
            const data = {
                pageNum: this.currentPage,
                pageSize: this.pageSize,
                hallType: this.filters.hallType || undefined,
                monitorStatus: this.filters.monitorStatus || undefined
            };
            exhibitionHallList(data).then((res) => {
                this.records = res.rows || [];
                this.pageCount = res.total || 0;
            });
        },
        handleSearch() {
            this.currentPage = 1;
            this.listQuery();
        },
        resetFilters() {
            this.filters = {
                hallType: "",
                monitorStatus: ""
            };
            this.currentPage = 1;
            this.listQuery();
        },
        handleCurrentChange(page) {
            this.currentPage = page;
            this.listQuery();
        },
        handleSizeChange(size) {
            this.pageSize = size;
            this.currentPage = 1;
            this.listQuery();
        },
        async ensureExhibitionRecords() {
            if (this.exhibitionRecords.length) {
                return;
            }
            this.exhibitionListLoading = true;
            try {
                const res = await exhibitionInfoList({ pageNum: 1, pageSize: 9999 });
                this.exhibitionRecords = normalizeExhibitionRows((res && res.rows) || []);
                if (!this.currentDialogExhibitionId && this.exhibitionRecords.length) {
                    this.currentDialogExhibitionId = this.exhibitionRecords[0].id;
                }
            } catch (error) {
                this.exhibitionRecords = [];
                this.$message.error("展览信息加载失败");
            } finally {
                this.exhibitionListLoading = false;
            }
        },
        syncCurrentExhibitionRow() {
            const row = this.exhibitionPageRows.find((item) => String(item.id) === String(this.currentDialogExhibitionId));
            if (this.$refs.exhibitionTable && row) {
                this.$refs.exhibitionTable.setCurrentRow(row);
            }
        },
        getExhibitionPageFirstRow(page = this.exhibitionPage, size = this.exhibitionPageSize) {
            const start = (page - 1) * size;
            return this.exhibitionRecords[start] || null;
        },
        async loadExhibitionDetailCollections(exhibitionId) {
            if (!exhibitionId) {
                this.currentExhibitionDetailCollections = [];
                this.lastLoadedExhibitionId = "";
                return [];
            }
            this.exhibitionDetailLoading = true;
            try {
                const res = await exhibitionInfoDetail({ id: exhibitionId });
                const detail = (res && res.data) || {};
                const rows = normalizeCollectionRows(detail.collectionList || []);
                this.currentExhibitionDetailCollections = rows;
                this.lastLoadedExhibitionId = String(exhibitionId);
                return rows;
            } catch (error) {
                this.currentExhibitionDetailCollections = [];
                this.$message.error("展览藏品加载失败");
                return [];
            } finally {
                this.exhibitionDetailLoading = false;
            }
        },
        async openExhibitionDialog() {
            await this.ensureExhibitionRecords();
            if (this.form.selectedExhibitionId) {
                this.currentDialogExhibitionId = this.form.selectedExhibitionId;
            } else if (!this.currentDialogExhibitionId && this.exhibitionRecords.length) {
                this.currentDialogExhibitionId = this.exhibitionRecords[0].id;
            }
            if (!this.currentDialogExhibitionId) {
                this.$message.warning("暂无可选展览信息");
                return;
            }
            const currentIndex = this.exhibitionRecords.findIndex((item) => String(item.id) === String(this.currentDialogExhibitionId));
            if (currentIndex >= 0) {
                this.exhibitionPage = Math.floor(currentIndex / this.exhibitionPageSize) + 1;
            } else {
                const firstRow = this.getExhibitionPageFirstRow(1, this.exhibitionPageSize);
                this.currentDialogExhibitionId = firstRow ? firstRow.id : "";
                this.exhibitionPage = 1;
            }
            this.exhibitionDialogVisible = true;
            this.$nextTick(() => {
                this.syncCurrentExhibitionRow();
            });
        },
        handleCurrentExhibitionChange(row) {
            if (!row || !row.id) {
                return;
            }
            this.currentDialogExhibitionId = row.id;
            if (String(this.lastLoadedExhibitionId) === String(row.id) && !this.exhibitionDetailLoading) {
                return;
            }
            this.loadExhibitionDetailCollections(row.id);
        },
        handleExhibitionPageChange(page) {
            this.exhibitionPage = page;
            const currentOnPage = this.exhibitionPageRows.some(
                (item) => String(item.id) === String(this.currentDialogExhibitionId)
            );
            if (!currentOnPage) {
                const firstRow = this.getExhibitionPageFirstRow(page, this.exhibitionPageSize);
                this.currentDialogExhibitionId = firstRow ? firstRow.id : "";
            }
            this.$nextTick(() => {
                this.syncCurrentExhibitionRow();
            });
        },
        handleExhibitionSizeChange(size) {
            this.exhibitionPageSize = size;
            const currentIndex = this.exhibitionRecords.findIndex((item) => String(item.id) === String(this.currentDialogExhibitionId));
            if (currentIndex >= 0) {
                this.exhibitionPage = Math.floor(currentIndex / this.exhibitionPageSize) + 1;
            } else {
                this.exhibitionPage = 1;
                const firstRow = this.getExhibitionPageFirstRow(1, this.exhibitionPageSize);
                this.currentDialogExhibitionId = firstRow ? firstRow.id : "";
            }
            this.$nextTick(() => {
                this.syncCurrentExhibitionRow();
            });
        },
        async confirmExhibitionSelection() {
            if (!this.currentDialogExhibitionId) {
                this.$message.warning("请先选择一条展览信息");
                return;
            }
            const matched = this.exhibitionRecords.find((item) => String(item.id) === String(this.currentDialogExhibitionId));
            this.form.selectedExhibitionId = this.currentDialogExhibitionId;
            this.form.selectedExhibitionName = matched ? matched.name : "";
            const rows = String(this.lastLoadedExhibitionId) === String(this.currentDialogExhibitionId)
                ? this.currentExhibitionDetailCollections
                : await this.loadExhibitionDetailCollections(this.currentDialogExhibitionId);
            this.selectedExhibitionCollections = rows.map((item) => ({ ...item }));
            this.exhibitionDialogVisible = false;
        },
        getPlanAttachmentBizld() {
            if (!this.editingId) {
                return "";
            }
            return String(this.form.hallCode || "").trim();
        },
        buildPlanUploadData() {
            const bizld = this.getPlanAttachmentBizld();
            return {
                bizType: EXHIBITION_PLAN_BIZ_TYPE,
                // bizld,
                bizId: bizld
            };
        },
        beforePlanUpload() {
            this.attachmentUploading = true;
            return true;
        },
        async loadPlanFiles(recordCode) {
            this.attachmentLoading = true;
            try {
                const bizld = recordCode || "";
                const res = await collectionFileList({
                    bizType: EXHIBITION_PLAN_BIZ_TYPE,
                    // bizld,
                    bizId: bizld
                });
                this.planFiles = normalizePlanFileRows((res && res.rows) || (res && res.data) || []);
            } catch (error) {
                this.planFiles = [];
            } finally {
                this.attachmentLoading = false;
            }
        },
        async handlePlanUploadSuccess(res) {
            this.attachmentUploading = false;
            if (!res || res.code !== 200) {
                this.$message.error((res && res.msg) || "展厅平面图上传失败");
                return;
            }
            this.$message.success((res && res.msg) || "展厅平面图上传成功");
            await this.loadPlanFiles(this.getPlanAttachmentBizld());
        },
        handlePlanUploadError() {
            this.attachmentUploading = false;
            this.$message.error("展厅平面图上传失败");
        },
        async previewPlanFile(row) {
            if (!row || !row.id) {
                this.$message.warning("附件不存在");
                return;
            }
            const previewWindow = window.open("", "_blank");
            try {
                const blob = await collectionFilePreview(row.id);
                const blobUrl = window.URL.createObjectURL(blob);
                if (previewWindow) {
                    previewWindow.location.href = blobUrl;
                } else {
                    window.open(blobUrl, "_blank");
                }
                setTimeout(() => {
                    window.URL.revokeObjectURL(blobUrl);
                }, 60000);
            } catch (error) {
                if (previewWindow) {
                    previewWindow.close();
                }
                this.$message.error("附件预览失败");
            }
        },
        removePlanFile(row) {
            if (!row || !row.id) {
                this.$message.warning("附件不存在");
                return;
            }
            this.$confirm("是否确认删除当前附件?", "提示", {
                confirmButtonText: "确认",
                cancelButtonText: "取消",
                type: "warning"
            })
                .then(() => collectionFileDelete({ fileIds: [row.id] }))
                .then(() => {
                    this.$message.success("附件已删除");
                    return this.loadPlanFiles(this.getPlanAttachmentBizld());
                })
                .catch(() => {});
        },
        fetchDetail(id) {
            return exhibitionHallDetail({ id }).then(async (res) => {
                const detail = res.data || {};
                this.editingId = detail.id || id;
                this.form = {
                    hallCode: detail.hallCode || "",
                    hallName: detail.hallName || "",
                    managerName: detail.managerName || "",
                    hallType: detail.hallType || "",
                    length: detail.length != null ? Number(detail.length) : null,
                    width: detail.width != null ? Number(detail.width) : null,
                    area: detail.area != null ? String(detail.area) : "",
                    location: detail.location || "",
                    detailLocation: detail.detailLocation || "",
                    selectedExhibitionId: detail.selectedExhibitionId || null,
                    selectedExhibitionName: detail.selectedExhibitionName || ""
                };
                const collectionRows = normalizeCollectionRows(detail.collectionList || []);
                this.hallCollections = this.form.selectedExhibitionId ? [] : collectionRows;
                this.selectedExhibitionCollections = this.form.selectedExhibitionId ? collectionRows : [];
                this.currentExhibitionName = detail.currentExhibitionName || "";
                this.currentExhibitionStatus = detail.currentExhibitionStatus || "空闲";
                await this.loadPlanFiles(String(detail.hallCode || "").trim());
                this.dialogVisible = true;
            });
        },
        openDialog(record) {
            if (record && record.id) {
                this.fetchDetail(record.id).catch(() => {
                    this.$message.error("获取展厅详情失败");
                });
                return;
            }
            this.editingId = "";
            this.form = createEmptyForm();
            this.hallCollections = [];
            this.selectedExhibitionCollections = [];
            this.currentExhibitionName = "";
            this.currentExhibitionStatus = "空闲";
            this.planFiles = [];
            this.currentDialogExhibitionId = "";
            this.currentExhibitionDetailCollections = [];
            this.dialogVisible = true;
            this.loadPlanFiles("");
            this.$nextTick(() => {
                if (this.$refs.exhibitionForm) {
                    this.$refs.exhibitionForm.clearValidate();
                }
            });
        },
        closeDialog() {
            this.dialogVisible = false;
        },
        handleDialogClosed() {
            this.editingId = "";
            this.form = createEmptyForm();
            this.hallCollections = [];
            this.selectedExhibitionCollections = [];
            this.currentExhibitionName = "";
            this.currentExhibitionStatus = "空闲";
            this.planFiles = [];
            this.attachmentLoading = false;
            this.attachmentUploading = false;
            this.exhibitionDialogVisible = false;
            this.exhibitionDetailLoading = false;
            this.currentDialogExhibitionId = "";
            this.lastLoadedExhibitionId = "";
            this.currentExhibitionDetailCollections = [];
            if (this.$refs.exhibitionForm) {
                this.$refs.exhibitionForm.clearValidate();
            }
        },
        validateForm() {
            return new Promise((resolve) => {
                if (!this.$refs.exhibitionForm) {
                    resolve(true);
                    return;
                }
                this.$refs.exhibitionForm.validate((valid) => {
                    resolve(valid);
                });
            });
        },
        async saveRecord() {
            const valid = await this.validateForm();
            if (!valid) {
                this.$message.warning("请先补全表单中的必填信息");
                return;
            }

            const payload = {
                hallCode: String(this.form.hallCode).trim(),
                hallName: this.form.hallName,
                managerName: this.form.managerName || "",
                hallType: this.form.hallType,
                length: Number(this.form.length),
                width: Number(this.form.width),
                area: Number(this.form.area || 0),
                location: this.form.location || "",
                detailLocation: this.form.detailLocation || "",
                selectedExhibitionId: this.form.selectedExhibitionId,
                selectedExhibitionName: this.currentSelectedExhibitionName || this.form.selectedExhibitionName || ""
            };

            const request = this.editingId
                ? exhibitionHallUpdate({ ...payload, id: this.editingId })
                : exhibitionHallSave(payload);

            await request;
            this.$message.success(this.editingId ? "展厅信息已更新" : "展厅信息已新增");
            this.dialogVisible = false;
            this.listQuery();
        },
        removeRecord(id) {
            this.$confirm("确定要删除该展厅吗？", "提示", {
                type: "warning"
            })
                .then(() => exhibitionHallDelete({ id }))
                .then(() => {
                    this.$message.success("展厅信息已删除");
                    this.listQuery();
                })
                .catch(() => {});
        },
        downloadCollections() {
            this.$message.success("已准备当前展厅藏品信息下载");
        }
    }
};
</script>

<style scoped>
.exhibition-page {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-height: 100%;
    padding: 18px 10px;
    background: #edf3fb;
}

.stat-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0;
    padding: 0 2px;
    color: #163963;
    font-size: 16px;
    font-weight: 700;
}

.stat-row span {
    margin-right: 24px;
}

.exhibition-filter-card,
.exhibition-table-card {
    border: 1px solid #d9e1ec;
    border-radius: 10px;
    background: #ffffff;
}

.exhibition-filter-card :deep(.el-card__body),
.exhibition-table-card :deep(.el-card__body) {
    padding: 12px 14px;
}

.exhibition-filter-form :deep(.el-form-item) {
    margin-bottom: 0;
}

.exhibition-filter-form :deep(.el-form-item__label) {
    color: #17365d;
    font-weight: 600;
}

.exhibition-filter-row {
    flex-wrap: nowrap;
    align-items: center;
}

.exhibition-filter-actions-col {
    margin-left: auto;
}

.exhibition-filter-actions {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 8px;
    height: 40px;
}

.full-width {
    width: 100%;
}

.amber-action {
    background: #f0a84a;
    border-color: #f0a84a;
    color: #fff;
}

.amber-action:hover,
.amber-action:focus {
    background: #d98c20;
    border-color: #d98c20;
    color: #fff;
}

.exhibition-table-wrap {
    overflow-x: auto;
}

.exhibition-table :deep(.el-table__header-wrapper th) {
    background: #f5f9ff;
    color: #395374;
    font-weight: 700;
}

.exhibition-table :deep(.el-table td),
.exhibition-table :deep(.el-table th) {
    padding: 10px 0;
}

.exhibition-table :deep(.el-table::before) {
    background: #dfe7f2;
}

.table-actions {
    display: flex;
    justify-content: center;
    gap: 10px;
}

.action-link {
    color: #31445e;
}

.action-link--danger {
    color: #f56c6c;
}

.exhibition-pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 16px;
}

.exhibition-form {
    display: flex;
    flex-direction: column;
    max-height: 76vh;
}

.exhibition-form__body {
    flex: 1;
    overflow-y: auto;
    padding: 8px 8px 0;
}

.exhibition-detail-form :deep(.el-form-item) {
    margin-bottom: 18px;
}

.exhibition-detail-form :deep(.el-form-item__label) {
    color: #4d5d73;
    white-space: nowrap;
}

.exhibition-detail-form :deep(.el-input__inner),
.exhibition-detail-form :deep(.el-select .el-input__inner) {
    height: 36px;
    line-height: 36px;
    border-radius: 4px;
}

.input-with-prefix {
    display: flex;
    align-items: center;
}

.prefix {
    flex: 0 0 50px;
    height: 36px;
    line-height: 34px;
    border: 1px solid #dcdfe6;
    border-right: 0;
    border-radius: 4px 0 0 4px;
    background: #f5f7fa;
    color: #606266;
    text-align: center;
}

.input-with-prefix :deep(.el-input) {
    flex: 1;
}

.input-with-prefix :deep(.el-input__inner) {
    border-radius: 0 4px 4px 0;
}

.size-input-group {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
}

.size-input-group__field {
    width: 120px;
}

.size-input-group .unit,
.size-input-group .divider {
    color: #667085;
}

.plan-upload-panel {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.plan-upload-panel__toolbar {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
}

.upload-tip {
    color: #8b95a7;
    font-size: 13px;
    line-height: 1.6;
}

.plan-file-list {
    min-height: 48px;
    padding-left: 0;
}

.plan-file-list__row {
    display: flex;
    align-items: center;
    gap: 16px;
    min-height: 28px;
    color: #5b6679;
}

.plan-file-list__name {
    max-width: 420px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.plan-file-list__action {
    padding: 0;
    color: #f0a84a;
}

.plan-file-list__action:hover,
.plan-file-list__action:focus {
    color: #d98c20;
}

.plan-file-list__action--danger {
    color: #ff5b57;
}

.plan-file-list__action--danger:hover,
.plan-file-list__action--danger:focus {
    color: #e44843;
}

.plan-file-list__empty {
    color: #9ba6b6;
    font-size: 13px;
    line-height: 28px;
}

.status-group {
    display: flex;
    align-items: flex-start;
    gap: 12px;
}

.status-tip {
    color: #7d8898;
    font-size: 13px;
    line-height: 1.8;
}

.status-tip p {
    margin: 0;
}

.detail-block {
    margin-top: 12px;
}

.detail-block__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;
}

.detail-block__label {
    color: #395374;
    font-size: 16px;
    font-weight: 700;
}

.detail-block__actions {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
}

.detail-source {
    color: #6a7f99;
    font-size: 13px;
}

.download-link {
    color: #f0a84a;
}

.download-link:hover,
.download-link:focus {
    color: #d98c20;
}

.exhibition-detail-table :deep(.el-table__header-wrapper th) {
    background: #fbf7f0;
    color: #5b4b39;
    font-weight: 700;
}

.exhibition-detail-table :deep(.el-table::before) {
    background: #e7ecf3;
}

.exhibition-form__footer {
    display: flex;
    justify-content: center;
    gap: 14px;
    padding: 22px 0 8px;
    border-top: 1px solid #eef2f7;
    margin-top: 16px;
}

.exhibition-modal :deep(.el-dialog) {
    border-radius: 12px;
    overflow: hidden;
}

.exhibition-modal :deep(.el-dialog__header) {
    padding: 18px 22px 14px;
    border-bottom: 1px solid #eef2f7;
}

.exhibition-modal :deep(.el-dialog__body) {
    padding: 0 18px 18px;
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

.dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}

.exhibition-source-dialog :deep(.el-dialog) {
    border-radius: 10px;
}

.exhibition-source-dialog :deep(.el-dialog__body) {
    padding-top: 14px;
}

@media (max-width: 1200px) {
    .stat-row {
        font-size: 15px;
    }
}

@media (max-width: 992px) {
    .exhibition-filter-row {
        flex-wrap: wrap;
    }

    .exhibition-filter-actions-col {
        margin-left: 0;
    }

    .exhibition-filter-actions {
        justify-content: flex-start;
    }

    .size-input-group__field {
        width: 100px;
    }

    .detail-block__header {
        flex-direction: column;
        align-items: flex-start;
    }
}

@media (max-width: 768px) {
    .exhibition-page {
        padding: 14px 8px;
    }

    .stat-row {
        gap: 8px 0;
        font-size: 14px;
    }

    .status-group,
    .plan-upload-panel__toolbar {
        flex-direction: column;
        align-items: flex-start;
    }

    .size-input-group {
        gap: 6px;
    }

    .plan-file-list__row {
        align-items: flex-start;
        flex-direction: column;
        gap: 4px;
    }
}
</style>
