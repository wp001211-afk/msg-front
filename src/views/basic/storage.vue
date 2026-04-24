<template>
    <div class="storage-page">
        <div class="storage-stat-bar">
            <span>库房总数: {{ statusSummary.total }}</span>
            <span>报警: {{ statusSummary.alert }}</span>
            <span>预警: {{ statusSummary.warning }}</span>
            <span>正常: {{ statusSummary.normal }}</span>
            <span>数据异常: {{ statusSummary.error }}</span>
        </div>

        <el-card shadow="never" class="storage-filter-card">
            <el-form :model="filters" class="storage-filter-form" label-width="78px" @submit.native.prevent>
                <el-row :gutter="16" type="flex" align="middle" class="storage-filter-row">
                    <el-col :xl="4" :lg="6" :md="12" :sm="12" :xs="24">
                        <el-form-item label="库房类型">
                            <el-select v-model="filters.roomType" clearable placeholder="库房类型" class="full-width">
                                <el-option v-for="item in roomTypes" :key="item" :label="item" :value="item" />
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

                    <el-col :xl="16" :lg="12" :md="24" :sm="24" :xs="24" class="storage-filter-actions-col">
                        <div class="storage-filter-actions">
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

        <el-card shadow="never" class="storage-table-card">
            <div class="storage-table-wrap">
                <el-table
                    :data="records"
                    row-key="id"
                    class="storage-table"
                    style="height: calc(100vh - 336px)"
                    empty-text="暂无相关库房信息"
                >
                    <el-table-column prop="code" label="编号" min-width="130" show-overflow-tooltip />
                    <el-table-column prop="name" label="库房名称" min-width="170" show-overflow-tooltip />
                    <el-table-column prop="roomType" label="库房类型" min-width="170" show-overflow-tooltip />
                    <el-table-column prop="locationDetail" label="库房所在位置" min-width="180" show-overflow-tooltip />

                    <el-table-column label="监测状态" min-width="120">
                        <template slot-scope="scope">
                            <span :class="['monitor-status-text', statusTextClass(scope.row.monitorStatus)]">
                                {{ scope.row.monitorStatus || "--" }}
                            </span>
                        </template>
                    </el-table-column>

                    <el-table-column prop="monitorData" label="实时监测数据" min-width="220" show-overflow-tooltip />
                    <el-table-column prop="collectionStats" label="藏品存放统计" min-width="220" show-overflow-tooltip />
                    <el-table-column prop="utilization" label="库房使用率" min-width="140" show-overflow-tooltip />

                    <el-table-column label="操作" width="190" align="center">
                        <template slot-scope="scope">
                            <div class="table-actions">
                                <el-button type="text" class="action-link" @click="openDialog(scope.row, true)">查看</el-button>
                                <el-button type="text" class="action-link" @click="openDialog(scope.row)">修改</el-button>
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

            <div class="storage-pagination">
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
            :title="viewOnly ? '查看' : (editingId ? '修改' : '新增')"
            width="1500px"
            top="18px"
            :close-on-click-modal="false"
            class="storage-modal"
            @closed="handleDialogClosed"
        >
            <div class="storage-form">
                <div class="storage-form__body">
                    <el-form
                        ref="storageForm"
                        :model="form"
                        :rules="formRules"
                        label-width="126px"
                        class="storage-detail-form"
                        :disabled="viewOnly"
                    >
                        <el-row :gutter="28">
                            <el-col :span="24">
                                <div class="storage-code-row">
                                    <el-form-item label="库房编码" prop="codeSuffix" class="storage-code-row__item">
                                        <div class="storage-code-input">
                                            <span class="storage-code-prefix">KF</span>
                                            <el-input v-model.trim="form.codeSuffix" />
                                        </div>
                                    </el-form-item>
                                    <div class="storage-helper">
                                        仅支持数字、字母组合，不允许重复，示例：001
                                    </div>
                                </div>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="库房名称" prop="name">
                                    <el-input v-model.trim="form.name" placeholder="请输入库房名称" />
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="库房负责人">
                                    <el-select v-model="form.owner" clearable placeholder="请选择库房负责人" class="full-width">
                                        <el-option v-for="item in ownerOptions" :key="item" :label="item" :value="item" />
                                    </el-select>
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="库房类型">
                                    <el-select v-model="form.roomType" clearable placeholder="请选择库房类型" class="full-width">
                                        <el-option v-for="item in roomTypes" :key="item" :label="item" :value="item" />
                                    </el-select>
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="货架类型" prop="rackType">
                                    <el-select v-model="form.rackType" clearable placeholder="请选择货架类型" class="full-width">
                                        <el-option v-for="item in rackTypes" :key="item" :label="item" :value="item" />
                                    </el-select>
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="库房面积">
                                    <div class="area-inputs">
                                        <el-input-number
                                            v-model="form.length"
                                            :min="0"
                                            :precision="2"
                                            :controls="false"
                                            class="area-inputs__field"
                                        />
                                        <span class="measure-suffix">m</span>
                                        <span class="area-operator">x</span>
                                        <el-input-number
                                            v-model="form.width"
                                            :min="0"
                                            :precision="2"
                                            :controls="false"
                                            class="area-inputs__field"
                                        />
                                        <span class="measure-suffix">m</span>
                                        <el-input :value="areaText" placeholder="面积" disabled class="area-inputs__field" />
                                        <span class="area-unit">m²(自动计算)</span>
                                    </div>
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="库房位置">
                                    <el-row :gutter="12">
                                        <el-col :span="10">
                                            <el-select
                                                v-model="form.location"
                                                clearable
                                                placeholder="请选择库房位置"
                                                class="full-width"
                                            >
                                                <el-option
                                                    v-for="item in locationOptions"
                                                    :key="item"
                                                    :label="item"
                                                    :value="item"
                                                />
                                            </el-select>
                                        </el-col>
                                        <el-col :span="14">
                                            <el-input v-model.trim="form.locationDetail" placeholder="详细位置" />
                                        </el-col>
                                    </el-row>
                                </el-form-item>
                            </el-col>

                            <el-col :span="24">
                                <el-form-item label="库房平面图">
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
                                                :disabled="viewOnly"
                                                class="plan-upload"
                                            >
                                                <el-button
                                                    v-if="!viewOnly"
                                                    type="primary"
                                                    class="amber-action"
                                                    :loading="attachmentUploading"
                                                >
                                                    上传附件
                                                </el-button>
                                            </el-upload>
                                            <span class="upload-tip">
                                                您可以上传多张图片，若您开通了监测预警与评估子系统，请务必及时补充库房平面图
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
                                                        v-if="!viewOnly"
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
                        </el-row>
                    </el-form>

                    <div class="storage-detail-block">
                        <div class="storage-detail-block__header">
                            <div class="storage-detail-block__label">库房藏品</div>
                            <el-button type="text" class="download-link" @click="downloadCollections">
                                导出当前库房藏品信息
                            </el-button>
                        </div>
                        <el-table
                            :data="currentCollections"
                            border
                            size="small"
                            row-key="id"
                            class="storage-detail-table"
                            empty-text="暂无藏品列表"
                        >
                            <el-table-column prop="collectionAlias" label="藏品别名" min-width="180" show-overflow-tooltip />
                            <el-table-column prop="collectionCode" label="藏品编码" min-width="160" show-overflow-tooltip />
                            <el-table-column prop="collectionName" label="藏品名称" min-width="170" show-overflow-tooltip />
                            <el-table-column prop="category" label="藏品类别" min-width="130" show-overflow-tooltip />
                            <el-table-column prop="level" label="藏品等级" min-width="120" show-overflow-tooltip />
                            <el-table-column prop="cabinet" label="所在货架" min-width="120" show-overflow-tooltip />
                            <el-table-column prop="shelf" label="层位" min-width="100" show-overflow-tooltip />
                        </el-table>
                    </div>
                </div>

                <div class="storage-form__footer">
                    <el-button v-if="!viewOnly" type="primary" class="amber-action" @click="saveRecord">保存</el-button>
                    <el-button @click="closeDialog">{{ viewOnly ? "关闭" : "取消" }}</el-button>
                </div>
            </div>
        </el-dialog>
    </div>
