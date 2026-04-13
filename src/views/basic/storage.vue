<template>
    <div class="system-page storage-cabinet-page compact-list-page">
        <a-card :bordered="false" class="system-filter-card storage-filter-card">
            <div class="storage-filter-shell">
                <div class="storage-filter-fields">
                    <div class="field-block field-block--inline">
                        <label>库房类型</label>
                        <a-select v-model="filters.roomType" allow-clear placeholder="库房类型" style="width: 100%">
                            <a-select-option v-for="item in roomTypes" :key="item" :value="item">{{ item }}</a-select-option>
                        </a-select>
                    </div>
                    <div class="field-block field-block--inline">
                        <label>监控状态</label>
                        <a-select v-model="filters.monitorStatus" allow-clear placeholder="监控状态" style="width: 100%">
                            <a-select-option v-for="item in monitorStatuses" :key="item" :value="item">{{ item }}</a-select-option>
                        </a-select>
                    </div>
                </div>

                <div class="filter-actions storage-filter-actions">
                    <a-button type="primary" class="amber-action" @click="handleSearch">查询</a-button>
                    <a-button @click="resetFilters">重置</a-button>
                    <a-button type="primary" class="amber-action" @click="openDialog()">新增</a-button>
                </div>
            </div>
        </a-card>

        <div class="storage-stat-bar">
            <span>库房总数：{{ statusSummary.total }}</span>
            <span>报警：{{ statusSummary.alert }}</span>
            <span>预警：{{ statusSummary.warning }}</span>
            <span>正常：{{ statusSummary.normal }}</span>
            <span>故障异常：{{ statusSummary.error }}</span>
        </div>

        <a-card :bordered="false" class="system-table-card storage-table-card">
            <a-table :data-source="filteredRecords" :columns="columns" :pagination="pagination" row-key="id"
                :locale="{ emptyText: '暂无相关库房信息' }">
                <template slot="monitorStatusCell" slot-scope="text">
                    <span>{{ text }}</span>
                </template>
                <template slot="actionCell" slot-scope="text, record">
                    <!-- <a class="action-link" @click="showDetail(record)">查看</a> -->
                    <a class="action-link" @click="openDialog(record)">查看</a>
                    <a class="action-link" @click="openDialog(record)">修改</a>
                    <a class="action-link action-link--danger" @click="removeRecord(record.id)">删除</a>
                </template>
            </a-table>
        </a-card>

        <a-modal :visible="dialogVisible" :title="editingId ? '修改' : '新增'" :width="1480" :footer="null" centered
            class="storage-cabinet-modal" @cancel="closeDialog">
            <div class="storage-form">
                <div class="storage-form__body">
                    <div class="storage-grid storage-grid--code">
                        <div class="storage-item storage-item--code">
                            <label><span class="required-star">*</span> 库房编码</label>
                            <div class="storage-code-input">
                                <span class="storage-code-prefix">KF</span>
                                <a-input v-model="form.codeSuffix" />
                            </div>
                        </div>
                        <div class="storage-helper">仅支持数字、字母组合，不允许重复，示例：01</div>
                    </div>

                    <div class="storage-grid storage-grid--double">
                        <div class="storage-item">
                            <label><span class="required-star">*</span> 库房名称</label>
                            <a-input v-model="form.name" placeholder="请输入库房名称" />
                        </div>
                        <div class="storage-item">
                            <label>库房负责人</label>
                            <a-select v-model="form.owner" allow-clear placeholder="请选择库房负责人" style="width: 100%">
                                <a-select-option v-for="item in ownerOptions" :key="item" :value="item">{{ item }}</a-select-option>
                            </a-select>
                        </div>
                    </div>

                    <div class="storage-grid storage-grid--double">
                        <div class="storage-item">
                            <label>库房类型</label>
                            <a-select v-model="form.roomType" allow-clear placeholder="请选择库房类型" style="width: 100%">
                                <a-select-option v-for="item in roomTypes" :key="item" :value="item">{{ item }}</a-select-option>
                            </a-select>
                        </div>
                        <div class="storage-item">
                            <label><span class="required-star">*</span> 货架类型</label>
                            <a-select v-model="form.rackType" allow-clear placeholder="请选择货架类型" style="width: 100%">
                                <a-select-option v-for="item in rackTypes" :key="item" :value="item">{{ item }}</a-select-option>
                            </a-select>
                        </div>
                    </div>

                    <div class="storage-grid storage-grid--double">
                        <div class="storage-item storage-item--area">
                            <label>库房面积</label>
                            <div class="area-inputs">
                                <a-input-number v-model="form.length" :min="0" :precision="2" placeholder="长" style="width: 100%" />
                                <span class="measure-suffix">m</span>
                                <span class="area-operator">x</span>
                                <a-input-number v-model="form.width" :min="0" :precision="2" placeholder="宽" style="width: 100%" />
                                <span class="measure-suffix">m</span>
                                <a-input :value="areaText" placeholder="面积" disabled />
                                <span class="area-unit">m²(自动计算)</span>
                            </div>
                        </div>
                        <div></div>
                    </div>

                    <div class="storage-grid storage-grid--double">
                        <div class="storage-item">
                            <label>库房位置</label>
                            <a-select v-model="form.location" allow-clear placeholder="请选择库房位置" style="width: 100%">
                                <a-select-option v-for="item in locationOptions" :key="item" :value="item">{{ item }}</a-select-option>
                            </a-select>
                        </div>
                        <div class="storage-item">
                            <label></label>
                            <a-input v-model="form.locationDetail" placeholder="详细位置" />
                        </div>
                    </div>

                    <div class="storage-grid storage-grid--upload">
                        <div class="storage-item storage-item--upload">
                            <label>库房平面图</label>
                            <div class="upload-shell">
                                <a-upload :before-upload="handlePlanUpload" :show-upload-list="false">
                                    <a-button type="primary" class="amber-action">上传图片</a-button>
                                </a-upload>
                                <span class="upload-hint">支持上传图片，用于展示库房平面图</span>
                            </div>
                        </div>
                    </div>

                    <div class="storage-detail-block">
                        <div class="storage-detail-block__header">
                            <div class="storage-detail-block__label">库房藏品</div>
                            <a class="download-link" @click="downloadCollections">导出当前库房藏品信息</a>
                        </div>
                        <a-table :data-source="currentCollections" :columns="collectionColumns" :pagination="false"
                            row-key="id" size="middle" :locale="{ emptyText: '暂无藏品列表' }" />
                    </div>
                </div>

                <div class="storage-form__footer">
                    <a-button type="primary" class="amber-action" @click="saveRecord">保存</a-button>
                    <a-button @click="closeDialog">取消</a-button>
                </div>
            </div>
        </a-modal>
    </div>
