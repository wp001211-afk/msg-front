<template>
    <div class="cabinets-page">
        <div class="cabinets-stat-bar">
            <span>监测点位总数: {{ statusSummary.total }}</span>
            <span>报警: {{ statusSummary.alert }}</span>
            <span>预警: {{ statusSummary.warning }}</span>
            <span>正常: {{ statusSummary.normal }}</span>
            <span>数据异常: {{ statusSummary.error }}</span>
        </div>

        <div shadow="never" class="cabinets-filter-card" style="padding-top: 15px;">
            <el-form :model="filters" class="cabinets-filter-form" label-width="78px" @submit.native.prevent>
                <el-row :gutter="16" type="flex" align="middle" class="cabinets-filter-row">
                    <el-col :xl="4" :lg="6" :md="12" :sm="12" :xs="24">
                        <el-form-item label="所属展厅">
                            <el-select v-model="filters.hallId" clearable placeholder="所属展厅" class="full-width">
                                <el-option v-for="hall in hallOptions" :key="hall.id" :label="hall.hallName"
                                    :value="hall.id" />
                            </el-select>
                        </el-form-item>
                    </el-col>

                    <el-col :xl="4" :lg="6" :md="12" :sm="12" :xs="24">
                        <el-form-item label="展柜类型">
                            <el-select v-model="filters.cabinetType" clearable placeholder="展柜类型" class="full-width">
                                <el-option v-for="item in cabinetTypes" :key="item" :label="item" :value="item" />
                            </el-select>
                        </el-form-item>
                    </el-col>

                    <el-col :xl="4" :lg="6" :md="12" :sm="12" :xs="24">
                        <el-form-item label="监测状态">
                            <el-select v-model="filters.monitorStatus" clearable placeholder="监测状态" class="full-width">
                                <el-option v-for="item in monitorStatuses" :key="item" :label="item" :value="item" />
                            </el-select>
                        </el-form-item>
                    </el-col>

                    <el-col :xl="4" :lg="6" :md="12" :sm="12" :xs="24">
                        <el-form-item label="功能类型">
                            <el-select v-model="filters.functionType" clearable placeholder="功能类型" class="full-width">
                                <el-option v-for="item in functionTypes" :key="item" :label="item" :value="item" />
                            </el-select>
                        </el-form-item>
                    </el-col>

                    <el-col :xl="8" :lg="24" :md="24" :sm="24" :xs="24" class="cabinets-filter-actions-col" style="margin-right: 20px;">
                        <div class="cabinets-filter-actions">
                            <el-button type="primary" class="amber-action" @click="handleSearch">查询</el-button>
                            <el-button @click="resetFilters">重置</el-button>
                            <el-button type="primary" class="ocean-action" icon="el-icon-plus"
                                @click="openDialog()">新增</el-button>
                        </div>
                    </el-col>
                </el-row>
            </el-form>
        </div>

        <el-card shadow="never" class="cabinets-table-card">
            <div class="cabinets-table-wrap">
                <el-table :data="records" row-key="id" class="cabinets-table" style="height: calc(100vh - 336px)"
                    empty-text="非常抱歉~没有符合条件的数据">
                    <el-table-column prop="cabinetCode" label="编号" min-width="120" show-overflow-tooltip />
                    <el-table-column prop="cabinetType" label="展柜类型" min-width="150" show-overflow-tooltip />
                    <el-table-column prop="volume" label="展柜大小（m³）" min-width="150" show-overflow-tooltip />
                    <el-table-column prop="functionType" label="展柜功能类型" min-width="170" show-overflow-tooltip />
                    <el-table-column prop="hallName" label="所属展厅" min-width="160" show-overflow-tooltip />

                    <el-table-column label="监测状态" min-width="120">
                        <template slot-scope="scope">
                            <span :class="['monitor-status-text', statusTextClass(scope.row.monitorStatus)]">
                                {{ scope.row.monitorStatus || "--" }}
                            </span>
                        </template>
                    </el-table-column>

                    <el-table-column label="实时监测数据" min-width="260" show-overflow-tooltip>
                        <template slot-scope="scope">
                            <span class="monitor-data-text">{{ scope.row.monitorRemark || scope.row.monitorData ||
                                "暂无数据" }}</span>
                        </template>
                    </el-table-column>

                    <el-table-column label="操作" width="140" align="center">
                        <template slot-scope="scope">
                            <div class="table-actions">
                                <el-button type="text" class="action-link" @click="openDialog(scope.row)">编辑</el-button>
                                <el-button type="text" class="action-link action-link--danger"
                                    @click="removeRecord(scope.row.id)">删除</el-button>
                            </div>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <div class="cabinets-pagination">
                <el-pagination :current-page="currentPage" :page-size="pageSize" :page-sizes="pageSizes"
                    :total="pageCount" background layout="total, prev, pager, next, sizes"
                    @current-change="handleCurrentChange" @size-change="handleSizeChange" />
            </div>
        </el-card>

        <el-dialog :visible.sync="dialogVisible" :title="editingId ? '编辑' : '新增'" width="1600px" top="18px"
            :close-on-click-modal="false" class="cabinet-modal" @closed="handleDialogClosed">
            <div class="cabinet-form">
                <div class="cabinet-form__body">
                    <el-form ref="cabinetForm" :model="form" :rules="formRules" label-width="128px"
                        class="cabinet-detail-form">
                        <el-row :gutter="28">
                            <el-col :span="24">
                                <div class="cabinet-code-row">
                                    <el-form-item label="展柜编号" prop="codeSuffix" class="cabinet-code-row__item">
                                        <div class="cabinet-code-input">
                                            <span class="cabinet-code-prefix">ZG</span>
                                            <el-input v-model.trim="form.codeSuffix" />
                                        </div>
                                    </el-form-item>
                                    <div class="cabinet-helper">编号为数字或数字与字母的组合，不能重复。建议：如可命名为001。</div>
                                </div>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="展柜所在位置" prop="hallId">
                                    <el-select v-model="form.hallId" placeholder="所属展厅" class="full-width">
                                        <el-option v-for="hall in hallOptions" :key="hall.id" :label="hall.hallName"
                                            :value="hall.id" />
                                    </el-select>
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="具体位置描述">
                                    <el-input v-model.trim="form.locationDesc" placeholder="具体位置描述" />
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="展柜类型" prop="cabinetType">
                                    <el-select v-model="form.cabinetType" placeholder="请选择展柜类型" class="full-width">
                                        <el-option v-for="item in cabinetTypes" :key="item" :label="item"
                                            :value="item" />
                                    </el-select>
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="展柜大小（m）">
                                    <div class="volume-inputs">
                                        <el-input-number v-model="form.length" :min="0" :precision="2" :controls="false"
                                            class="volume-inputs__field" />
                                        <span class="measure-suffix">m</span>
                                        <span class="volume-operator">x</span>
                                        <el-input-number v-model="form.width" :min="0" :precision="2" :controls="false"
                                            class="volume-inputs__field" />
                                        <span class="measure-suffix">m</span>
                                        <span class="volume-operator">x</span>
                                        <el-input-number v-model="form.height" :min="0" :precision="2" :controls="false"
                                            class="volume-inputs__field" />
                                        <span class="measure-suffix">m</span>
                                        <el-input :value="volumeText" placeholder="体积" disabled
                                            class="volume-inputs__field" />
                                        <span class="volume-unit">m³（立方米）</span>
                                    </div>
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="展柜功能类型">
                                    <el-select v-model="form.functionType" placeholder="请选择展柜功能类型" class="full-width">
                                        <el-option v-for="item in functionTypes" :key="item" :label="item"
                                            :value="item" />
                                    </el-select>
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="控制内容">
                                    <el-input v-model.trim="form.controlContent"
                                        placeholder="若含控制设备，请描述具体控制内容，如：恒温恒湿" />
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="展柜厂商">
                                    <el-input v-model.trim="form.vendor" />
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="展柜型号">
                                    <el-input v-model.trim="form.model" />
                                </el-form-item>
                            </el-col>

                            <el-col :xl="8" :lg="8" :md="24">
                                <el-form-item label="厂商电话">
                                    <el-input v-model.trim="form.vendorPhone" />
                                </el-form-item>
                            </el-col>

                            <el-col :xl="8" :lg="8" :md="24">
                                <el-form-item label="厂商联系人">
                                    <el-input v-model.trim="form.contactPerson" />
                                </el-form-item>
                            </el-col>

                            <el-col :xl="8" :lg="8" :md="24">
                                <el-form-item label="联系人电话">
                                    <el-input v-model.trim="form.contactPhone" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                    </el-form>

                    <div class="cabinet-detail-block">
                        <div class="cabinet-detail-block__header">
                            <div class="cabinet-detail-block__label">柜内藏品信息：</div>
                            <el-button type="text" class="download-link"
                                @click="downloadCabinetCollections">下载当前展柜藏品信息</el-button>
                        </div>
                        <el-table :data="currentCollections" border size="small" row-key="collectionCode"
                            class="cabinet-detail-table" empty-text="暂无藏品列表">
                            <el-table-column prop="cabinetCode" label="展柜编号" min-width="150" show-overflow-tooltip />
                            <el-table-column prop="ownership" label="藏品归属" min-width="150" show-overflow-tooltip />
                            <el-table-column prop="collectionAlias" label="藏品别名名称" min-width="170"
                                show-overflow-tooltip />
                            <el-table-column prop="collectionCode" label="藏品编号" min-width="160" show-overflow-tooltip />
                            <el-table-column prop="collectionName" label="藏品名称" min-width="180" show-overflow-tooltip />
                        </el-table>
                    </div>
                </div>

                <div class="cabinet-form__footer">
                    <el-button type="primary" class="amber-action" @click="saveRecord">保存</el-button>
                    <el-button @click="closeDialog">取消</el-button>
                </div>
            </div>
        </el-dialog>
    </div>
