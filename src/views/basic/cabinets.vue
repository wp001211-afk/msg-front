<template>
    <div class="system-page cabinet-page compact-list-page">
        <a-card :bordered="false" class="system-filter-card cabinet-filter-card">
            <div class="cabinet-filter-shell">
                <div class="cabinet-filter-fields">
                    <div class="field-block field-block--inline">
                        <label>所属展厅</label>
                        <a-select v-model="filters.hallCode" allow-clear placeholder="所属展厅" style="width: 100%">
                            <a-select-option v-for="hall in hallOptions" :key="hall.code" :value="hall.code">{{
                                hall.name }}</a-select-option>
                        </a-select>
                    </div>
                    <div class="field-block field-block--inline">
                        <label>展柜类型</label>
                        <a-select v-model="filters.cabinetType" allow-clear placeholder="展柜类型" style="width: 100%">
                            <a-select-option v-for="item in cabinetTypes" :key="item" :value="item">{{ item
                                }}</a-select-option>
                        </a-select>
                    </div>
                    <div class="field-block field-block--inline">
                        <label>监测状态</label>
                        <a-select v-model="filters.monitorStatus" allow-clear placeholder="监测状态" style="width: 100%">
                            <a-select-option v-for="item in monitorStatuses" :key="item" :value="item">{{ item
                                }}</a-select-option>
                        </a-select>
                    </div>
                    <div class="field-block field-block--inline">
                        <label>功能类型</label>
                        <a-select v-model="filters.functionType" allow-clear placeholder="功能类型" style="width: 100%">
                            <a-select-option v-for="item in functionTypes" :key="item" :value="item">{{ item
                                }}</a-select-option>
                        </a-select>
                    </div>
                </div>

                <div class="filter-actions cabinet-filter-actions">
                    <a-button type="primary" class="amber-action" @click="handleSearch">查询</a-button>
                    <a-button @click="resetFilters">重置</a-button>
                    <a-button type="primary" class="ocean-action" icon="plus" @click="openDialog()">新增</a-button>
                </div>
            </div>
        </a-card>

        <div class="cabinet-stat-bar">
            <span>监测点位总数：{{ statusSummary.total }}</span>
            <span>报警：{{ statusSummary.alert }}</span>
            <span>预警：{{ statusSummary.warning }}</span>
            <span>正常：{{ statusSummary.normal }}</span>
            <span>数据异常：{{ statusSummary.error }}</span>
        </div>

        <a-card :bordered="false" class="system-table-card cabinet-table-card">
            <a-table :data-source="filteredRecords" :columns="columns" :pagination="pagination" row-key="id"
                :locale="{ emptyText: '非常抱歉~没有符合条件的数据' }">
                <template slot="indexCell" slot-scope="text">
                    {{ text }}
                </template>
                <template slot="monitorStatusCell" slot-scope="text">
                    <a-tag :color="statusColor(text)">{{ text }}</a-tag>
                </template>
                <template slot="monitorDataCell" slot-scope="text, record">
                    <span>{{ record.monitorRemark || text || '暂无数据' }}</span>
                </template>
                <template slot="actionCell" slot-scope="text, record">
                    <a class="action-link" @click="openDialog(record)">编辑</a>
                    <a class="action-link action-link--danger" @click="removeRecord(record.id)">删除</a>
                </template>
            </a-table>
        </a-card>

        <a-modal :visible="dialogVisible" :title="editingId ? '编辑' : '新增'" :width="1360" :footer="null" centered
            class="cabinet-modal" @cancel="closeDialog">
            <div class="cabinet-form">
                <div class="cabinet-form__body">
                    <div class="cabinet-grid cabinet-grid--code">
                        <div class="cabinet-item cabinet-item--code">
                            <label><span class="required-star">*</span> 展柜编号：</label>
                            <div class="cabinet-code-input">
                                <span class="cabinet-code-prefix">ZG</span>
                                <a-input v-model="form.codeSuffix" />
                            </div>
                        </div>
                        <div class="cabinet-helper">编号为数字或数字与字母的组合，不能重复。建议：如可命名为001。</div>
                    </div>

                    <div class="cabinet-grid cabinet-grid--double">
                        <div class="cabinet-item">
                            <label><span class="required-star">*</span> 展柜所在位置：</label>
                            <a-select v-model="form.hallCode" placeholder="所属展厅" style="width: 100%">
                                <a-select-option v-for="hall in hallOptions" :key="hall.code" :value="hall.code">{{
                                    hall.name
                                    }}</a-select-option>
                            </a-select>
                        </div>
                        <div class="cabinet-item">
                            <label></label>
                            <a-input v-model="form.locationDesc" placeholder="具体位置描述" />
                        </div>
                    </div>

                    <div class="cabinet-grid cabinet-grid--double">
                        <div class="cabinet-item">
                            <label><span class="required-star">*</span> 展柜类型：</label>
                            <a-select v-model="form.cabinetType" placeholder="请选择展柜类型" style="width: 100%">
                                <a-select-option v-for="item in cabinetTypes" :key="item" :value="item">{{ item
                                    }}</a-select-option>
                            </a-select>
                        </div>
                        <div class="cabinet-item cabinet-item--volume">
                            <label><span class="required-star">*</span> 展柜大小（m）：</label>
                            <div class="volume-inputs">
                                <a-input-number v-model="form.length" :min="0" :precision="2" placeholder="长"
                                    style="width: 100%" />
                                <span class="measure-suffix">m</span>
                                <span class="volume-operator">x</span>
                                <a-input-number v-model="form.width" :min="0" :precision="2" placeholder="宽"
                                    style="width: 100%" />
                                <span class="measure-suffix">m</span>
                                <span class="volume-operator">x</span>
                                <a-input-number v-model="form.height" :min="0" :precision="2" placeholder="高"
                                    style="width: 100%" />
                                <span class="measure-suffix">m</span>
                                <a-input :value="volumeText" placeholder="体积" disabled />
                                <span class="volume-unit">m³（立方米）</span>
                            </div>
                        </div>
                    </div>

                    <div class="cabinet-grid cabinet-grid--double">
                        <div class="cabinet-item">
                            <label>展柜功能类型：</label>
                            <a-select v-model="form.functionType" placeholder="请选择展柜功能类型" style="width: 100%">
                                <a-select-option v-for="item in functionTypes" :key="item" :value="item">{{ item
                                    }}</a-select-option>
                            </a-select>
                        </div>
                        <div class="cabinet-item">
                            <label></label>
                            <a-input v-model="form.controlContent" placeholder="若含控制设备，请描述具体控制内容，如：恒温恒湿" />
                        </div>
                    </div>

                    <div class="cabinet-grid cabinet-grid--double">
                        <div class="cabinet-item">
                            <label>展柜厂商：</label>
                            <a-input v-model="form.vendor" />
                        </div>
                        <div class="cabinet-item">
                            <label>展柜型号：</label>
                            <a-input v-model="form.model" />
                        </div>
                    </div>

                    <div class="cabinet-grid cabinet-grid--triple">
                        <div class="cabinet-item">
                            <label>厂商电话</label>
                            <a-input v-model="form.vendorPhone" />
                        </div>
                        <div class="cabinet-item">
                            <label>厂商联系人：</label>
                            <a-input v-model="form.contactPerson" />
                        </div>
                        <div class="cabinet-item">
                            <label>联系人电话</label>
                            <a-input v-model="form.contactPhone" />
                        </div>
                    </div>

                    <div class="cabinet-detail-block">
                        <div class="cabinet-detail-block__header">
                            <div class="cabinet-detail-block__label">柜内藏品信息：</div>
                            <a class="download-link" @click="downloadCabinetCollections">下载当前展柜藏品信息</a>
                        </div>
                        <a-table :data-source="currentCollections" :columns="collectionColumns" :pagination="false"
                            row-key="collectionCode" size="middle" :locale="{ emptyText: '暂无藏品列表' }" />
                    </div>
                </div>

                <div class="cabinet-form__footer">
                    <a-button type="primary" class="amber-action" @click="saveRecord">保存</a-button>
                    <a-button @click="closeDialog">取消</a-button>
                </div>
            </div>
        </a-modal>
    </div>
