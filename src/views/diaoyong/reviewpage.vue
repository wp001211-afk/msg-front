<template>
    <div class="compact-list-page"  style="padding: 20px;">
        <PageHeaderCard title="调用审批" description="集中处理馆内外藏品调用申请，统一查看状态、时间安排和审批动作。">
            <template slot="extra">
                <a-button class="soft-action" @click="resetFilters">重置</a-button>
                <a-button class="sunset-action" @click="batchExport">导出</a-button>
                <a-button type="primary" class="ocean-action" @click="$router.push('/collections/call')">新建调用</a-button>
            </template>
        </PageHeaderCard>

        <a-row :gutter="16" class="summary-row">
            <a-col v-for="card in summaryCards" :key="card.label" :xl="6" :md="12" :xs="24">
                <a-card :bordered="false" class="page-card summary-card">
                    <div class="summary-label">{{ card.label }}</div>
                    <div class="summary-value">{{ card.value }}</div>
                    <div class="summary-meta">{{ card.meta }}</div>
                </a-card>
            </a-col>
        </a-row>

        <a-card class="page-card list-filter-card" :bordered="false">
            <a-row :gutter="16">
                <a-col :xl="6" :md="12">
                    <a-input v-model="filters.recordNo" placeholder="单号 / 关键字" />
                </a-col>
                <a-col :xl="5" :md="12">
                    <a-select v-model="filters.loanType" allow-clear placeholder="调用类型" style="width: 100%">
                        <a-select-option value="internal">馆内</a-select-option>
                        <a-select-option value="external">馆外</a-select-option>
                    </a-select>
                </a-col>
                <a-col :xl="5" :md="12">
                    <a-select v-model="filters.approvalStatus" allow-clear placeholder="审核状态" style="width: 100%">
                        <a-select-option value="pending">待审核</a-select-option>
                        <a-select-option value="reviewing">审核中</a-select-option>
                        <a-select-option value="approved">已通过</a-select-option>
                        <a-select-option value="archived">已归档</a-select-option>
                    </a-select>
                </a-col>
                <a-col :xl="5" :md="12">
                    <a-input v-model="filters.department" placeholder="调用部门 / 单位" />
                </a-col>
                <a-col :xl="3" :md="12">
                    <a-button type="primary" block icon="search">查询</a-button>
                </a-col>
            </a-row>
        </a-card>

        <a-card class="page-card table-fill-card" :bordered="false">
            <div class="page-toolbar">
                <div class="page-toolbar-left soft-text">
                    当前命中 {{ filteredRecords.length }} 条记录，其中 {{ pendingCount }} 条待处理。
                </div>
                <div class="page-toolbar-right">
                    <a-button class="violet-action" @click="remindBatch">一键催办</a-button>
                </div>
            </div>

            <a-table row-key="recordNo" :data-source="filteredRecords" :columns="columns"
                :pagination="{ pageSize: 8, showSizeChanger: true, showQuickJumper: true, showTotal: (total) => `共${total}条`, pageSizeOptions: ['8', '16', '24'] }"
                :scroll="{ x: 1680 }">
                <template slot="index" slot-scope="text, record, index">
                    {{ index + 1 }}
                </template>
                <template slot="loanType" slot-scope="text">
                    <a-tag :color="text === 'internal' ? 'blue' : 'purple'">{{ loanTypeLabel(text) }}</a-tag>
                </template>
                <template slot="approvalStatus" slot-scope="text">
                    <a-tag :color="statusColor(text)">{{ approvalLabel(text) }}</a-tag>
                </template>
                <template slot="priority" slot-scope="text">
                    <a-tag :color="priorityColor(text)">{{ priorityLabel(text) }}</a-tag>
                </template>
                <template slot="action" slot-scope="text, record">
                    <div class="table-actions">
                        <a-button size="small" class="table-button ocean-action" @click="goView(record)">查看</a-button>
                        <a-button size="small" class="table-button mint-action"
                            :disabled="['approved', 'archived'].includes(record.approvalStatus)"
                            @click="approve(record)">
                            通过
                        </a-button>
                        <a-button size="small" class="table-button amber-action"
                            :disabled="record.approvalStatus === 'archived'" @click="reject(record)">
                            退回
                        </a-button>
                        <a-button size="small" class="table-button violet-action" @click="remind(record)">催办</a-button>
                    </div>
                </template>
            </a-table>
        </a-card>
    </div>
</template>

<script>
import PageHeaderCard from "@/component/PageHeaderCard.vue";
import { collectionCallRecords } from "@/mock/collectionCallRecords";