</template>
<script>
import {
    warehouseList,
    warehouseDetail,
    warehouseSave,
    warehouseUpdate,
    warehouseDelete
} from "@/api/yewu/sumapi";

const roomTypes = ["固定库房", "恒温恒湿库房", "低温库房", "珍贵文物库"];
const rackTypes = ["固定货架", "移动密集架", "全自动货架", "恒温恒湿架"];
const monitorStatuses = ["未监控", "正常", "预警", "报警", "故障异常"];
const ownerOptions = ["张三", "李四", "王五", "赵六", "钱七"];
const locationOptions = ["一楼东区", "一楼西区", "二楼北区", "三楼南区", "负一楼库区"];

const collectionMap = {
    KF001: [
        { id: "1", collectionAlias: "ZP001-山水画卷", collectionCode: "CP-10021", collectionName: "山水画卷", category: "书画", level: "一级", cabinet: "A-01", shelf: "1层" },
        { id: "2", collectionAlias: "ZP002-青铜器", collectionCode: "CP-10022", collectionName: "青铜器", category: "金属", level: "二级", cabinet: "A-02", shelf: "2层" }
    ],
    KF002: [
        { id: "3", collectionAlias: "ZP010-陶瓷器皿", collectionCode: "CP-12031", collectionName: "陶瓷器皿", category: "陶瓷", level: "一级", cabinet: "B-09", shelf: "4层" }
    ],
    KF003: []
};