</template>

<script>
const hallOptions = [
    {
        code: "H-A1",
        name: "一层A展厅",
        collections: [
            { cabinetCode: "ZG001", ownership: "馆藏", collectionAlias: "西湖春晓图", collectionCode: "CP-20260101", collectionName: "西湖春晓图" },
            { cabinetCode: "ZG002", ownership: "馆藏", collectionAlias: "江南写生册", collectionCode: "CP-20260102", collectionName: "江南写生册" }
        ]
    },
    {
        code: "H-B2",
        name: "二层典藏展厅",
        collections: [
            { cabinetCode: "ZG101", ownership: "馆藏", collectionAlias: "清代金石拓本", collectionCode: "CP-20260208", collectionName: "清代金石拓本" }
        ]
    },
    {
        code: "H-C3",
        name: "三层特展厅",
        collections: [
            { cabinetCode: "ZG201", ownership: "借展", collectionAlias: "山河远阔", collectionCode: "CP-20260301", collectionName: "山河远阔" }
        ]
    }
];

const cabinetTypes = ["独立柜", "通柜", "恒温柜", "密封柜", "壁柜"];
const functionTypes = ["常规陈列", "恒温恒湿", "低照度展示", "文献保护", "多媒体互动"];
const monitorStatuses = ["报警", "预警", "正常", "数据异常"];

