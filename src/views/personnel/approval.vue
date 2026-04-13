<template>
    <div class="compact-list-page person-access-page" style="padding: 20px;">
        <a-card class="page-card table-fill-card" :bordered="false">
            <div class="person-access-toolbar">
                <div class="person-access-toolbar__actions">
                    <a-button class="ocean-action" @click="openSelectedRecord">审批</a-button>
                    <a-button class="soft-action" @click="exportRows">导出</a-button>
                </div>

                <div class="person-access-toolbar__filters">
                    <div class="person-access-filter">
                        <span class="person-access-filter__label">单号</span>
                        <a-input v-model="filters.recordNo" placeholder="请输入关键字" />
                    </div>
                    <div class="person-access-filter">
                        <span class="person-access-filter__label">审批状态</span>
                        <a-select v-model="filters.approvalStatus" allow-clear placeholder="请选择" style="width: 100%">
                            <a-select-option v-for="item in approvalStatusOptions" :key="item" :value="item">{{ item
                                }}</a-select-option>
                        </a-select>
                    </div>
                    <div class="person-access-filter">
                        <span class="person-access-filter__label">调用事由</span>
                        <a-input v-model="filters.reason" placeholder="请输入关键字" />
                    </div>
                    <a-button type="primary" class="ocean-action" icon="search" @click="handleSearch">查询</a-button>
                </div>
            </div>

            <a-table :columns="columns" :data-source="filteredRows" :row-selection="rowSelection"
                :pagination="paginationConfig" :row-key="recordKey">
                <template slot="indexCell" slot-scope="text, record, index">
                    {{ index + 1 + (currentPage - 1) * pageSize }}
                </template>
                <template slot="statusCell" slot-scope="text">
                    <a-tag :color="statusColorMap[text] || 'blue'">{{ text }}</a-tag>
                </template>
            </a-table>
        </a-card>

        <a-modal :visible="modalVisible" title="人员进出库审批" :width="920" :footer="null" :destroyOnClose="false"
            @cancel="closeModal">
            <div v-if="activeRecord" class="approval-modal">
                <a-row :gutter="16">
                    <a-col :xl="12" :md="12" :sm="24">
                        <div class="field-block field-block--stack">
                            <label>单号</label>
                            <a-input :value="activeRecord.recordNo" disabled />
                        </div>
                    </a-col>
                    <a-col :xl="12" :md="12" :sm="24">
                        <div class="field-block field-block--stack">
                            <label>入库人员</label>
                            <a-input :value="activeRecord.personName" disabled />
                        </div>
                    </a-col>
                    <a-col :xl="12" :md="12" :sm="24">
                        <div class="field-block field-block--stack">
                            <label>进库时间</label>
                            <a-input :value="activeRecord.entryTime" disabled />
                        </div>
                    </a-col>
                    <a-col :xl="12" :md="12" :sm="24">
                        <div class="field-block field-block--stack">
                            <label>离库时间</label>
                            <a-input :value="activeRecord.leaveTime" disabled />
                        </div>
                    </a-col>
                    <a-col :span="24">
                        <div class="field-block field-block--stack">
                            <label>当前审批状态</label>
                            <a-input :value="activeRecord.approvalStatus" disabled />
                        </div>
                    </a-col>
                    <a-col :span="24">
                        <div class="field-block field-block--stack">
                            <label>事由</label>
                            <a-textarea :value="activeRecord.reason" :rows="6" disabled />
                        </div>
                    </a-col>
                    <a-col :span="24">
                        <div class="field-block field-block--stack">
                            <label>审批意见</label>
                            <a-textarea v-model="approvalRemark" :rows="5" placeholder="请输入审批意见" />
                        </div>
                    </a-col>
                </a-row>

                <div class="approval-modal__footer">
                    <a-button class="soft-action" @click="closeModal">取消</a-button>
                    <a-button class="sunset-action" @click="submitApproval('已退回')">退回</a-button>
                    <a-button type="primary" class="ocean-action" @click="submitApproval('已通过')">通过</a-button>
                </div>
            </div>
        </a-modal>
    </div>
</template>

<script>
import {
    approvePersonAccessApplication,
    getPersonAccessApplications,
    personAccessApprovalStatusOptions
} from "@/mock/personnelAccessData";