</template>

<script>
import {
    exhibitionHallList,
    exhibitionCabinetList,
    exhibitionCabinetDetail,
    exhibitionCabinetSave,
    exhibitionCabinetUpdate,
    exhibitionCabinetDelete
} from "@/api/yewu/sumapi";

const cabinetTypes = ["独立柜", "通柜", "恒温柜", "密封柜", "壁柜"];
const functionTypes = ["常规陈列", "恒温恒湿", "低照度展示", "文献保护", "多媒体互动"];
const monitorStatuses = ["报警", "预警", "正常", "数据异常"];

const createEmptyForm = () => ({
    codeSuffix: "",
    hallId: "",
    locationDesc: "",
    cabinetType: "",
    functionType: "",
    length: null,
    width: null,
    height: null,
    controlContent: "",
    vendor: "",
    model: "",
    vendorPhone: "",
    contactPerson: "",
    contactPhone: "",
    monitorStatus: "正常",
    monitorRemark: ""
});

export default {
    name: "CabinetManagement",
    data() {
        return {
            hallOptions: [],
            cabinetTypes,
            functionTypes,
            monitorStatuses,
            filters: {
                hallId: "",
                cabinetType: "",
                monitorStatus: "",
                functionType: ""
            },
            records: [],
            dialogVisible: false,
            editingId: "",
            form: createEmptyForm(),
            currentCollections: [],
            pageSize: 50,
            pageSizes: [10, 20, 50],
            currentPage: 1,
            pageCount: 0,
            formRules: {
                codeSuffix: [{ required: true, message: "请填写展柜编号。", trigger: "blur" }],
                hallId: [{ required: true, message: "请选择所属展厅。", trigger: "change" }],
                cabinetType: [{ required: true, message: "请选择展柜类型。", trigger: "change" }]
            }
        };
    },
    computed: {
        statusSummary() {
            const summary = { total: this.records.length, alert: 0, warning: 0, normal: 0, error: 0 };
            this.records.forEach((item) => {
                if (item.monitorStatus === "报警") summary.alert += 1;
                if (item.monitorStatus === "预警") summary.warning += 1;
                if (item.monitorStatus === "正常") summary.normal += 1;
                if (item.monitorStatus === "数据异常") summary.error += 1;
            });
            return summary;
        },
        volumeText() {
            const { length, width, height } = this.form;
            if (length === null || width === null || height === null || length === "" || width === "" || height === "") {
                return "";
            }
            return (Number(length) * Number(width) * Number(height)).toFixed(2);
        }
    },
    mounted() {
        this.loadHallOptions();
        this.listQuery();
    },
    methods: {
        statusTextClass(status) {
            if (status === "报警") return "is-alert";
            if (status === "预警") return "is-warning";
            if (status === "正常") return "is-normal";
            return "is-error";
        },
        fullCabinetCode(suffix) {
            return suffix ? `ZG${String(suffix).trim()}` : "";
        },
        listQuery() {
            const data = {
                pageNum: this.currentPage,
                pageSize: this.pageSize,
                hallId: this.filters.hallId || undefined,
                cabinetType: this.filters.cabinetType || undefined,
                monitorStatus: this.filters.monitorStatus || undefined,
                functionType: this.filters.functionType || undefined
            };
            exhibitionCabinetList(data).then((res) => {
                this.records = (res.rows || []).map((item) => ({
                    ...item,
                    monitorData: item.monitorRemark || item.controlContent || "暂无数据"
                }));
                this.pageCount = res.total || 0;
            });
        },
        loadHallOptions() {
            exhibitionHallList({ pageNum: 1, pageSize: 1000 }).then((res) => {
                this.hallOptions = res.rows || [];
            });
        },
        handleSearch() {
            this.currentPage = 1;
            this.listQuery();
        },
        resetFilters() {
            this.filters = {
                hallId: "",
                cabinetType: "",
                monitorStatus: "",
                functionType: ""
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
        openDialog(record) {
            if (record && record.id) {
                exhibitionCabinetDetail({ id: record.id })
                    .then((res) => {
                        const detail = res.data || {};
                        this.editingId = detail.id || record.id;
                        this.form = {
                            codeSuffix: String(detail.cabinetCode || "").replace(/^ZG/i, ""),
                            hallId: detail.hallId || "",
                            locationDesc: detail.locationDesc || "",
                            cabinetType: detail.cabinetType || "",
                            functionType: detail.functionType || "",
                            length: detail.length != null ? Number(detail.length) : null,
                            width: detail.width != null ? Number(detail.width) : null,
                            height: detail.height != null ? Number(detail.height) : null,
                            controlContent: detail.controlContent || "",
                            vendor: detail.vendor || "",
                            model: detail.model || "",
                            vendorPhone: detail.vendorPhone || "",
                            contactPerson: detail.contactPerson || "",
                            contactPhone: detail.contactPhone || "",
                            monitorStatus: detail.monitorStatus || "正常",
                            monitorRemark: detail.monitorRemark || ""
                        };
                        this.currentCollections = detail.collectionList || [];
                        this.dialogVisible = true;
                    })
                    .catch(() => {
                        this.$message.error("获取展柜详情失败");
                    });
                return;
            }
            this.editingId = "";
            this.form = createEmptyForm();
            this.currentCollections = [];
            this.dialogVisible = true;
            this.$nextTick(() => {
                if (this.$refs.cabinetForm) {
                    this.$refs.cabinetForm.clearValidate();
                }
            });
        },
        closeDialog() {
            this.dialogVisible = false;
        },
        handleDialogClosed() {
            this.editingId = "";
            this.form = createEmptyForm();
            this.currentCollections = [];
            if (this.$refs.cabinetForm) {
                this.$refs.cabinetForm.clearValidate();
            }
        },
        async validateForm() {
            const valid = await new Promise((resolve) => {
                if (!this.$refs.cabinetForm) {
                    resolve(true);
                    return;
                }
                this.$refs.cabinetForm.validate((result) => resolve(result));
            });
            if (!valid) {
                return false;
            }
            if (this.form.length === null || this.form.width === null || this.form.height === null) {
                this.$message.warning("请填写完整的展柜尺寸。");
                return false;
            }
            const code = this.fullCabinetCode(this.form.codeSuffix);
            if (this.records.some((item) => item.id !== this.editingId && item.cabinetCode === code)) {
                this.$message.error("展柜编号不能重复。");
                return false;
            }
            return true;
        },
        async saveRecord() {
            const valid = await this.validateForm();
            if (!valid) {
                return;
            }
            const payload = {
                cabinetCode: this.fullCabinetCode(this.form.codeSuffix),
                hallId: this.form.hallId,
                locationDesc: this.form.locationDesc,
                cabinetType: this.form.cabinetType,
                functionType: this.form.functionType || "常规陈列",
                length: Number(this.form.length),
                width: Number(this.form.width),
                height: Number(this.form.height),
                volume: this.volumeText,
                controlContent: this.form.controlContent,
                vendor: this.form.vendor,
                model: this.form.model,
                vendorPhone: this.form.vendorPhone,
                contactPerson: this.form.contactPerson,
                contactPhone: this.form.contactPhone,
                monitorStatus: this.form.monitorStatus || "正常",
                monitorRemark: this.form.monitorRemark || this.form.controlContent || ""
            };
            const request = this.editingId
                ? exhibitionCabinetUpdate({ ...payload, id: this.editingId })
                : exhibitionCabinetSave(payload);
            request.then(() => {
                this.$message.success(this.editingId ? "展柜信息已更新。" : "展柜信息已新增。");
                this.dialogVisible = false;
                this.listQuery();
            });
        },
        removeRecord(id) {
            this.$confirm("确定要删除该展柜吗？", "提示", {
                type: "warning"
            })
                .then(() => exhibitionCabinetDelete({ id }))
                .then(() => {
                    this.$message.success("展柜信息已删除。");
                    this.listQuery();
                })
                .catch(() => { });
        },
        downloadCabinetCollections() {
            this.$message.success("已准备当前展柜藏品信息下载。");
        }
    }
};
</script>

<style scoped>
.cabinets-page {
    min-height: 100%;
    padding: 18px 10px;
    background: #edf3fb;
}

.cabinets-stat-bar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0;
    padding: 0 2px 10px;
    color: #163963;
    font-size: 16px;
    font-weight: 700;
}

.cabinets-stat-bar span {
    margin-right: 24px;
}

.cabinets-filter-card,
.cabinets-table-card {
    margin-bottom: 12px;
    border: 1px solid #d9e1ec;
    border-radius: 12px;
    background: #fff;
}

.cabinets-filter-card :deep(.el-card__body),
.cabinets-table-card :deep(.el-card__body) {
    padding: 12px 14px;
}

.cabinets-filter-form :deep(.el-form-item) {
    margin-bottom: 0;
}

.cabinets-filter-form :deep(.el-form-item__label) {
    color: #17365d;
    font-weight: 600;
}

.cabinets-filter-row {
    flex-wrap: nowrap;
    align-items: center;
}

.cabinets-filter-actions-col {
    margin-left: auto;
}

.cabinets-filter-actions {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 10px;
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
    background: #da8e1d;
    border-color: #da8e1d;
    color: #fff;
}

.ocean-action {
    background: #4c9dff;
    border-color: #4c9dff;
    color: #fff;
}

.ocean-action:hover,
.ocean-action:focus {
    background: #2f87ff;
    border-color: #2f87ff;
    color: #fff;
}

.cabinets-table-wrap {
    overflow-x: auto;
}

.cabinets-table :deep(.el-table__header-wrapper th) {
    background: #f6f9fe;
    color: #395374;
    font-weight: 700;
}

.cabinets-table :deep(.el-table td),
.cabinets-table :deep(.el-table th) {
    padding: 10px 0;
}

.cabinets-table :deep(.el-table::before) {
    background: #dfe7f2;
}

.monitor-status-text {
    font-weight: 600;
}

.monitor-status-text.is-alert {
    color: #f56c6c;
}

.monitor-status-text.is-warning {
    color: #e6a23c;
}

.monitor-status-text.is-normal {
    color: #67c23a;
}

.monitor-status-text.is-error {
    color: #909399;
}

.monitor-data-text {
    color: #536b8c;
    line-height: 1.6;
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

.cabinets-pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 14px;
}

.cabinet-form {
    display: flex;
    flex-direction: column;
    max-height: 78vh;
}

.cabinet-form__body {
    flex: 1;
    overflow-y: auto;
    padding: 8px 8px 0;
}

.cabinet-detail-form :deep(.el-form-item) {
    margin-bottom: 18px;
}

.cabinet-detail-form :deep(.el-form-item__label) {
    color: #4d5d73;
    white-space: nowrap;
}

.cabinet-detail-form :deep(.el-input__inner),
.cabinet-detail-form :deep(.el-select .el-input__inner),
.cabinet-detail-form :deep(.el-input-number),
.cabinet-detail-form :deep(.el-input-number .el-input__inner) {
    height: 36px;
    line-height: 36px;
}

.cabinet-code-row {
    display: grid;
    grid-template-columns: 560px minmax(0, 1fr);
    align-items: center;
    gap: 20px;
}

.cabinet-code-row__item {
    margin-bottom: 0 !important;
}

.cabinet-code-input {
    display: grid;
    grid-template-columns: 58px minmax(0, 1fr);
}

.cabinet-code-prefix {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 36px;
    border: 1px solid #d9dee8;
    border-right: 0;
    border-radius: 6px 0 0 6px;
    background: #f7f9fc;
    color: #748399;
    font-weight: 700;
}

.cabinet-code-input :deep(.el-input__inner) {
    border-radius: 0 6px 6px 0;
}

.cabinet-helper {
    color: #97a1b1;
    font-size: 13px;
    line-height: 1.6;
}

.volume-inputs {
    display: grid;
    grid-template-columns: 108px 18px 16px 108px 18px 16px 108px 18px 108px auto;
    align-items: center;
    gap: 8px;
}

.volume-inputs__field {
    width: 100%;
}

.measure-suffix,
.volume-operator,
.volume-unit {
    color: #7d8a9f;
    font-size: 13px;
}

.cabinet-detail-block {
    margin-top: 8px;
}

.cabinet-detail-block__header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 10px;
}