export default {
    name: "CollectionCallReview",
    components: {
        PageHeaderCard
    },
    data() {
        return {
            filters: {
                recordNo: "",
                loanType: undefined,
                approvalStatus: undefined,
                department: ""
            },
            columns: [
                { title: "序号", key: "index", width: 70, scopedSlots: { customRender: "index" } },
                { title: "单号", dataIndex: "recordNo", width: 190 },
                { title: "类型", dataIndex: "loanType", width: 90, scopedSlots: { customRender: "loanType" } },
                { title: "调用单位", dataIndex: "unitName", width: 190 },
                { title: "调用部门", dataIndex: "department", width: 180 },
                { title: "调用人", dataIndex: "applicant", width: 130 },
                { title: "馆内对接人", dataIndex: "internalContact", width: 140 },
                { title: "调用原因", dataIndex: "reason", width: 300 },
                { title: "调用时间", dataIndex: "loanDate", width: 120 },
                { title: "预计归还", dataIndex: "expectedReturnDate", width: 140 },
                { title: "库房管理员", dataIndex: "storeKeeper", width: 130 },
                { title: "拟定出库", dataIndex: "plannedOutDate", width: 140 },
                { title: "优先级", dataIndex: "priority", width: 100, scopedSlots: { customRender: "priority" } },
                { title: "状态", dataIndex: "approvalStatus", width: 110, scopedSlots: { customRender: "approvalStatus" } },
                { title: "操作", key: "action", fixed: "right", width: 320, scopedSlots: { customRender: "action" } }
            ],
            sourceData: collectionCallRecords
        };
    },
    computed: {
        filteredRecords() {
            return this.sourceData.filter((item) => {
                return (
                    this.includes(item.recordNo, this.filters.recordNo) &&
                    this.includesAny([item.unitName, item.department], this.filters.department) &&
                    this.equals(item.loanType, this.filters.loanType) &&
                    this.equals(item.approvalStatus, this.filters.approvalStatus)
                );
            });
        },
        pendingCount() {
            return this.sourceData.filter((item) => ["pending", "reviewing"].includes(item.approvalStatus)).length;
        },
        summaryCards() {
            return [
                { label: "待审核", value: this.sourceData.filter((item) => item.approvalStatus === "pending").length, meta: "优先处理高优先级和临近出库时间的单据。" },
                { label: "审核中", value: this.sourceData.filter((item) => item.approvalStatus === "reviewing").length, meta: "等待部门负责人或典藏负责人进一步确认。" },
                { label: "待归档", value: this.sourceData.filter((item) => item.approvalStatus === "approved").length, meta: "已通过的调用单仍需补齐协议和交接材料。" },
                { label: "今日队列", value: 6, meta: "含馆内研究调用与馆外展览调用两类任务。" }
            ];
        }
    },
    methods: {
        includes(source, keyword) {
            return !keyword || String(source).toLowerCase().indexOf(String(keyword).toLowerCase()) > -1;
        },
        includesAny(sources, keyword) {
            return !keyword || sources.some((item) => this.includes(item, keyword));
        },
        equals(source, target) {
            return !target || source === target;
        },
        loanTypeLabel(type) {
            return type === "internal" ? "馆内" : "馆外";
        },
        approvalLabel(status) {
            return {
                pending: "待审核",
                reviewing: "审核中",
                approved: "已通过",
                archived: "已归档"
            }[status] || status;
        },
        priorityLabel(priority) {
            return {
                high: "高",
                medium: "中",
                low: "低"
            }[priority] || priority;
        },
        resetFilters() {
            this.filters = {
                recordNo: "",
                loanType: undefined,
                approvalStatus: undefined,
                department: ""
            };
        },
        statusColor(status) {
            return {
                pending: "gold",
                reviewing: "processing",
                approved: "green",
                archived: "cyan"
            }[status] || "default";
        },
        priorityColor(priority) {
            return {
                high: "red",
                medium: "orange",
                low: "blue"
            }[priority] || "default";
        },
        goView(record) {
            this.$router.push({ path: "/collections/call", query: { mode: "view", record: record.recordNo, from: "review" } });
        },
        approve(record) {
            this.$message.success(`调用单 ${record.recordNo} 已审核通过。`);
        },
        reject(record) {
            this.$message.warning(`调用单 ${record.recordNo} 已退回补充材料。`);
        },
        remind(record) {
            this.$message.success(`已向 ${record.recordNo} 发送催办提醒。`);
        },
        remindBatch() {
            this.$message.success("已对待审核记录发起批量催办。");
        },
        batchExport() {
            this.$message.success("审核列表导出任务已创建。");
        }
    }
};
</script>

<style scoped>
.summary-row {
    margin-bottom: 16px;
}

.summary-card {
    overflow: hidden;
    border-radius: 9px;
    background:
        radial-gradient(circle at top right, rgba(74, 144, 226, 0.18), transparent 30%),
        linear-gradient(145deg, #ffffff 0%, #f6f9ff 100%);
}

.summary-label {
    color: #6c7b91;
    font-size: 13px;
}

.summary-value {
    margin-top: 14px;
    color: #183b67;
    font-size: 30px;
    font-weight: 700;
}

.summary-meta {
    margin-top: 10px;
    color: #7b8ba4;
    line-height: 1.6;
}

.table-actions {
    display: flex;
    gap: 8px;
    flex-wrap: nowrap;
    white-space: nowrap;
}

.table-button {
    border: 0;
    color: #fff;
}

.ocean-action {
    border: 0;
    color: #fff;
    background: linear-gradient(135deg, #2f80ed 0%, #42b7ff 100%);
}

.mint-action {
    border: 0;
    color: #fff;
    background: linear-gradient(135deg, #19b47b 0%, #4fd1a1 100%);
}

.amber-action {
    border: 0;
    color: #fff;
    background: linear-gradient(135deg, #ff8a34 0%, #ffb44f 100%);
}

.violet-action {
    border: 0;
    color: #fff;
    background: linear-gradient(135deg, #6f59ff 0%, #9f7bff 100%);
}

.sunset-action {
    border: 0;
    color: #fff;
    background: linear-gradient(135deg, #ff6b6b 0%, #ff8f5a 100%);
}

.soft-action {
    color: #31567f;
    border-color: #c8d7eb;
    background: linear-gradient(135deg, #ffffff 0%, #eef5ff 100%);
}
</style>