<template>
    <div class="compact-list-page" style="padding: 20px;">
        <PageHeaderCard title="高清图像审批" description="集中处理高清图像信息调用申请，支持查看、通过、退回和催办。">
            <template slot="extra">
                <a-button class="soft-action" @click="resetFilters">重置</a-button>
                <a-button class="sunset-action" @click="exportList">导出</a-button>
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
                    <a-input v-model="filters.requestNo" placeholder="申请单号 / 关键字" />
                </a-col>
                <a-col :xl="5" :md="12">
                    <a-select v-model="filters.requestType" allow-clear placeholder="调用类型" style="width: 100%">
                        <a-select-option value="馆内">馆内</a-select-option>
                        <a-select-option value="馆外">馆外</a-select-option>
                    </a-select>
                </a-col>
                <a-col :xl="5" :md="12">
                    <a-select v-model="filters.approvalStatus" allow-clear placeholder="审核状态" style="width: 100%">
                        <a-select-option value="待审核">待审核</a-select-option>
                        <a-select-option value="审核中">审核中</a-select-option>
                        <a-select-option value="已通过">已通过</a-select-option>
                        <a-select-option value="已归档">已归档</a-select-option>
                    </a-select>
                </a-col>
                <a-col :xl="5" :md="12">
                    <a-input v-model="filters.unitName" placeholder="调用单位" />
                </a-col>
                <a-col :xl="3" :md="12">
                    <a-button type="primary" block icon="search">查询</a-button>
                </a-col>
            </a-row>
        </a-card>

        <a-card class="page-card table-fill-card" :bordered="false">
            <a-table row-key="requestNo" :data-source="filteredRecords" :columns="columns"
                :pagination="{ pageSize: 6, showSizeChanger: true, showQuickJumper: true, showTotal: (total) => `共${total}条`, pageSizeOptions: ['6', '12', '24'] }"
                :scroll="{ x: 1500 }">
                <template slot="approvalStatus" slot-scope="text">
                    <a-tag :color="statusColor(text)">{{ text }}</a-tag>
                </template>
                <template slot="archiveStatus" slot-scope="text">
                    <a-tag :color="archiveColor(text)">{{ text }}</a-tag>
                </template>
                <template slot="action" slot-scope="text, record">
                    <div class="table-actions">
                        <a-button size="small" class="ocean-action table-button" @click="goView(record)">查看</a-button>
                        <a-button size="small" class="mint-action table-button" @click="approve(record)">通过</a-button>
                        <a-button size="small" class="amber-action table-button" @click="reject(record)">退回</a-button>
                        <a-button size="small" class="violet-action table-button" @click="remind(record)">催办</a-button>
                    </div>
                </template>
            </a-table>
        </a-card>
    </div>
</template>

<script>
import PageHeaderCard from "@/component/PageHeaderCard.vue";
import { imageCallRequests } from "@/mock/imageCallData";

export default {
    name: "ImageCallApproval",
    components: {
        PageHeaderCard
    },
    data() {
        return {
            filters: {
                requestNo: "",
                requestType: undefined,
                approvalStatus: undefined,
                unitName: ""
            },
            columns: [
                { title: "申请单号", dataIndex: "requestNo", width: 180 },
                { title: "调用类型", dataIndex: "requestType", width: 90 },
                { title: "调用单位", dataIndex: "unitName", width: 180 },
                { title: "调用部门", dataIndex: "department", width: 140 },
                { title: "申请人", dataIndex: "applicant", width: 120 },
                { title: "调用事由", dataIndex: "reason", width: 320 },
                { title: "申请时间", dataIndex: "requestedAt", width: 120 },
                { title: "预计完成", dataIndex: "expectedAt", width: 120 },
                { title: "审核状态", dataIndex: "approvalStatus", width: 110, scopedSlots: { customRender: "approvalStatus" } },
                { title: "归档状态", dataIndex: "archiveStatus", width: 110, scopedSlots: { customRender: "archiveStatus" } },
                { title: "操作", key: "action", width: 320, fixed: "right", scopedSlots: { customRender: "action" } }
            ]
        };
    },
    computed: {
        filteredRecords() {
            return imageCallRequests.filter((item) => {
                return (
                    (!this.filters.requestNo || item.requestNo.includes(this.filters.requestNo) || item.reason.includes(this.filters.requestNo)) &&
                    (!this.filters.requestType || item.requestType === this.filters.requestType) &&
                    (!this.filters.approvalStatus || item.approvalStatus === this.filters.approvalStatus) &&
                    (!this.filters.unitName || item.unitName.includes(this.filters.unitName))
                );
            });
        },
        summaryCards() {
            return [
                { label: "待审核", value: imageCallRequests.filter((item) => item.approvalStatus === "待审核").length, meta: "优先处理馆外单位与出版用途申请。" },
                { label: "审核中", value: imageCallRequests.filter((item) => item.approvalStatus === "审核中").length, meta: "等待部门负责人或分管领导确认。" },
                { label: "待归档", value: imageCallRequests.filter((item) => item.archiveStatus === "待归档").length, meta: "通过后仍需补传协议与管理员确认。" },
                { label: "本周新增", value: 4, meta: "高清图像调用需求保持增长趋势。" }
            ];
        }
    },
    methods: {
        resetFilters() {
            this.filters = {
                requestNo: "",
                requestType: undefined,
                approvalStatus: undefined,
                unitName: ""
            };
        },
        statusColor(status) {
            return {
                待审核: "gold",
                审核中: "processing",
                已通过: "green",
                已归档: "cyan"
            }[status] || "default";
        },
        archiveColor(status) {
            return {
                待归档: "gold",
                流转中: "processing",
                已归档: "green"
            }[status] || "default";
        },
        goView(record) {
            this.$router.push({ path: "/collections/image-call-apply", query: { mode: "view", requestNo: record.requestNo, from: "approval" } });
        },
        approve(record) {
            this.$message.success(`申请单 ${record.requestNo} 已审核通过。`);
        },
        reject(record) {
            this.$message.warning(`申请单 ${record.requestNo} 已退回补充材料。`);
        },
        remind(record) {
            this.$message.success(`已向 ${record.applicant} 发送催办提醒。`);
        },
        exportList() {
            this.$message.success("审批列表导出任务已创建。");
        }
    }
};
</script>

<style scoped>
.summary-row {
    margin-bottom: 16px;
}

.summary-card {
    border-radius: 9px;
    background:
        radial-gradient(circle at top right, rgba(102, 178, 255, 0.18), transparent 30%),
        linear-gradient(145deg, #ffffff 0%, #f5faff 100%);
}

.summary-label {
    color: #6c7b91;
    font-size: 13px;
}

.summary-value {
    margin-top: 12px;
    color: #17375e;
    font-size: 30px;
    font-weight: 700;
}

.summary-meta {
    margin-top: 8px;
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
    background: linear-gradient(135deg, #18b67a 0%, #4fd3a1 100%);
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