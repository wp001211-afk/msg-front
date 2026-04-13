<template>
    <div class="storage-page compact-list-page" style="padding: 20px;">
        <a-card :bordered="false" class="page-card storage-panel">
            <div class="storage-filter-bar">
                <div class="storage-filter-grid">
                    <div v-for="field in filterFields" :key="field.key" class="storage-filter-item">
                        <div class="storage-filter-item__label">{{ field.label }}</div>
                        <div class="storage-filter-item__control">
                            <a-input v-if="field.type === 'input'" v-model="filters[field.key]"
                                :placeholder="field.placeholder" />
                            <a-select v-else v-model="filters[field.key]" allow-clear :placeholder="field.placeholder"
                                style="width: 100%">
                                <a-select-option v-for="option in field.options" :key="option" :value="option">{{ option
                                    }}</a-select-option>
                            </a-select>
                        </div>
                    </div>
                </div>
                <div class="storage-filter-actions">
                    <a-button class="soft-action" @click="resetFilters">重置</a-button>
                    <a-button class="ocean-action" icon="search" @click="notifySearch">查询</a-button>
                </div>
            </div>
        </a-card>

        <a-card :bordered="false" class="page-card storage-panel storage-panel--table">
            <div class="storage-toolbar">
                <div>
                    <div class="storage-toolbar__title">藏品修复申请</div>
                    <div class="storage-toolbar__desc">发起藏品修复出入库申请和修复方案录入，当前共 {{ filteredRows.length }} 条记录。</div>
                </div>
                <div class="storage-filter-actions">
                    <a-button class="ocean-action" icon="plus" @click="openDialog('create')">新增申请</a-button>
                    <a-button class="soft-action" icon="eye" @click="openDialog('view')">查看</a-button>
                </div>
            </div>

            <a-table :data-source="filteredRows" :columns="columns" :pagination="pagination"
                :row-selection="rowSelection" :row-key="recordKey" :scroll="{ x: 1700 }">
                <template slot="indexCell" slot-scope="text, record, index">{{ index + 1 }}</template>
                <template slot="directionCell" slot-scope="text"><a-tag :color="text === '入库' ? 'green' : 'orange'">{{
                        text || "流程" }}</a-tag></template>
                <template slot="statusCell" slot-scope="text"><span class="status-pill"
                        :class="statusClassName(text)">{{ text || "待处理" }}</span></template>
            </a-table>
        </a-card>

        <a-modal :visible="dialogVisible" :title="dialogTitle" :width="980" ok-text="确定" cancel-text="取消"
            @ok="confirmDialog" @cancel="closeDialog">
            <div class="storage-steps">
                <div v-for="(step, index) in steps" :key="step" class="storage-step"
                    :class="{ 'storage-step--active': index === 0 }">
                    <span class="storage-step__index">{{ index + 1 }}</span>
                    <span>{{ step }}</span>
                </div>
            </div>
            <div class="storage-summary">
                <div v-for="item in summaryItems" :key="item.label" class="storage-summary__item">
                    <div class="storage-summary__label">{{ item.label }}</div>
                    <div class="storage-summary__value">{{ item.value }}</div>
                </div>
            </div>
            <a-textarea v-model="dialogRemark" :rows="4" placeholder="补充修复申请说明、出入库安排或备注" />
        </a-modal>
    </div>
</template>

<script>
import { collectionRepairRows } from "@/mock/storageModuleData";

const STATUS_OPTIONS = ["新增", "待审批", "审批中", "已完成", "已归档"];

