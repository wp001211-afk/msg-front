<template>
    <div class="storage-workspace compact-list-page"   style="padding: 5px 10px;">
        <a-card :bordered="false" class="page-card storage-filter-card">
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
                    <a-button class="ocean-action" icon="search" @click="notifySearch">搜索</a-button>
                </div>
            </div>
        </a-card>

        <a-card :bordered="false" class="page-card storage-table-card">
            <div class="storage-list-toolbar">
                <div class="storage-list-toolbar__content">
                    <div class="storage-list-toolbar__title">藏品出库</div>
                    <div class="storage-list-toolbar__desc">统一办理藏品出库登记、接收方和交接原因。当前共 {{ filteredRows.length }} 条记录。</div>
                </div>
                <div class="storage-list-toolbar__actions">
                    <a-button class="ocean-action" icon="plus" @click="handleAction('create')">新增出库</a-button>
                    <a-button class="soft-action" icon="eye" @click="handleAction('view')">查看</a-button>
                    <a-button class="soft-action" icon="delete" @click="handleAction('delete')">删除</a-button>
                </div>
            </div>

            <a-table :data-source="filteredRows" :columns="columns" :pagination="paginationConfig"
                :row-selection="rowSelection" :row-key="recordKey" :scroll="{ x: tableScrollX }">
                <template slot="indexCell" slot-scope="text, record, index">{{ index + 1 }}</template>
                <template slot="directionCell" slot-scope="text"><a-tag :color="directionColor(text)">{{ text || "流程"
                        }}</a-tag></template>
                <template slot="statusCell" slot-scope="text"><span class="status-pill"
                        :class="statusClassName(text)">{{ text || "待处理" }}</span></template>
            </a-table>
        </a-card>

        <a-modal :visible="dialogVisible" :title="dialogTitle" ok-text="确定" cancel-text="取消" :width="980"
            @ok="confirmDialog" @cancel="closeDialog">
            <div class="storage-dialog__steps">
                <div v-for="(step, index) in dialogSteps" :key="`${step}-${index}`" class="storage-step"
                    :class="{ 'storage-step--active': index === 0 }">
                    <span class="storage-step__index">{{ index + 1 }}</span>
                    <span>{{ step }}</span>
                </div>
            </div>

            <div class="storage-dialog__summary">
                <div v-for="item in dialogSummary" :key="item.label" class="storage-dialog__summary-item">
                    <div class="storage-dialog__summary-label">{{ item.label }}</div>
                    <div class="storage-dialog__summary-value">{{ item.value }}</div>
                </div>
            </div>

            <a-textarea v-model="dialogRemark" :rows="4" placeholder="补充说明、办理意见或附件备注" />
        </a-modal>
    </div>
</template>

<script>
import { collectionOutboundRows } from "@/mock/storageModuleData";

const columns = [
    { title: "序", key: "index", width: 60, scopedSlots: { customRender: "indexCell" }, fixed: "left" },
    { title: "单号", dataIndex: "number", width: 180 },
    { title: "类型", dataIndex: "type", width: 80, scopedSlots: { customRender: "directionCell" } },
    { title: "移交单位", dataIndex: "transferOrg", width: 120 },
    { title: "移交人", dataIndex: "transferPerson", width: 100 },
    { title: "接收部门", dataIndex: "receiveDept", width: 120 },
    { title: "接收单位", dataIndex: "receiveOrg", width: 120 },
    { title: "接收人", dataIndex: "receiver", width: 100 },
    { title: "原因", dataIndex: "reason", width: 260 },
    { title: "办理时间", dataIndex: "actionAt", width: 110 },
    { title: "预计入库时间", dataIndex: "expectAt", width: 130 },
    { title: "备注", dataIndex: "note", width: 140 },
    { title: "状态", dataIndex: "status", width: 100, scopedSlots: { customRender: "statusCell" } }
];