</template>

<script>
import {
    warehouseList,
    warehouseDetail,
    warehouseSave,
    warehouseUpdate,
    warehouseDelete,
    collectionFileList,
    collectionFilePreview,
    collectionFileDelete
} from "@/api/yewu/sumapi";
import { getToken } from "@/utils/auth";

const roomTypes = ["固定库房", "恒温恒湿库房", "低温库房", "珍贵文物库房"];
const rackTypes = ["固定货架", "移动密集架", "全自动货架", "恒温恒湿架"];
const monitorStatuses = ["未监测", "正常", "预警", "报警", "数据异常"];
const ownerOptions = ["张三", "李四", "王五", "赵六", "钱七"];
const locationOptions = ["一楼东区", "一楼西区", "二楼北区", "三楼南区", "负一楼库区"];
const STORAGE_PLAN_BIZ_TYPE = "jckf";

const collectionMap = {
    KF001: [
        {
            id: "1",
            collectionAlias: "ZP001-山水画卷",
            collectionCode: "CP-10021",
            collectionName: "山水画卷",
            category: "书画",
            level: "一级",
            cabinet: "A-01",
            shelf: "1层"
        },
        {
            id: "2",
            collectionAlias: "ZP002-青铜器",
            collectionCode: "CP-10022",
            collectionName: "青铜器",
            category: "金属",
            level: "二级",
            cabinet: "A-02",
            shelf: "2层"
        }
    ],
    KF002: [
        {
            id: "3",
            collectionAlias: "ZP010-陶瓷器皿",
            collectionCode: "CP-12031",
            collectionName: "陶瓷器皿",
            category: "陶瓷",
            level: "一级",
            cabinet: "B-09",
            shelf: "4层"
        }
    ],
    KF003: []
};