export default {
    name: "StorageRestorationApply",
    data() {
        return {
            rows: collectionRepairRows.map((item) => ({ ...item })),
            filters: { direction: undefined, status: undefined, number: "" },
            selectedRowKeys: [],
            dialogVisible: false,
            dialogMode: "view",
            dialogRecord: null,
            dialogRemark: "",
            steps: ["组建修复档案", "审批流程", "通知库房管理员"],
            filterFields: [
                { key: "direction", label: "出/入库", type: "select", placeholder: "请选择出/入库", options: ["出库", "入库"] },
                { key: "status", label: "审批状态", type: "select", placeholder: "请选择审批状态", options: STATUS_OPTIONS },
                { key: "number", label: "单号", type: "input", placeholder: "输入关键字" }
            ],
            columns: [
                { title: "序", key: "index", width: 60, scopedSlots: { customRender: "indexCell" }, fixed: "left" },
                { title: "单号", dataIndex: "number", width: 180 },
                { title: "项目名称", dataIndex: "projectName", width: 180 },
                { title: "项目申请人", dataIndex: "applicant", width: 120 },
                { title: "出/入库", dataIndex: "direction", width: 90, scopedSlots: { customRender: "directionCell" } },
                { title: "藏品名称", dataIndex: "name", width: 180 },
                { title: "藏品编号", dataIndex: "code", width: 100 },
                { title: "类别一级", dataIndex: "category1", width: 110 },
                { title: "类别二级", dataIndex: "category2", width: 120 },
                { title: "类别三级", dataIndex: "category3", width: 100 },
                { title: "质地", dataIndex: "material", width: 90 },
                { title: "尺寸", dataIndex: "size", width: 220 },
                { title: "状态", dataIndex: "status", width: 100, scopedSlots: { customRender: "statusCell" } }
            ]
        };
    },
    computed: {
        filteredRows() {
            return this.rows.filter((row) => (!this.filters.direction || row.direction === this.filters.direction) && (!this.filters.status || row.status === this.filters.status) && (!this.filters.number || String(row.number || "").includes(this.filters.number)));
        },
        rowSelection() {
            return { selectedRowKeys: this.selectedRowKeys, onChange: (keys) => { this.selectedRowKeys = keys; } };
        },
        pagination() {
            return { pageSize: 10, showSizeChanger: true, showQuickJumper: true, showTotal: (total) => `共${total}条`, pageSizeOptions: ["10", "20", "30", "50"] };
        },
        dialogTitle() {
            return this.dialogMode === "create" ? "新增申请 - 藏品修复申请" : "查看 - 藏品修复申请";
        },
        summaryItems() {
            const record = this.dialogRecord || {};
            return [
                { label: "页面名称", value: "藏品修复申请" },
                { label: "当前操作", value: this.dialogMode === "create" ? "新增申请" : "查看" },
                { label: "单号", value: record.number || `AUTO${String(Date.now()).slice(-8)}` },
                { label: "项目名称", value: record.projectName || "藏品修复项目" },
                { label: "出/入库", value: record.direction || "出库" },
                { label: "状态", value: record.status || "新增" }
            ];
        }
    },
    methods: {
        recordKey(record) { return record.key || record.number; },
        resetFilters() { this.filters = { direction: undefined, status: undefined, number: "" }; },
        notifySearch() { this.$message.success("已按当前条件检索藏品修复申请"); },
        statusClassName(text) {
            if ((text || "").includes("完成") || (text || "").includes("归档")) return "status-pill--success";
            if ((text || "").includes("审批") || (text || "").includes("新增")) return "status-pill--processing";
            return "status-pill--default";
        },
        openDialog(mode) {
            const record = this.rows.find((row) => this.selectedRowKeys.includes(this.recordKey(row))) || this.filteredRows[0] || null;
            if (mode !== "create" && !record) return this.$message.warning("请先勾选一条记录");
            this.dialogMode = mode;
            this.dialogRecord = record;
            this.dialogRemark = "";
            this.dialogVisible = true;
        },
        closeDialog() { this.dialogVisible = false; },
        confirmDialog() {
            if (this.dialogMode === "create") {
                const seed = this.rows[0] || {};
                this.rows = [{ ...seed, key: `repair-apply-${Date.now()}`, number: `AUTO${String(Date.now()).slice(-8)}`, status: "新增" }].concat(this.rows);
            }
            this.$message.success(`${this.dialogTitle}已处理`);
            this.dialogVisible = false;
        }
    }
};
</script>

<style scoped>
.storage-panel {
    border-radius: 11px;
    box-shadow: 0 18px 45px rgba(31, 58, 104, 0.08);
}

.storage-panel--table {
    min-height: calc(100vh - 320px);
}

.storage-filter-bar,
.storage-toolbar {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 18px;
}

.storage-filter-grid {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px 22px;
}

.storage-filter-item {
    display: grid;
    grid-template-columns: 86px minmax(0, 1fr);
    align-items: center;
    gap: 10px;
}

.storage-filter-item__label {
    color: #15365d;
    font-size: 14px;
    font-weight: 700;
    text-align: right;
}

.storage-toolbar {
    margin-bottom: 14px;
    align-items: center;
}

.storage-toolbar__title {
    color: #17365d;
    font-size: 18px;
    font-weight: 700;
}

.storage-toolbar__desc {
    margin-top: 4px;
    color: var(--text-secondary);
    font-size: 13px;
    line-height: 1.7;
}

.storage-filter-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    white-space: nowrap;
}

.status-pill {
    display: inline-flex;
    align-items: center;
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
}

.status-pill--success {
    color: #237804;
    background: #f6ffed;
}

.status-pill--processing {
    color: #0958d9;
    background: #e6f4ff;
}

.status-pill--default {
    color: #5c6b7a;
    background: #f2f4f8;
}

.storage-steps,
.storage-summary {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
}

.storage-steps {
    margin-bottom: 18px;
}

.storage-step,
.storage-summary__item {
    border: 1px solid rgba(226, 234, 244, 0.9);
    border-radius: 10px;
    padding: 12px;
    background: #f9fbff;
}

.storage-step {
    display: flex;
    align-items: center;
    gap: 10px;
    color: #6a7d95;
}

.storage-step--active {
    border-color: rgba(58, 115, 232, 0.25);
    background: linear-gradient(135deg, rgba(58, 115, 232, 0.12), rgba(112, 87, 255, 0.08));
    color: #163b6e;
}

.storage-step__index {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: rgba(58, 115, 232, 0.12);
    color: #1658c1;
    font-size: 12px;
    font-weight: 700;
}

.storage-summary {
    margin-bottom: 14px;
}

.storage-summary__label {
    color: var(--text-secondary);
    font-size: 12px;
}

.storage-summary__value {
    margin-top: 6px;
    color: #17365d;
    font-size: 14px;
    font-weight: 700;
}

@media (max-width: 1500px) {

    .storage-filter-grid,
    .storage-steps,
    .storage-summary {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 1200px) {

    .storage-filter-bar,
    .storage-toolbar {
        flex-direction: column;
        align-items: stretch;
    }

    .storage-filter-grid,
    .storage-steps,
    .storage-summary {
        grid-template-columns: 1fr;
    }
}
</style>