const createEmptyForm = () => ({
    codeSuffix: "",
    name: "",
    owner: undefined,
    roomType: undefined,
    rackType: undefined,
    length: null,
    width: null,
    location: undefined,
    locationDetail: ""
});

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
                roomType: undefined,
                monitorStatus: undefined
            },
            records: [],
            dialogVisible: false,
            editingId: "",
            form: createEmptyForm(),
            columns: [
                { title: "编码", dataIndex: "code", width: 120 },
                { title: "库房名称", dataIndex: "name", width: 180 },
                { title: "库房类型", dataIndex: "roomType", width: 170 },
                { title: "库房位置", dataIndex: "locationDetail", width: 180 },
                { title: "监控状态", dataIndex: "monitorStatus", width: 130, scopedSlots: { customRender: "monitorStatusCell" } },
                { title: "实时监控数据", dataIndex: "monitorData", width: 220 },
                { title: "藏品存放统计", dataIndex: "collectionStats", width: 220 },
                { title: "库房使用率", dataIndex: "utilization", width: 150 },
                { title: "操作", key: "action", width: 170, scopedSlots: { customRender: "actionCell" } }
            ],
            collectionColumns: [
                { title: "藏品别名", dataIndex: "collectionAlias" },
                { title: "藏品编码", dataIndex: "collectionCode" },
                { title: "藏品名称", dataIndex: "collectionName" },
                { title: "藏品类别", dataIndex: "category" },
                { title: "藏品等级", dataIndex: "level" },
                { title: "所在货架", dataIndex: "cabinet" },
                { title: "层位", dataIndex: "shelf" }
            ],
            pageSize: 50,
            pageSizes: [10, 20, 50],
            currentPage: 1,
            pageCount: 0
        };
    },
    computed: {
        filteredRecords() {
            return this.records.filter((item) => {
                return this.matches(item.roomType, this.filters.roomType) &&
                    this.matches(item.monitorStatus, this.filters.monitorStatus);
            });
        },
        statusSummary() {
            const summary = { total: this.records.length, alert: 0, warning: 0, normal: 0, error: 0 };
            this.records.forEach((item) => {
                if (item.monitorStatus === "报警") summary.alert += 1;
                if (item.monitorStatus === "预警") summary.warning += 1;
                if (item.monitorStatus === "正常") summary.normal += 1;
                if (item.monitorStatus === "故障异常") summary.error += 1;
            });
            return summary;
        },
        currentCollections() {
            const code = this.fullCode(this.form.codeSuffix);
            return collectionMap[code] || [];
        },
        areaText() {
            if (!this.form.length || !this.form.width) return "";
            return (Number(this.form.length) * Number(this.form.width)).toFixed(2);
        },
        pagination() {
            return {
                current: this.currentPage,
                pageSize: this.pageSize,
                total: this.pageCount,
                showSizeChanger: true,
                showQuickJumper: true,
                pageSizeOptions: this.pageSizes.map(String),
                showTotal: (total) => `共 ${total} 条`,
                onChange: (page, pageSize) => {
                    this.currentPage = page;
                    this.pageSize = pageSize;
                    this.listQuery();
                },
                onShowSizeChange: (page, pageSize) => {
                    this.currentPage = 1;
                    this.pageSize = pageSize;
                    this.listQuery();
                }
            };
        }
    },
    mounted() {
        this.listQuery();
    },
    methods: {
        matches(source, target) {
            return !target || source === target;
        },
        fullCode(suffix) {
            return suffix ? `KF${String(suffix).trim()}` : "";
        },
        listQuery() {
            const data = {
                pageNum: this.currentPage,
                pageSize: this.pageSize,
                ...this.filters
            };
            warehouseList(data).then((res) => {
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
                roomType: undefined,
                monitorStatus: undefined
            };
            this.currentPage = 1;
            this.listQuery();
        },
        handlePlanUpload(file) {
            this.$message.success(`已选择文件：${file.name}`);
            return false;
        },
        fetchDetail(id) {
            return warehouseDetail({ id }).then((res) => {
                const detail = res.data || {};
                const code = String(detail.code || "");
                this.editingId = detail.id || id;
                this.form = {
                    codeSuffix: code.replace(/^KF/i, ""),
                    name: detail.name || "",
                    owner: detail.owner || undefined,
                    roomType: detail.roomType || undefined,
                    rackType: detail.rackType || undefined,
                    length: detail.length ?? null,
                    width: detail.width ?? null,
                    location: detail.location || undefined,
                    locationDetail: detail.locationDetail || ""
                };
                this.dialogVisible = true;
            });
        },
        showDetail(record) {
            if (!record || !record.id) return;
            this.fetchDetail(record.id).catch(() => {
                this.$message.error("获取详情失败");
            });
        },
        openDialog(record) {
            if (record && record.id) {
                this.fetchDetail(record.id).catch(() => {
                    this.$message.error("获取详情失败");
                });
                return;
            }
            this.editingId = "";
            this.form = createEmptyForm();
            this.dialogVisible = true;
        },
        closeDialog() {
            this.dialogVisible = false;
            this.editingId = "";
            this.form = createEmptyForm();
        },
        validateForm() {
            const code = this.fullCode(this.form.codeSuffix);
            if (!this.form.codeSuffix) {
                this.$message.warning("请填写库房编码");
                return false;
            }
            if (!this.form.name) {
                this.$message.warning("请填写库房名称");
                return false;
            }
            if (!this.form.rackType) {
                this.$message.warning("请选择货架类型");
                return false;
            }
            if (this.records.some((item) => item.id !== this.editingId && item.code === code)) {
                this.$message.error("库房编码不允许重复");
                return false;
            }
            return true;
        },
        saveRecord() {
            if (!this.validateForm()) return;

            const payload = {
                code: this.fullCode(this.form.codeSuffix),
                name: this.form.name,
                owner: this.form.owner || "",
                roomType: this.form.roomType || "固定库房",
                rackType: this.form.rackType,
                length: Number(this.form.length || 0),
                width: Number(this.form.width || 0),
                location: this.form.location || "",
                locationDetail: this.form.locationDetail || "",
                monitorStatus: "未监控",
                monitorData: "",
                collectionStats: `${this.currentCollections.length}件已存：${this.currentCollections.length}件可存：0件`,
                utilization: "未统计"
            };

            const request = this.editingId
                ? warehouseUpdate({ ...payload, id: this.editingId })
                : warehouseSave(payload);

            request.then(() => {
                this.$message.success(this.editingId ? "库房信息已修改" : "库房信息已添加");
                this.closeDialog();
                this.listQuery();
            });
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
                .catch(() => { });
        },
        downloadCollections() {
            this.$message.success("正在导出当前库房藏品信息...");
        }
    }
};
</script>
<style scoped>
.storage-cabinet-page {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 20px;
}

