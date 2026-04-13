<template>
    <div class="system-page exhibition-management-page compact-list-page" style="  padding: 20px;">
        <a-card :bordered="false" class="system-filter-card exhibition-filter-card">
            <div class="exhibition-toolbar">
                <div class="exhibition-toolbar__fields">
                    <div class="field-block field-block--inline">
                        <label>展览名称</label>
                        <a-input v-model="filters.name" placeholder="展览名称" />
                    </div>
                    <div class="field-block field-block--inline">
                        <label>展览类型</label>
                        <a-select v-model="filters.type" allow-clear placeholder="展览类型" style="width: 100%">
                            <a-select-option v-for="item in exhibitionTypes" :key="item" :value="item">{{ item
                                }}</a-select-option>
                        </a-select>
                    </div>
                    <div class="field-block field-block--inline">
                        <label>开始时间</label>
                        <a-date-picker v-model="filters.startDate" placeholder="开始时间" style="width: 100%" />
                    </div>
                    <div class="field-block field-block--inline">
                        <label>结束时间</label>
                        <a-date-picker v-model="filters.endDate" placeholder="结束时间" style="width: 100%" />
                    </div>
                </div>

                <div class="filter-actions exhibition-toolbar__actions">
                    <a-button type="primary" class="amber-action" @click="handleSearch">查询</a-button>
                    <a-button @click="resetFilters">重置</a-button>
                    <a-button type="primary" class="ocean-action" icon="plus" @click="openDialog()">新增</a-button>
                </div>
            </div>
        </a-card>

        <a-card :bordered="false" class="system-table-card exhibition-table-card">
            <a-table :data-source="filteredRecords" :columns="columns" :pagination="pagination" row-key="id"
                :locale="{ emptyText: '非常抱歉~没有符合条件的数据' }">
                <template slot="indexCell" slot-scope="text, record, index">
                    {{ index + 1 }}
                </template>
                <template slot="monitorCell" slot-scope="text">
                    <span class="monitor-text">{{ text }}</span>
                </template>
                <template slot="periodCell" slot-scope="text, record">
                    {{ formatPeriod(record) }}
                </template>
                <template slot="actionCell" slot-scope="text, record">
                    <a class="action-link" @click="openDialog(record)">编辑</a>
                    <a class="action-link action-link--danger" @click="removeRecord(record.id)">删除</a>
                </template>
            </a-table>
        </a-card>

        <a-modal :visible="dialogVisible" :title="editingId ? '编辑' : '新增'" :width="1400" :footer="null" centered
            class="exhibition-edit-modal" @cancel="closeDialog">
            <div class="exhibition-form">
                <div class="form-grid form-grid--single">
                    <div class="form-item">
                        <label><span class="required-star">*</span> 展览名称:</label>
                        <a-input v-model="form.name" placeholder="此处为必填" />
                    </div>
                </div>

                <div class="form-grid form-grid--triple">
                    <div class="form-item">
                        <label><span class="required-star">*</span> 展览类型:</label>
                        <a-select v-model="form.type" placeholder="请选择展览类型" style="width: 100%">
                            <a-select-option v-for="item in exhibitionTypes" :key="item" :value="item">{{ item
                                }}</a-select-option>
                        </a-select>
                    </div>

                    <div class="form-item form-item--range">
                        <label><span class="required-star">*</span> 展览起止时间:</label>
                        <div class="range-pickers">
                            <a-date-picker v-model="form.startDate" placeholder="选择开始日期" style="width: 100%" />
                            <span class="range-divider">—</span>
                            <a-date-picker v-model="form.endDate" :disabled="form.longTerm" placeholder="选择结束日期"
                                style="width: 100%" />
                            <a-checkbox v-model="form.longTerm">长期</a-checkbox>
                        </div>
                    </div>
                </div>

                <div class="form-grid form-grid--single">
                    <div class="form-item">
                        <label>展览主题:</label>
                        <a-input v-model="form.subject" />
                    </div>
                </div>

                <div class="form-grid form-grid--single">
                    <div class="form-item form-item--textarea">
                        <label>展览简介:</label>
                        <a-textarea v-model="form.summary" :rows="3" />
                    </div>
                </div>

                <div class="form-grid form-grid--double">
                    <div class="form-item">
                        <label>展览组织机构:</label>
                        <a-input v-model="form.organizer" />
                    </div>
                    <div class="form-item">
                        <label>接展单位:</label>
                        <a-input v-model="form.exhibitor" />
                    </div>
                </div>

                <div class="form-grid form-grid--single">
                    <div class="form-item">
                        <label>展览举办地点:</label>
                        <a-input v-model="form.location" />
                    </div>
                </div>

                <div class="form-grid form-grid--double">
                    <div class="form-item">
                        <label>批准机构:</label>
                        <a-input v-model="form.approvalOrg" />
                    </div>
                    <div class="form-item">
                        <label>批文号:</label>
                        <a-input v-model="form.approvalNo" />
                    </div>
                </div>

                <div class="form-grid form-grid--single">
                    <div class="form-item">
                        <label><span class="required-star">*</span> 展览所在展厅:</label>
                        <a-select v-model="form.hallCode" placeholder="请选择展厅" style="width: 100%">
                            <a-select-option v-for="hall in hallOptions" :key="hall.code" :value="hall.code">{{
                                hall.name
                                }}</a-select-option>
                        </a-select>
                    </div>
                </div>

                <div class="detail-block">
                    <div class="detail-block__label">展柜列表:</div>
                    <a-table :data-source="currentHallCabinets" :columns="cabinetColumns" :pagination="false"
                        row-key="code" size="middle" :locale="{ emptyText: form.hallCode ? '暂无展柜信息' : '请选择展厅' }">
                        <template slot="cabinetActionCell" slot-scope="text, record">
                            <a class="action-link" @click="focusCabinet(record)">定位</a>
                        </template>
                    </a-table>
                </div>

                <div class="detail-block">
                    <div class="detail-block__header">
                        <div class="detail-block__label">展览藏品:</div>
                        <a class="download-link" @click="downloadCollections">下载当前展览藏品信息</a>
                    </div>
                    <a-table :data-source="currentHallCollections" :columns="collectionColumns" :pagination="false"
                        row-key="collectionCode" size="middle" :locale="{ emptyText: '暂无藏品列表' }" />
                </div>

                <div class="exhibition-form__footer">
                    <a-button type="primary" class="amber-action" @click="saveRecord">保存</a-button>
                    <a-button @click="closeDialog">取消</a-button>
                </div>
            </div>
        </a-modal>
    </div>
