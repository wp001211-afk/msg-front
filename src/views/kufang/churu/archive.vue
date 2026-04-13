<template>
    <div class="storage-workspace compact-list-page">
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
                    <div class="storage-list-toolbar__title">出入库档案查询</div>
                    <div class="storage-list-toolbar__desc">检索历次藏品出入库档案和交接记录。当前共 {{ filteredRows.length }} 条记录。</div>
                </div>
                <div class="storage-list-toolbar__actions">
                    <a-button class="ocean-action" icon="eye" @click="handleAction('view')">查看档案</a-button>
                    <a-button class="soft-action" icon="download" @click="handleAction('export')">导出</a-button>
                </div>
            </div>

            <a-table :data-source="filteredRows" :columns="columns" :pagination="paginationConfig"
                :row-selection="rowSelection" :row-key="recordKey" :scroll="{ x: tableScrollX }">
                <template slot="indexCell" slot-scope="text, record, index">{{ index + 1 }}</template>
                <template slot="directionCell" slot-scope="text"><a-tag :color="directionColor(text)">{{ text || "流程"
                        }}</a-tag></template>
            </a-table>
        </a-card>

        <a-modal :visible="dialogVisible" title="查看档案 - 出入库档案查询" ok-text="确定" cancel-text="取消" :width="980"
            @ok="closeDialog" @cancel="closeDialog">
            <div class="storage-dialog__summary">
                <div v-for="item in dialogSummary" :key="item.label" class="storage-dialog__summary-item">
                    <div class="storage-dialog__summary-label">{{ item.label }}</div>
                    <div class="storage-dialog__summary-value">{{ item.value }}</div>
                </div>
            </div>
        </a-modal>
    </div>
</template>

<script>
import { movementArchiveRows } from "@/mock/storageModuleData";

const columns = [
    { title: "序", key: "index", width: 60, scopedSlots: { customRender: "indexCell" } },
    { title: "单号", dataIndex: "number", width: 180 },
    { title: "类型", dataIndex: "type", width: 90, scopedSlots: { customRender: "directionCell" } },
    { title: "出/入库", dataIndex: "direction", width: 90, scopedSlots: { customRender: "directionCell" } },
    { title: "原因", dataIndex: "reason", width: 340 },
    { title: "移交单位", dataIndex: "transferOrg", width: 140 },
    { title: "移交人", dataIndex: "transferPerson", width: 110 },
    { title: "接收单位", dataIndex: "receiveOrg", width: 140 },
    { title: "接收人", dataIndex: "receiver", width: 110 },
    { title: "时间", dataIndex: "actionAt", width: 120 },
    { title: "备注", dataIndex: "note", width: 220 }
];

export default {
    name: "StorageMovementArchive",
    data() {
        return {
            rows: movementArchiveRows.map((item) => Object.assign({}, item)),
            filters: { direction: undefined, number: "", type: undefined, actionAt: "" },
            selectedRowKeys: [],
            dialogVisible: false,
            dialogRecord: null,
            columns,
            filterFields: [
                { key: "direction", label: "出/入库", type: "select", placeholder: "请选择", options: ["出库", "入库"] },
                { key: "number", label: "单号", type: "input", placeholder: "输入关键词" },
                { key: "type", label: "类型", type: "select", placeholder: "请选择类型", options: ["调用", "修复", "展览", "征集"] },
                { key: "actionAt", label: "年代", type: "input", placeholder: "请输入年份或月份" }
            ]
        };
    },
    computed: {
        filteredRows() {
            return this.rows.filter((row) => {
                return (
                    this.matchesSelect(row.direction, this.filters.direction) &&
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
        dialogSummary() {
            const record = this.dialogRecord || {};
            return [
                { label: "页面名称", value: "出入库档案查询" },
                { label: "单号", value: record.number || "-" },
                { label: "类型", value: record.type || "-" },
                { label: "出/入库", value: record.direction || "-" },
                { label: "原因", value: record.reason || "-" },
                { label: "时间", value: record.actionAt || "-" }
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
            this.$message.success("已按当前条件检索出入库档案");
        },
        selectedRecords() {
            return this.rows.filter((row) => this.selectedRowKeys.includes(this.recordKey(row)));
        },
        handleAction(mode) {
            if (mode === "export") {
                this.$message.success("出入库档案导出任务已创建");
                return;
            }
            const record = this.selectedRecords()[0] || this.filteredRows[0] || null;
            if (!record) {
                this.$message.warning("请先勾选一条记录");
                return;
            }
            this.dialogRecord = record;
            this.dialogVisible = true;
        },
        closeDialog() {
            this.dialogVisible = false;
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

.storage-dialog__summary {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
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