.storage-filter-shell {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
}

.storage-filter-fields {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 280px));
    gap: 12px;
}

.storage-filter-actions {
    display: flex;
    gap: 10px;
    align-items: center;
}

.storage-stat-bar {
    display: flex;
    gap: 18px;
    align-items: center;
    color: #2f3d51;
    font-size: 14px;
    font-weight: 600;
    padding: 2px 4px 0;
}

.storage-table-card :deep(.ant-table-thead > tr > th) {
    background: #fbf7f0;
    color: #5c4a32;
}

.storage-form {
    display: flex;
    flex-direction: column;
    max-height: 76vh;
}

.storage-form__body {
    flex: 1;
    overflow-y: auto;
    padding: 8px 8px 0;
}

.storage-grid {
    display: grid;
    gap: 18px 26px;
    margin-bottom: 18px;
}

.storage-grid--code {
    grid-template-columns: 580px minmax(0, 1fr);
    align-items: center;
}

.storage-grid--double {
    grid-template-columns: repeat(2, minmax(0, 1fr));
}

.storage-grid--upload {
    grid-template-columns: minmax(0, 1fr);
}

.storage-item {
    display: grid;
    grid-template-columns: 116px minmax(0, 1fr);
    align-items: center;
    gap: 10px;
}

.storage-item>label {
    margin: 0;
    text-align: right;
    color: #4d5d73;
    white-space: nowrap;
}

.storage-item--code {
    grid-template-columns: 116px minmax(0, 1fr);
}

.storage-code-input {
    display: grid;
    grid-template-columns: 58px minmax(0, 1fr);
}

.storage-code-prefix {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 32px;
    border: 1px solid #d9dee8;
    border-right: 0;
    border-radius: 6px 0 0 6px;
    background: #f7f9fc;
    color: #748399;
    font-weight: 700;
}

.storage-code-input :deep(.ant-input) {
    border-radius: 0 6px 6px 0;
}

.storage-helper {
    color: #97a1b1;
    font-size: 13px;
}

.storage-item--area {
    grid-template-columns: 116px minmax(0, 1fr);
}

.area-inputs {
    display: grid;
    grid-template-columns: 120px 18px 16px 120px 18px 120px auto;
    align-items: center;
    gap: 8px;
}

.measure-suffix,
.area-operator,
.area-unit {
    color: #7d8a9f;
    font-size: 13px;
}

.storage-item--upload {
    grid-template-columns: 116px minmax(0, 1fr);
}

.upload-shell {
    display: flex;
    align-items: center;
    gap: 18px;
    flex-wrap: wrap;
}

.upload-hint {
    color: #9aa5b5;
    font-size: 13px;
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
    color: #f0a84a;
}

.download-link:hover {
    color: #d98c20;
}

.storage-form :deep(.ant-table) {
    border: 1px solid #edf1f6;
    border-radius: 10px;
    overflow: hidden;
}

.storage-form :deep(.ant-table-thead > tr > th) {
    background: #fbf7f0;
    color: #5b4b39;
}

.storage-form__footer {
    display: flex;
    justify-content: center;
    gap: 14px;
    padding: 20px 0 8px;
    border-top: 1px solid #eef2f7;
    margin-top: 14px;
}

.required-star {
    color: #ff6b57;
}

.action-link+.action-link {
    margin-left: 10px;
}

@media (max-width: 1480px) {
    .storage-filter-shell {
        flex-direction: column;
        align-items: stretch;
    }

    .storage-filter-fields {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .storage-filter-actions {
        justify-content: flex-end;
    }

    .storage-grid--code,
    .storage-grid--double {
        grid-template-columns: minmax(0, 1fr);
    }

    .area-inputs {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 960px) {
    .storage-filter-fields {
        grid-template-columns: minmax(0, 1fr);
    }

    .storage-item,
    .storage-item--code,
    .storage-item--area,
    .storage-item--upload {
        grid-template-columns: minmax(0, 1fr);
    }

    .storage-item>label {
        text-align: left;
    }

    .area-inputs {
        grid-template-columns: minmax(0, 1fr);
    }
}
</style>