export default {
    name: "PersonAccessApproval",
    data() {
        return {
            filters: {
                recordNo: "",
                approvalStatus: "未审核",
                reason: ""
            },
            rows: [],
            approvalStatusOptions: personAccessApprovalStatusOptions,
            selectedRowKeys: [],
            currentPage: 1,
            pageSize: 20,
            modalVisible: false,
            activeRecord: null,
            approvalRemark: "",
            statusColorMap: {
                未审核: "orange",
                审批中: "blue",
                已通过: "green",
                已退回: "red"
            },
            columns: [
                { title: "序", key: "index", width: 70, scopedSlots: { customRender: "indexCell" } },
                { title: "调用单号", dataIndex: "recordNo", width: 220 },
                { title: "入库人员", dataIndex: "personName", width: 180 },
                { title: "事由", dataIndex: "reason" },
                { title: "进库时间", dataIndex: "entryTime", width: 140 },
                { title: "离库时间", dataIndex: "leaveTime", width: 140 },
                { title: "状态", dataIndex: "approvalStatus", width: 120, scopedSlots: { customRender: "statusCell" } }
            ]
        };
    },
    computed: {
        filteredRows() {
            return this.rows.filter((item) => {
                return (
                    this.includes(item.recordNo, this.filters.recordNo) &&
                    this.includes(item.reason, this.filters.reason) &&
                    this.equals(item.approvalStatus, this.filters.approvalStatus)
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
            return {
                current: this.currentPage,
                pageSize: this.pageSize,
                total: this.filteredRows.length,
                showSizeChanger: true,
                showQuickJumper: true,
                pageSizeOptions: ["20", "50", "100"],
                showTotal: (total) => `共 ${total} 条`,
                onChange: (page, pageSize) => {
                    this.currentPage = page;
                    this.pageSize = pageSize;
                },
                onShowSizeChange: (page, pageSize) => {
                    this.currentPage = 1;
                    this.pageSize = pageSize;
                }
            };
        }
    },
    created() {
        this.loadRows();
    },
    methods: {
        loadRows() {
            this.rows = getPersonAccessApplications();
        },
        recordKey(record) {
            return record.recordNo;
        },
        includes(source, keyword) {
            return !keyword || String(source || "").toLowerCase().includes(String(keyword).toLowerCase());
        },
        equals(source, target) {
            return !target || source === target;
        },
        handleSearch() {
            this.currentPage = 1;
            this.$message.success("已按当前条件筛选人员进出库审批记录");
        },
        openSelectedRecord() {
            if (this.selectedRowKeys.length !== 1) {
                this.$message.warning("请选择一条申请记录后再进行审批");
                return;
            }
            const record = this.rows.find((item) => item.recordNo === this.selectedRowKeys[0]);
            if (!record) {
                this.$message.warning("未找到对应的审批记录");
                return;
            }
            this.activeRecord = { ...record };
            this.approvalRemark = record.approvalRemark || "";
            this.modalVisible = true;
        },
        exportRows() {
            this.$message.success("人员进出库审批列表导出任务已创建");
        },
        closeModal() {
            this.modalVisible = false;
            this.activeRecord = null;
            this.approvalRemark = "";
        },
        submitApproval(nextStatus) {
            if (!this.activeRecord) {
                return;
            }
            approvePersonAccessApplication(this.activeRecord.recordNo, {
                approvalStatus: nextStatus,
                approvalRemark: this.approvalRemark
            });
            this.loadRows();
            this.selectedRowKeys = [];
            this.closeModal();
            this.$message.success(nextStatus === "已通过" ? "审批已通过" : "审批已退回");
        }
    }
};
</script>

<style scoped>
.person-access-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 12px;
}

.person-access-toolbar__actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
}

.person-access-toolbar__filters {
    display: grid;
    grid-template-columns: 260px 220px 260px auto;
    gap: 10px;
    align-items: center;
    flex: 1;
    justify-content: end;
}

.person-access-filter {
    display: grid;
    grid-template-columns: 72px minmax(0, 1fr);
    align-items: center;
    gap: 8px;
}

.person-access-filter__label {
    color: #17365d;
    font-weight: 700;
    text-align: right;
}

.approval-modal__footer {
    margin-top: 12px;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}

@media (max-width: 1500px) {
    .person-access-toolbar {
        flex-direction: column;
        align-items: stretch;
    }

    .person-access-toolbar__filters {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 768px) {

    .person-access-toolbar__filters,
    .person-access-filter {
        grid-template-columns: minmax(0, 1fr);
    }

    .person-access-filter__label {
        text-align: left;
    }
}
</style>