</template>

<script>
import moment from "moment";

const exhibitionTypes = ["基本陈列", "专题展览", "临时展览", "交流展览"];

const hallOptions = [
    {
        code: "H-A1",
        name: "一层A展厅",
        monitor: "温湿度正常",
        cabinets: [
            { code: "A1-01", type: "独立展柜", collectionInfo: "书画作品 12 件" },
            { code: "A1-02", type: "通柜", collectionInfo: "摄影作品 6 件" }
        ],
        collections: [
            { hallName: "一层A展厅", cabinetCode: "A1-01", ownership: "馆藏", collectionCode: "CP-20260101", collectionName: "西湖春晓图" },
            { hallName: "一层A展厅", cabinetCode: "A1-01", ownership: "馆藏", collectionCode: "CP-20260102", collectionName: "江南写生册" },
            { hallName: "一层A展厅", cabinetCode: "A1-02", ownership: "馆藏", collectionCode: "CP-20260118", collectionName: "钱塘纪事" }
        ]
    },
    {
        code: "H-B2",
        name: "二层典藏展厅",
        monitor: "监测稳定",
        cabinets: [
            { code: "B2-01", type: "恒温柜", collectionInfo: "古籍文献 8 件" },
            { code: "B2-03", type: "密封柜", collectionInfo: "印章器物 15 件" }
        ],
        collections: [
            { hallName: "二层典藏展厅", cabinetCode: "B2-01", ownership: "馆藏", collectionCode: "CP-20260208", collectionName: "清代金石拓本" },
            { hallName: "二层典藏展厅", cabinetCode: "B2-03", ownership: "馆藏", collectionCode: "CP-20260215", collectionName: "印谱集珍" }
        ]
    },
    {
        code: "H-C3",
        name: "三层特展厅",
        monitor: "设备巡检中",
        cabinets: [{ code: "C3-05", type: "主题柜", collectionInfo: "当代绘画 10 件" }],
        collections: [
            { hallName: "三层特展厅", cabinetCode: "C3-05", ownership: "借展", collectionCode: "CP-20260301", collectionName: "山河远阔" }
        ]
    }
];

const createEmptyForm = () => ({
    name: "",
    type: undefined,
    startDate: null,
    endDate: null,
    longTerm: false,
    subject: "",
    summary: "",
    organizer: "",
    exhibitor: "",
    location: "",
    approvalOrg: "",
    approvalNo: "",
    hallCode: undefined
});