export default {
    name: "StorageOutbound",
    data() {
        return {
            rows: collectionOutboundRows.map((item) => Object.assign({}, item)),
            filters: { direction: undefined, number: "", type: undefined, actionAt: "" },
            selectedRowKeys: [],
            dialogVisible: false,
            dialogMode: "view",
            dialogRecord: null,
            dialogRemark: "",
            columns,
            filterFields: [
                { key: "direction", label: "出/入库", type: "select", placeholder: "请选择", options: ["出库", "入库"] },
                { key: "number", label: "单号", type: "input", placeholder: "输入关键词" },
                { key: "type", label: "类型", type: "select", placeholder: "请选择类型", options: ["调用", "修复", "展览", "征集"] },
                { key: "actionAt", label: "年代", type: "input", placeholder: "请输入年份或月份" }
            ],
            dialogSteps: ["填写出库信息", "确认交接对象", "同步归库时间"]
        };
    },
    computed: {
        filteredRows() {
            return this.rows.filter((row) => {
                return (
                    this.matchesSelect("出库", this.filters.direction) &&
                    this.matchesText(row.number, this.filters.number) &&
                    this.matchesSelect(row.type, this.filters.type) &&
                    this.matchesText(row.actionAt, this.filters.actionAt)
                );
            });
        },
        rowSelection() {
            return {
                selectedRowKeys: this.selectedRowKeys,
                onChange: (keys) => {
                    this.selectedRowKeys = keys;
                }
            };
        },
        paginationConfig() {
            return { pageSize: 10, showSizeChanger: true, showQuickJumper: true, showTotal: (total) => `共${total}条`, pageSizeOptions: ["10", "20", "30"] };
        },
        tableScrollX() {
            return this.columns.reduce((total, column) => total + (Number(column.width) || 150), 320);
        },
        dialogTitle() {
            return this.dialogMode === "create" ? "新增出库 - 藏品出库" : "查看 - 藏品出库";
        },
        dialogSummary() {
            const record = this.dialogRecord || {};
            return [
                { label: "页面名称", value: "藏品出库" },
                { label: "当前操作", value: this.dialogMode === "create" ? "新增出库" : "查看" },
                { label: "单号", value: record.number || `AUTO${String(Date.now()).slice(-8)}` },
                { label: "移交单位", value: record.transferOrg || "浙江美术馆" },
                { label: "状态", value: record.status || "新增" },
                { label: "办理时间", value: record.actionAt || new Date().toISOString().slice(0, 10) }
            ];
        }
    },
    methods: {
        recordKey(record) {
            return record.key || record.number;
        },
        matchesText(source, keyword) {
            return !keyword || String(source || "").toLowerCase().includes(String(keyword).toLowerCase());
        },
        matchesSelect(source, target) {
            return !target || String(source || "") === String(target);
        },
        resetFilters() {
            this.filters = { direction: undefined, number: "", type: undefined, actionAt: "" };
        },
        notifySearch() {
            this.$message.success("已按当前条件检索藏品出库");
        },
        selectedRecords() {
            return this.rows.filter((row) => this.selectedRowKeys.includes(this.recordKey(row)));
        },
        handleAction(mode) {
            if (mode === "delete") {
                if (!this.selectedRowKeys.length) {
                    this.$message.warning("请先勾选要删除的记录");
                    return;
                }
                this.rows = this.rows.filter((row) => !this.selectedRowKeys.includes(this.recordKey(row)));
                this.selectedRowKeys = [];
                this.$message.success("数据已删除");
                return;
            }
            const record = this.selectedRecords()[0] || this.filteredRows[0] || null;
            if (mode !== "create" && !record) {
                this.$message.warning("请先勾选一条记录");
                return;
            }
            this.dialogMode = mode;
            this.dialogRecord = record;
            this.dialogRemark = "";
            this.dialogVisible = true;
        },
        closeDialog() {
            this.dialogVisible = false;
        },
        confirmDialog() {
            if (this.dialogMode === "create") {
                const seed = this.rows[0] || {};
                this.rows = [Object.assign({}, seed, { key: `outbound-${Date.now()}`, number: `AUTO${String(Date.now()).slice(-8)}`, actionAt: new Date().toISOString().slice(0, 10), status: "新增" })].concat(this.rows);
            }
            this.$message.success(`${this.dialogTitle}已处理`);
            this.dialogVisible = false;
        },
        statusClassName(text) {
            const value = String(text || "");
            if (value.includes("完成") || value.includes("在库") || value.includes("归档")) return "status-pill--success";
            if (value.includes("审批") || value.includes("申请") || value.includes("新增")) return "status-pill--processing";
            if (value.includes("退回") || value.includes("删除")) return "status-pill--danger";
            return "status-pill--default";
        },
        directionColor(text) {
            const value = String(text || "");
            if (value.includes("入库")) return "green";
            if (value.includes("出库")) return "orange";
            if (value.includes("调")) return "blue";
            return "purple";
        }
    }
};
</script>

<style scoped>
.storage-filter-card,
.storage-table-card {
    border-radius: 11px;
    box-shadow: 0 18px 45px rgba(31, 58, 104, 0.08);
}

.storage-filter-bar {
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

.storage-filter-actions,
.storage-list-toolbar__actions {
    display: flex;
    align-items: center;
    gap: 10px;
    white-space: nowrap;
}

.storage-list-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    margin-bottom: 14px;
}

.storage-list-toolbar__title {
    color: #17365d;
    font-size: 18px;
    font-weight: 700;
}

.storage-list-toolbar__desc {
    margin-top: 4px;
    color: var(--text-secondary);
    font-size: 13px;
    line-height: 1.7;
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

.status-pill--danger {
    color: #cf1322;
    background: #fff1f0;
}

.status-pill--default {
    color: #5c6b7a;
    background: #f2f4f8;
}

.storage-dialog__steps {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 16px;
}

.storage-step {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    border-radius: 999px;
    background: #f3f7ff;
    color: #476280;
}

.storage-step--active {
    background: rgba(47, 128, 237, 0.12);
    color: #205ea7;
}

.storage-step__index {
    width: 22px;
    height: 22px;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.95);
    font-size: 12px;
    font-weight: 700;
}

.storage-dialog__summary {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 16px;
}

.storage-dialog__summary-item {
    border: 1px solid rgba(226, 234, 244, 0.9);
    border-radius: 8px;
    padding: 12px;
    background: #f9fbff;
}

.storage-dialog__summary-label {
    color: var(--text-secondary);
    font-size: 12px;
}

.storage-dialog__summary-value {
    margin-top: 6px;
    color: #17365d;
    font-size: 14px;
    font-weight: 700;
}

@media (max-width: 1500px) {

    .storage-filter-grid,
    .storage-dialog__summary {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 1200px) {

    .storage-filter-bar,
    .storage-list-toolbar {
        flex-direction: column;
        align-items: stretch;
    }

    .storage-filter-actions,
    .storage-list-toolbar__actions {
        justify-content: flex-start;
    }
}

@media (max-width: 768px) {

    .storage-filter-grid,
    .storage-dialog__summary {
        grid-template-columns: minmax(0, 1fr);
    }

    .storage-filter-item {
        grid-template-columns: minmax(0, 1fr);
    }

    .storage-filter-item__label {
        text-align: left;
    }
}
</style>