const createEmptyForm = () => ({
    codeSuffix: "",
    name: "",
    owner: "",
    roomType: "",
    rackType: "",
    length: null,
    width: null,
    location: "",
    locationDetail: ""
});

function normalizePlanFileRows(rows) {
    return (rows || []).map((item, index) => ({
        id: item.id || item.fileId || item.uid || `${item.fileName || "file"}-${index}`,
        fileName: item.fileName || "",
        fileUrl: item.fileUrl || item.url || ""
    }));
}

export default {
    name: "StorageCabinetManagement",
    data() {
        return {
            roomTypes,
            rackTypes,
            monitorStatuses,
            ownerOptions,
            locationOptions,
            filters: {
                roomType: "",
                monitorStatus: ""
            },
            records: [],
            dialogVisible: false,
            editingId: "",
            viewOnly: false,
            form: createEmptyForm(),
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
                codeSuffix: [{ required: true, message: "请填写库房编码", trigger: "blur" }],
                name: [{ required: true, message: "请填写库房名称", trigger: "blur" }],
                rackType: [{ required: true, message: "请选择货架类型", trigger: "change" }]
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
        currentCollections() {
            const code = this.fullCode(this.form.codeSuffix);
            return collectionMap[code] || [];
        },
        areaText() {
            if (this.form.length === null || this.form.width === null || this.form.length === "" || this.form.width === "") {
                return "";
            }
            return (Number(this.form.length) * Number(this.form.width)).toFixed(2);
        }
    },
    mounted() {
        this.listQuery();
    },
    methods: {
        statusTextClass(status) {
            if (status === "报警") return "is-alert";
            if (status === "预警") return "is-warning";
            if (status === "正常") return "is-normal";
            return "is-error";
        },
        fullCode(suffix) {
            return suffix ? `KF${String(suffix).trim()}` : "";
        },
        async listQuery() {
            const data = {
                pageNum: this.currentPage,
                pageSize: this.pageSize,
                roomType: this.filters.roomType || undefined,
                monitorStatus: this.filters.monitorStatus || undefined
            };
            const res = await warehouseList(data);
            this.records = res.rows || [];
            this.pageCount = res.total || 0;
        },
        handleSearch() {
            this.currentPage = 1;
            this.listQuery();
        },
        resetFilters() {
            this.filters = {
                roomType: "",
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
        getPlanAttachmentBizld() {
            if (!this.editingId) {
                return "";
            }
            return this.fullCode(this.form.codeSuffix);
        },
        buildPlanUploadData() {
            const bizld = this.getPlanAttachmentBizld();
            return {
                bizType: STORAGE_PLAN_BIZ_TYPE,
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
                    bizType: STORAGE_PLAN_BIZ_TYPE,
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
                this.$message.error((res && res.msg) || "库房平面图上传失败");
                return;
            }
            this.$message.success((res && res.msg) || "库房平面图上传成功");
            await this.loadPlanFiles(this.getPlanAttachmentBizld());
        },
        handlePlanUploadError() {
            this.attachmentUploading = false;
            this.$message.error("库房平面图上传失败");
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
        async fetchDetail(id, viewOnly = false) {
            const res = await warehouseDetail({ id });
            const detail = res.data || {};
            const code = String(detail.code || "");
            this.editingId = detail.id || id;
            this.viewOnly = viewOnly;
            this.form = {
                codeSuffix: code.replace(/^KF/i, ""),
                name: detail.name || "",
                owner: detail.owner || "",
                roomType: detail.roomType || "",
                rackType: detail.rackType || "",
                length: detail.length != null ? Number(detail.length) : null,
                width: detail.width != null ? Number(detail.width) : null,
                location: detail.location || "",
                locationDetail: detail.locationDetail || ""
            };
            await this.loadPlanFiles(code);
            this.dialogVisible = true;
        },
        openDialog(record, viewOnly = false) {
            if (record && record.id) {
                this.fetchDetail(record.id, viewOnly).catch(() => {
                    this.$message.error("获取库房详情失败");
                });
                return;
            }
            this.editingId = "";
            this.viewOnly = false;
            this.form = createEmptyForm();
            this.planFiles = [];
            this.dialogVisible = true;
            this.loadPlanFiles("");
            this.$nextTick(() => {
                if (this.$refs.storageForm) {
                    this.$refs.storageForm.clearValidate();
                }
            });
        },
        closeDialog() {
            this.dialogVisible = false;
        },
        handleDialogClosed() {
            this.editingId = "";
            this.viewOnly = false;
            this.form = createEmptyForm();
            this.planFiles = [];
            this.attachmentLoading = false;
            this.attachmentUploading = false;
            if (this.$refs.storageForm) {
                this.$refs.storageForm.clearValidate();
            }
        },
        async validateForm() {
            const valid = await new Promise((resolve) => {
                if (!this.$refs.storageForm) {
                    resolve(true);
                    return;
                }
                this.$refs.storageForm.validate((result) => resolve(result));
            });
            if (!valid) {
                return false;
            }
            const code = this.fullCode(this.form.codeSuffix);
            if (this.records.some((item) => item.id !== this.editingId && item.code === code)) {
                this.$message.error("库房编码不允许重复");
                return false;
            }
            return true;
        },
        async saveRecord() {
            if (this.viewOnly) {
                this.closeDialog();
                return;
            }

            const valid = await this.validateForm();
            if (!valid) {
                return;
            }

            const payload = {
                code: this.fullCode(this.form.codeSuffix),
                name: this.form.name,
                owner: this.form.owner || "",
                roomType: this.form.roomType || "固定库房",
                rackType: this.form.rackType,
                length: Number(this.form.length || 0),
                width: Number(this.form.width || 0),
                area: this.areaText,
                location: this.form.location || "",
                locationDetail: this.form.locationDetail || "",
                monitorStatus: "未监测",
                monitorData: "",
                collectionStats: `${this.currentCollections.length}件已存，可容纳0件`,
                utilization: "未统计"
            };

            const request = this.editingId
                ? warehouseUpdate({ ...payload, id: this.editingId })
                : warehouseSave(payload);

            await request;
            this.$message.success(this.editingId ? "库房信息已修改" : "库房信息已新增");
            this.dialogVisible = false;
            this.listQuery();
        },
        removeRecord(id) {
            this.$confirm("是否确认删除当前库房?", "提示", {
                confirmButtonText: "确认",
                cancelButtonText: "取消",
                type: "warning"
            })
                .then(() => warehouseDelete({ ids: [id] }))
                .then(() => {
                    this.$message.success("删除成功");
                    this.listQuery();
                })
                .catch(() => {});
        },
        downloadCollections() {
            this.$message.success("正在导出当前库房藏品信息...");
        }
    }
};
</script>

<style scoped>
.storage-page {
    min-height: 100%;
    padding: 18px 10px;
    background: #edf3fb;
}

.storage-stat-bar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    padding: 0 2px 10px;
    color: #163963;
    font-size: 16px;
    font-weight: 700;
}

.storage-stat-bar span {
    margin-right: 24px;
}

.storage-filter-card,
.storage-table-card {
    margin-bottom: 12px;
    border: 1px solid #d9e1ec;
    border-radius: 12px;
}

.storage-filter-card :deep(.el-card__body),
.storage-table-card :deep(.el-card__body) {
    padding: 12px 18px 14px;
}

.storage-filter-form {
    margin-bottom: -22px;
}

.storage-filter-row {
    flex-wrap: nowrap;
}

.storage-filter-actions-col {
    margin-left: auto;
}

.storage-filter-actions {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 12px;
}

.full-width {
    width: 100%;
}

.amber-action {
    border-color: #f0a84a;
    background: #f0a84a;
    color: #fff;
}

.amber-action:hover,
.amber-action:focus {
    border-color: #e2962d;
    background: #e2962d;
    color: #fff;
}

.storage-table-wrap {
    min-height: 540px;
}

.storage-table :deep(.el-table__header-wrapper th) {
    background: #f7f9fc;
    color: #163963;
    font-weight: 700;
}

.storage-table :deep(.el-table__body td) {
    color: #31445e;
}

.storage-table :deep(.el-table::before) {
    background: #e5edf7;
}

.table-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
}

.action-link {
    padding: 0;
    color: #163963;
}

.action-link--danger {
    color: #ff5b57;
}

.monitor-status-text.is-alert {
    color: #ff6b6b;
}

.monitor-status-text.is-warning {
    color: #e6a23c;
}

.monitor-status-text.is-normal {
    color: #3ab86f;
}

.monitor-status-text.is-error {
    color: #8897ac;
}

.storage-pagination {
    display: flex;
    justify-content: flex-end;
    padding-top: 16px;
}

.storage-modal :deep(.el-dialog) {
    border-radius: 16px;
    overflow: hidden;
}

.storage-modal :deep(.el-dialog__header) {
    padding: 18px 22px;
    border-bottom: 1px solid #e7edf5;
}

.storage-modal :deep(.el-dialog__title) {
    color: #163963;
    font-weight: 700;
}

.storage-modal :deep(.el-dialog__body) {
    padding: 0;
}

.storage-form {
    display: flex;
    flex-direction: column;
    max-height: calc(100vh - 110px);
}

.storage-form__body {
    padding: 18px 22px;
    overflow-y: auto;
}

.storage-form__footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    padding: 16px 22px 20px;
    border-top: 1px solid #e7edf5;
    background: #fff;
}

.storage-code-row {
    display: flex;
    align-items: flex-start;
    gap: 18px;
}

.storage-code-row__item {
    margin-bottom: 0;
    min-width: 440px;
}

.storage-helper {
    padding-top: 9px;
    color: #8b95a7;
    font-size: 12px;
    line-height: 1.6;
}

.storage-code-input {
    display: flex;
    align-items: center;
}

.storage-code-prefix {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 58px;
    height: 40px;
    border: 1px solid #d9e1ec;
    border-right: 0;
    border-radius: 8px 0 0 8px;
    background: #f7f9fc;
    color: #163963;
    font-weight: 700;
}

.storage-code-input :deep(.el-input__inner) {
    border-radius: 0 8px 8px 0;
}

.storage-detail-form :deep(.el-form-item) {
    margin-bottom: 18px;
}

.area-inputs {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
}

.area-inputs__field {
    width: 120px;
}

.measure-suffix,
.area-operator,
.area-unit {
    color: #5b6679;
    font-size: 13px;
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

.storage-detail-block {
    margin-top: 8px;
}

.storage-detail-block__header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 10px;
}

.storage-detail-block__label {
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

.storage-detail-table :deep(.el-table__header-wrapper th) {
    background: #fbf7f0;
    color: #5b4b39;
    font-weight: 700;
}

.storage-detail-table :deep(.el-table::before) {
    background: #e7ecf3;
}

@media (max-width: 1400px) {
    .storage-filter-row {
        flex-wrap: wrap;
    }

    .storage-filter-actions-col {
        margin-left: 0;
    }

    .storage-filter-actions {
        justify-content: flex-start;
        padding-bottom: 8px;
    }
}

@media (max-width: 992px) {
    .storage-page {
        padding: 12px 6px;
    }

    .storage-stat-bar span {
        margin-right: 16px;
        margin-bottom: 6px;
    }

    .storage-code-row {
        flex-direction: column;
        gap: 8px;
    }

    .storage-code-row__item {
        min-width: 100%;
    }
}
</style>