const createEmptyForm = () => ({
    codeSuffix: "",
    hallCode: undefined,
    locationDesc: "",
    cabinetType: undefined,
    functionType: undefined,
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
            hallOptions,
            cabinetTypes,
            functionTypes,
            monitorStatuses,
            filters: {
                hallCode: undefined,
                cabinetType: undefined,
                monitorStatus: undefined,
                functionType: undefined
            },
            records: [],
            dialogVisible: false,
            editingId: "",
            form: createEmptyForm(),
            columns: [
                { title: "编号", dataIndex: "cabinetCode", width: 120, scopedSlots: { customRender: "indexCell" } },
                { title: "展柜类型", dataIndex: "cabinetType", width: 180 },
                { title: "展柜大小（m³）", dataIndex: "volume", width: 180 },
                { title: "展柜功能类型", dataIndex: "functionType", width: 190 },
                { title: "所属展厅", dataIndex: "hallName", width: 180 },
                { title: "监测状态", dataIndex: "monitorStatus", width: 140, scopedSlots: { customRender: "monitorStatusCell" } },
                { title: "监测数据", dataIndex: "monitorData", width: 250, scopedSlots: { customRender: "monitorDataCell" } },
                { title: "操作", key: "action", width: 140, scopedSlots: { customRender: "actionCell" } }
            ],
            collectionColumns: [
                { title: "展柜编号", dataIndex: "cabinetCode" },
                { title: "藏品归属", dataIndex: "ownership" },
                { title: "藏品别名名称", dataIndex: "collectionAlias" },
                { title: "藏品编号", dataIndex: "collectionCode" },
                { title: "藏品名称", dataIndex: "collectionName" }
            ],
            pagination: {
                pageSize: 50,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total) => `共${total}条`,
                pageSizeOptions: ["10", "20", "50"]
            }
        };
    },
    computed: {
        filteredRecords() {
            return this.records
                .map((item) => ({
                    ...item,
                    hallName: this.hallName(item.hallCode),
                    monitorData: item.monitorRemark || item.controlContent || "暂无数据"
                }))
                .filter((item) => {
                    return this.matches(item.hallCode, this.filters.hallCode) &&
                        this.matches(item.cabinetType, this.filters.cabinetType) &&
                        this.matches(item.monitorStatus, this.filters.monitorStatus) &&
                        this.matches(item.functionType, this.filters.functionType);
                });
        },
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
            const hall = this.hallOptions.find((item) => item.code === this.form.hallCode);
            if (!hall) return [];
            const code = this.fullCabinetCode(this.form.codeSuffix);
            return hall.collections.filter((item) => !code || item.cabinetCode === code);
        },
        volumeText() {
            const { length, width, height } = this.form;
            if (!length || !width || !height) return "";
            return (Number(length) * Number(width) * Number(height)).toFixed(2);
        }
    },
    methods: {
        matches(source, target) {
            return !target || source === target;
        },
        hallName(code) {
            const hall = this.hallOptions.find((item) => item.code === code);
            return hall ? hall.name : "";
        },
        statusColor(status) {
            if (status === "报警") return "red";
            if (status === "预警") return "orange";
            if (status === "正常") return "green";
            return "purple";
        },
        fullCabinetCode(suffix) {
            return suffix ? `ZG${String(suffix).trim()}` : "";
        },
        handleSearch() {
            this.$message.success("查询条件已应用。");
        },
        resetFilters() {
            this.filters = {
                hallCode: undefined,
                cabinetType: undefined,
                monitorStatus: undefined,
                functionType: undefined
            };
        },
        openDialog(record) {
            if (record) {
                this.editingId = record.id;
                this.form = {
                    codeSuffix: String(record.cabinetCode || "").replace(/^ZG/, ""),
                    hallCode: record.hallCode,
                    locationDesc: record.locationDesc,
                    cabinetType: record.cabinetType,
                    functionType: record.functionType,
                    length: record.length,
                    width: record.width,
                    height: record.height,
                    controlContent: record.controlContent,
                    vendor: record.vendor,
                    model: record.model,
                    vendorPhone: record.vendorPhone,
                    contactPerson: record.contactPerson,
                    contactPhone: record.contactPhone,
                    monitorStatus: record.monitorStatus,
                    monitorRemark: record.monitorRemark
                };
            } else {
                this.editingId = "";
                this.form = createEmptyForm();
            }
            this.dialogVisible = true;
        },
        closeDialog() {
            this.dialogVisible = false;
            this.editingId = "";
            this.form = createEmptyForm();
        },
        validateForm() {
            const code = this.fullCabinetCode(this.form.codeSuffix);
            if (!this.form.codeSuffix) {
                this.$message.warning("请填写展柜编号。");
                return false;
            }
            if (!this.form.hallCode) {
                this.$message.warning("请选择所属展厅。");
                return false;
            }
            if (!this.form.cabinetType) {
                this.$message.warning("请选择展柜类型。");
                return false;
            }
            if (!this.form.length || !this.form.width || !this.form.height) {
                this.$message.warning("请填写完整的展柜尺寸。");
                return false;
            }
            if (this.records.some((item) => item.id !== this.editingId && item.cabinetCode === code)) {
                this.$message.error("展柜编号不能重复。");
                return false;
            }
            return true;
        },
        saveRecord() {
            if (!this.validateForm()) return;

            const payload = {
                id: this.editingId || `${Date.now()}`,
                cabinetCode: this.fullCabinetCode(this.form.codeSuffix),
                hallCode: this.form.hallCode,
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

            if (this.editingId) {
                this.records = this.records.map((item) => (item.id === this.editingId ? payload : item));
                this.$message.success("展柜信息已更新。");
            } else {
                this.records = [payload, ...this.records];
                this.$message.success("展柜信息已新增。");
            }

            this.closeDialog();
        },
        removeRecord(id) {
            this.records = this.records.filter((item) => item.id !== id);
            this.$message.success("展柜信息已删除。");
        },
        downloadCabinetCollections() {
            this.$message.success("已准备当前展柜藏品信息下载。");
        }
    }
};
</script>