.cabinet-detail-block__label {
    font-size: 15px;
    font-weight: 700;
    color: #31445e;
}

.download-link {
    padding: 0;
    color: #f0a84a;
}

.download-link:hover,
.download-link:focus {
    color: #d98c20;
}

.cabinet-detail-table :deep(.el-table__header-wrapper th) {
    background: #fbf7f0;
    color: #5b4b39;
    font-weight: 700;
}

.cabinet-detail-table :deep(.el-table::before) {
    background: #e7ecf3;
}

.cabinet-form__footer {
    display: flex;
    justify-content: center;
    gap: 14px;
    padding: 20px 0 8px;
    border-top: 1px solid #eef2f7;
    margin-top: 14px;
}

.cabinet-modal :deep(.el-dialog) {
    border-radius: 12px;
    overflow: hidden;
}

.cabinet-modal :deep(.el-dialog__header) {
    padding: 18px 22px 14px;
    border-bottom: 1px solid #eef2f7;
}

.cabinet-modal :deep(.el-dialog__body) {
    padding: 18px 20px 20px;
}

@media (max-width: 1600px) {
    .cabinets-filter-row {
        flex-wrap: wrap;
    }

    .cabinets-filter-actions-col {
        margin-left: 0;
    }

    .cabinets-filter-actions {
        justify-content: flex-start;
        margin-top: 4px;
    }

    .cabinet-code-row {
        grid-template-columns: minmax(0, 1fr);
    }

    .volume-inputs {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 992px) {
    .cabinets-page {
        padding: 16px 10px;
    }

    .cabinets-stat-bar {
        font-size: 14px;
    }
}
</style>