const seedRecords = [
    {
        id: "EX-20260301",
        name: "春山可望：馆藏山水精品展",
        type: "专题展览",
        hallCode: "H-A1",
        subject: "馆藏精品研究展",
        startDate: "2026-03-01",
        endDate: "2026-05-18",
        longTerm: false,
        summary: "围绕近现代山水作品展开学术梳理与展示。",
        organizer: "浙江美术馆典藏部",
        exhibitor: "浙江美术馆",
        location: "浙江美术馆一层A展厅",
        approvalOrg: "浙江省文化和旅游厅",
        approvalNo: "浙文旅展审〔2026〕1号"
    },
    {
        id: "EX-20260215",
        name: "金石永年：典藏文献专题陈列",
        type: "基本陈列",
        hallCode: "H-B2",
        subject: "文献与印学专题",
        startDate: "2026-02-15",
        endDate: null,
        longTerm: true,
        summary: "以金石文献与印学资料为核心的长期陈列。",
        organizer: "浙江美术馆研究部",
        exhibitor: "浙江美术馆",
        location: "浙江美术馆二层典藏展厅",
        approvalOrg: "浙江美术馆",
        approvalNo: "馆展备〔2026〕5号"
    }
];

export default {
    name: "ExhibitionManagement",
    data() {
        return {
            exhibitionTypes,
            hallOptions,
            filters: {
                name: "",
                type: undefined,
                startDate: null,
                endDate: null
            },
            records: seedRecords,
            dialogVisible: false,
            editingId: "",
            form: createEmptyForm(),
            columns: [
                { title: "序号", key: "index", width: 80, scopedSlots: { customRender: "indexCell" } },
                { title: "展览名称", dataIndex: "name" },
                { title: "展览类型", dataIndex: "type", width: 140 },
                { title: "所在展厅", dataIndex: "hallName", width: 160 },
                { title: "监测数据", dataIndex: "monitor", width: 150, scopedSlots: { customRender: "monitorCell" } },
                { title: "展览起止时间", key: "period", width: 220, scopedSlots: { customRender: "periodCell" } },
                { title: "展览主题", dataIndex: "subject", width: 220, ellipsis: true },
                { title: "操作", key: "action", width: 140, scopedSlots: { customRender: "actionCell" } }
            ],
            cabinetColumns: [
                { title: "展柜编号", dataIndex: "code" },
                { title: "展柜类型", dataIndex: "type" },
                { title: "藏品信息", dataIndex: "collectionInfo" },
                { title: "操作", key: "action", width: 100, scopedSlots: { customRender: "cabinetActionCell" } }
            ],
            collectionColumns: [
                { title: "展厅名称", dataIndex: "hallName" },
                { title: "展柜编号", dataIndex: "cabinetCode" },
                { title: "藏品归属", dataIndex: "ownership" },
                { title: "藏品编号", dataIndex: "collectionCode" },
                { title: "藏品名称", dataIndex: "collectionName" }
            ],
            pagination: {
                pageSize: 10,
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
                    monitor: this.hallMonitor(item.hallCode)
                }))
                .filter((item) => this.matchesKeyword(item.name, this.filters.name) && this.matchesValue(item.type, this.filters.type) && this.matchesDateRange(item));
        },
        currentHall() {
            return this.hallOptions.find((item) => item.code === this.form.hallCode) || null;
        },
        currentHallCabinets() {
            return this.currentHall ? this.currentHall.cabinets : [];
        },
        currentHallCollections() {
            return this.currentHall ? this.currentHall.collections : [];
        }
    },
    methods: {
        hallName(code) {
            const hall = this.hallOptions.find((item) => item.code === code);
            return hall ? hall.name : "";
        },
        hallMonitor(code) {
            const hall = this.hallOptions.find((item) => item.code === code);
            return hall ? hall.monitor : "暂无";
        },
        formatDate(value) {
            if (!value) return "";
            if (moment.isMoment(value)) return value.format("YYYY-MM-DD");
            return moment(value).format("YYYY-MM-DD");
        },
        formatPeriod(record) {
            if (record.longTerm) {
                return `${this.formatDate(record.startDate)} 起长期`;
            }
            return `${this.formatDate(record.startDate)} 至 ${this.formatDate(record.endDate)}`;
        },
        matchesKeyword(source, keyword) {
            return !keyword || String(source || "").includes(keyword);
        },
        matchesValue(source, value) {
            return !value || source === value;
        },
        matchesDateRange(item) {
            const start = this.filters.startDate ? moment(this.filters.startDate).startOf("day") : null;
            const end = this.filters.endDate ? moment(this.filters.endDate).endOf("day") : null;
            const itemStart = item.startDate ? moment(item.startDate) : null;
            const itemEnd = item.endDate ? moment(item.endDate) : item.longTerm ? null : itemStart;

            if (start && itemEnd && itemEnd.isBefore(start)) return false;
            if (end && itemStart && itemStart.isAfter(end)) return false;
            if (start && !itemEnd && itemStart && itemStart.isBefore(start)) return false;
            return true;
        },
        handleSearch() {
            this.$message.success("查询条件已应用。");
        },
        resetFilters() {
            this.filters = {
                name: "",
                type: undefined,
                startDate: null,
                endDate: null
            };
        },
        openDialog(record) {
            if (record) {
                this.editingId = record.id;
                this.form = {
                    name: record.name,
                    type: record.type,
                    startDate: record.startDate ? moment(record.startDate) : null,
                    endDate: record.endDate ? moment(record.endDate) : null,
                    longTerm: record.longTerm,
                    subject: record.subject,
                    summary: record.summary,
                    organizer: record.organizer,
                    exhibitor: record.exhibitor,
                    location: record.location,
                    approvalOrg: record.approvalOrg,
                    approvalNo: record.approvalNo,
                    hallCode: record.hallCode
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
        focusCabinet(record) {
            this.$message.info(`已定位至展柜 ${record.code}`);
        },
        downloadCollections() {
            this.$message.success("当前展览藏品信息已准备下载。");
        },
        saveRecord() {
            if (!this.form.name || !this.form.type || !this.form.startDate || !this.form.hallCode) {
                this.$message.warning("请完善展览名称、展览类型、起始时间和所在展厅。");
                return;
            }

            const payload = {
                id: this.editingId || `EX-${Date.now()}`,
                name: this.form.name,
                type: this.form.type,
                hallCode: this.form.hallCode,
                subject: this.form.subject,
                startDate: this.formatDate(this.form.startDate),
                endDate: this.form.longTerm ? null : this.formatDate(this.form.endDate),
                longTerm: this.form.longTerm,
                summary: this.form.summary,
                organizer: this.form.organizer,
                exhibitor: this.form.exhibitor,
                location: this.form.location,
                approvalOrg: this.form.approvalOrg,
                approvalNo: this.form.approvalNo
            };

            if (this.editingId) {
                this.records = this.records.map((item) => (item.id === this.editingId ? payload : item));
            } else {
                this.records = [payload].concat(this.records);
            }

            this.$message.success(this.editingId ? "展览信息已更新。" : "展览信息已新增。");
            this.closeDialog();
        },
        removeRecord(id) {
            this.records = this.records.filter((item) => item.id !== id);
            this.$message.success("展览记录已删除。");
        }
    }
};
</script>

<style scoped>
.exhibition-toolbar {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
    
}

.exhibition-toolbar__fields {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
}

.exhibition-toolbar__actions {
    align-items: center;
    justify-content: flex-end;
    gap: 12px;
    min-width: 250px;
}

.monitor-text {
    color: #5b6f88;
}

.exhibition-form {
    display: flex;
    flex-direction: column;
    gap: 18px;
}

.form-grid {
    display: grid;
    gap: 16px 28px;
}

.form-grid--single {
    grid-template-columns: 1fr;
}

.form-grid--double {
    grid-template-columns: repeat(2, minmax(0, 1fr));
}

.form-grid--triple {
    grid-template-columns: 1.1fr 1.9fr;
}

.form-item {
    display: flex;
    align-items: center;
    gap: 12px;
}

.form-item>label {
    width: 132px;
    flex: 0 0 132px;
    text-align: right;
    color: #4f6078;
}

.form-item :deep(.ant-input),
.form-item :deep(.ant-select),
.form-item :deep(.ant-calendar-picker) {
    flex: 1;
}

.form-item--textarea {
    align-items: flex-start;
}

.form-item--textarea :deep(.ant-input) {
    min-height: 80px;
}

.form-item--range {
    align-items: flex-start;
}

.range-pickers {
    flex: 1;
    display: grid;
    grid-template-columns: 1fr 18px 1fr auto;
    align-items: center;
    gap: 10px;
}

.range-divider {
    text-align: center;
    color: #91a0b5;
}

.required-star {
    color: #ff6b6b;
}

.detail-block {
    margin-top: 4px;
}

.detail-block__label {
    margin-bottom: 10px;
    color: #44566f;
}

.detail-block__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
}

.download-link {
    color: #f3a43b;
}

.exhibition-form__footer {
    display: flex;
    justify-content: center;
    gap: 14px;
    padding-top: 8px;
}

@media (max-width: 1440px) {
    .exhibition-toolbar__fields {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .exhibition-toolbar {
        flex-direction: column;
    }

    .exhibition-toolbar__actions {
        width: 100%;
    }
}
</style>