<style scoped>
.cabinet-page {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 20px;
}

.cabinet-filter-shell {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
}

.cabinet-filter-fields {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
}

.cabinet-filter-actions {
    display: flex;
    gap: 10px;
    align-items: center;
}

.cabinet-stat-bar {
    display: flex;
    gap: 18px;
    align-items: center;
    color: #2f3d51;
    font-size: 14px;
    font-weight: 600;
    padding: 2px 4px 0;
}

.cabinet-table-card :deep(.ant-table-thead > tr > th) {
    background: #fbf7f0;
    color: #5c4a32;
}

.cabinet-form {
    display: flex;
    flex-direction: column;
    max-height: 76vh;
}

.cabinet-form__body {
    flex: 1;
    overflow-y: auto;
    padding: 8px 6px 0;
}

.cabinet-grid {
    display: grid;
    gap: 18px 26px;
    margin-bottom: 18px;
}

.cabinet-grid--code {
    grid-template-columns: 560px minmax(0, 1fr);
    align-items: center;
}

.cabinet-grid--double {
    grid-template-columns: repeat(2, minmax(0, 1fr));
}

.cabinet-grid--triple {
    grid-template-columns: repeat(3, minmax(0, 1fr));
}

.cabinet-item {
    display: grid;
    grid-template-columns: 110px minmax(0, 1fr);
    align-items: center;
    gap: 10px;
}

.cabinet-item>label {
    margin: 0;
    text-align: right;
    color: #4d5d73;
    white-space: nowrap;
}

.cabinet-item--code {
    grid-template-columns: 110px minmax(0, 1fr);
}

.cabinet-code-input {
    display: grid;
    grid-template-columns: 58px minmax(0, 1fr);
}

.cabinet-code-prefix {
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

.cabinet-code-input :deep(.ant-input) {
    border-radius: 0 6px 6px 0;
}

.cabinet-helper {
    color: #97a1b1;
    font-size: 13px;
}

.cabinet-item--volume {
    grid-template-columns: 126px minmax(0, 1fr);
}

.volume-inputs {
    display: grid;
    grid-template-columns: 108px 18px 16px 108px 18px 16px 108px 18px 108px auto;
    align-items: center;
    gap: 8px;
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
    color: #f0a84a;
}

.download-link:hover {
    color: #d98c20;
}

.cabinet-form :deep(.ant-table) {
    border: 1px solid #edf1f6;
    border-radius: 10px;
    overflow: hidden;
}

.cabinet-form :deep(.ant-table-thead > tr > th) {
    background: #fbf7f0;
    color: #5b4b39;
}

.cabinet-form__footer {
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
    .cabinet-filter-shell {
        flex-direction: column;
        align-items: stretch;
    }

    .cabinet-filter-fields {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .cabinet-filter-actions {
        justify-content: flex-end;
    }

    .cabinet-grid--double,
    .cabinet-grid--triple,
    .cabinet-grid--code {
        grid-template-columns: minmax(0, 1fr);
    }

    .volume-inputs {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 960px) {
    .cabinet-filter-fields {
        grid-template-columns: minmax(0, 1fr);
    }

    .cabinet-item,
    .cabinet-item--volume,
    .cabinet-item--code {
        grid-template-columns: minmax(0, 1fr);
    }

    .cabinet-item>label {
        text-align: left;
    }

    .volume-inputs {
        grid-template-columns: minmax(0, 1fr);
    }
}
</style>