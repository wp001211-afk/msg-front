<template>
    <div class="compact-form-page"  style="padding: 20px;">
        <PageHeaderCard :title="pageTitle" :description="pageDescription">
            <template slot="extra">
                <template v-if="isViewMode">
                    <a-button @click="goBack">返回</a-button>
                    <a-button class="violet-action" @click="printRecord">打印</a-button>
                </template>
                <template v-else>
                    <a-button @click="saveDraft">保存草稿</a-button>
                    <a-button type="primary" class="ocean-action" @click="submitApply">提交</a-button>
                </template>
            </template>
        </PageHeaderCard>

        <a-row v-if="isViewMode" :gutter="16" class="summary-row">
            <a-col v-for="item in recordSummary" :key="item.label" :xl="6" :md="12" :xs="24">
                <a-card :bordered="false" class="page-card summary-card">
                    <div class="summary-label">{{ item.label }}</div>
                    <div class="summary-value">{{ item.value }}</div>
                    <div class="summary-meta">{{ item.meta }}</div>
                </a-card>
            </a-col>
        </a-row>

        <a-card class="page-card" :bordered="false">
            <a-steps :current="activeStep" size="small">
                <a-step v-for="item in steps" :key="item" :title="item" />
            </a-steps>
        </a-card>

        <a-row :gutter="16">
            <a-col :xl="16" :lg="24">
                <a-card class="page-card" :bordered="false">
                    <div class="page-section-title">调用信息</div>
                    <a-row :gutter="16">
                        <a-col :span="12">
                            <a-input v-model="form.department" :disabled="isViewMode" placeholder="调用单位 / 部门" />
                        </a-col>
                        <a-col :span="12">
                            <a-input v-model="form.applicant" :disabled="isViewMode" placeholder="调用人" />
                        </a-col>
                        <a-col :span="12" style="margin-top: 12px">
                            <a-input v-model="form.phone" :disabled="isViewMode" placeholder="联系电话" />
                        </a-col>
                        <a-col :span="12" style="margin-top: 12px">
                            <a-input v-model="form.period" :disabled="isViewMode" placeholder="预计调用时间" />
                        </a-col>
                        <a-col :span="24" style="margin-top: 12px">
                            <a-textarea v-model="form.reason" :disabled="isViewMode" :rows="4" placeholder="调用事由" />
                        </a-col>
                    </a-row>
                </a-card>

                <a-card class="page-card" :bordered="false">
                    <div class="page-toolbar">
                        <div class="page-toolbar-left">
                            <div class="page-section-title" style="margin-bottom: 0">调用清单</div>
                        </div>
                        <div class="page-toolbar-right">
                            <a-button v-if="!isViewMode" @click="$router.push('/collections/search')">从查询页添加</a-button>
                            <a-button v-else class="soft-action"
                                @click="$router.push('/collections/search')">打开藏品查询</a-button>
                        </div>
                    </div>
                    <a-table :data-source="selectedCollections" :columns="columns" :pagination="false" row-key="id">
                        <template slot="storageStatus" slot-scope="text">
                            <a-tag :color="text === '在库' ? 'green' : 'orange'">{{ text }}</a-tag>
                        </template>
                    </a-table>
                </a-card>
            </a-col>

            <a-col :xl="8" :lg="24">
                <a-card class="page-card" :bordered="false">
                    <div class="page-section-title">附件材料</div>
                    <div v-for="item in attachments" :key="item.name" class="upload-item">
                        <div>
                            <div>{{ item.name }}</div>
                            <div class="soft-text">{{ item.desc }}</div>
                        </div>
                        <div class="upload-action">
                            <a-tag v-if="item.status" :color="item.status === '已上传' ? 'green' : 'gold'">{{ item.status
                                }}</a-tag>
                            <a-button size="small" :disabled="isViewMode" icon="upload">{{ item.button }}</a-button>
                        </div>
                    </div>
                </a-card>

                <a-card class="page-card" :bordered="false">
                    <div class="page-section-title">流程进度</div>
                    <a-timeline>
                        <a-timeline-item v-for="item in timeline" :key="item.title" :color="item.color">
                            <div>{{ item.title }}</div>
                            <div class="soft-text">{{ item.desc }}</div>
                        </a-timeline-item>
                    </a-timeline>
                </a-card>
            </a-col>
        </a-row>
    </div>
</template>

<script>
import PageHeaderCard from "@/component/PageHeaderCard.vue";
import { collectionCallSteps, collectionCallTimeline, collections } from "@/mock/data";
import { collectionCallRecords } from "@/mock/collectionCallRecords";

function createDefaultForm() {
    return {
        department: "浙江美术馆 / 典藏部",
        applicant: "周婧",
        phone: "13800000000",
        period: "",
        reason: "用于馆内研究与展览筹备。"
    };
}

function createDefaultAttachments() {
    return [
        { name: "调用申请函", desc: "上传签字或盖章后的调用申请函。", button: "上传", status: "待上传" },
        { name: "调用协议", desc: "审核通过后补充上传调用协议。", button: "上传", status: "待上传" },
        { name: "保险材料", desc: "可上传保单或免保书面说明。", button: "上传", status: "待上传" }
    ];
}

export default {
    name: "CollectionCall",
    components: {
        PageHeaderCard
    },
    data() {
        return {
            steps: collectionCallSteps,
            timeline: collectionCallTimeline,
            form: createDefaultForm(),
            attachments: createDefaultAttachments(),
            selectedCollections: collections.slice(0, 2),
            columns: [
                { title: "藏品编号", dataIndex: "id" },
                { title: "藏品名称", dataIndex: "name" },
                { title: "作者", dataIndex: "author" },
                { title: "当前状态", dataIndex: "storageStatus", scopedSlots: { customRender: "storageStatus" } }
            ]
        };
    },
    computed: {
        isViewMode() {
            return this.$route.query.mode === "view";
        },
        detailRecord() {
            const recordNo = this.$route.query.record;
            return collectionCallRecords.find((item) => item.recordNo === recordNo) || null;
        },
        pageTitle() {
            return this.isViewMode ? "调用申请详情" : "调用申请";
        },
        pageDescription() {
            if (!this.isViewMode || !this.detailRecord) {
                return "填写馆内藏品调用信息，上传附件，并提交审核。";
            }
            return `当前单号 ${this.detailRecord.recordNo}，状态：${this.statusLabel(this.detailRecord.approvalStatus)} / ${this.archiveLabel(this.detailRecord.archiveStatus)}。`;
        },
        activeStep() {
            if (!this.isViewMode || !this.detailRecord) {
                return 2;
            }
            if (["pending", "reviewing"].includes(this.detailRecord.approvalStatus)) {
                return 3;
            }
            if (this.detailRecord.archiveStatus === "pending") {
                return 4;
            }
            return 5;
        },
        recordSummary() {
            if (!this.detailRecord) {
                return [];
            }
            return [
                { label: "调用单号", value: this.detailRecord.recordNo, meta: "可从审核页或档案页进入查看。" },
                { label: "调用类型", value: this.loanTypeLabel(this.detailRecord.loanType), meta: `${this.detailRecord.unitName} / ${this.detailRecord.department}` },
                { label: "审核状态", value: this.statusLabel(this.detailRecord.approvalStatus), meta: `馆内对接人：${this.detailRecord.internalContact}` },
                { label: "预计归还", value: this.detailRecord.expectedReturnDate, meta: `库房管理员：${this.detailRecord.storeKeeper}` }
            ];
        }
    },
    watch: {
        $route: {
            immediate: true,
            handler() {
                this.syncFromRoute();
            }
        }
    },
    methods: {
        loanTypeLabel(type) {
            return type === "internal" ? "馆内" : "馆外";
        },
        statusLabel(status) {
            return {
                pending: "待审核",
                reviewing: "审核中",
                approved: "已通过",
                archived: "已归档"
            }[status] || status;
        },
        archiveLabel(status) {
            return {
                pending: "待归档",
                transferring: "流转中",
                archived: "已归档"
            }[status] || status;
        },
        syncFromRoute() {
            if (!this.isViewMode || !this.detailRecord) {
                this.form = createDefaultForm();
                this.attachments = createDefaultAttachments();
                this.selectedCollections = collections.slice(0, 2);
                return;
            }

            this.form = {
                department: `${this.detailRecord.unitName} / ${this.detailRecord.department}`,
                applicant: this.detailRecord.applicant,
                phone: "0571-87000000",
                period: `${this.detailRecord.loanDate} 至 ${this.detailRecord.expectedReturnDate}`,
                reason: this.detailRecord.reason
            };
            this.attachments = [
                { name: "调用申请函", desc: "申请单和审批意见已附在当前记录中。", button: "重新上传", status: "已上传" },
                { name: "调用协议", desc: "馆外调用需上传协议，馆内调用可补充确认单。", button: "重新上传", status: this.detailRecord.loanType === "external" ? "已上传" : "待上传" },
                { name: "保险材料", desc: "可上传保单或免保书面说明。", button: "重新上传", status: this.detailRecord.loanType === "external" ? "已上传" : "待上传" }
            ];
            this.selectedCollections = collections.filter((item) => this.detailRecord.selectedCollectionIds.includes(item.id));
        },
        saveDraft() {
            this.$message.success("草稿已保存。");
        },
        submitApply() {
            this.$message.success("调用申请已提交。");
        },
        goBack() {
            const from = this.$route.query.from;
            if (from === "archive") {
                this.$router.push("/collections/call-archive");
                return;
            }
            if (from === "review") {
                this.$router.push("/collections/call-review");
                return;
            }
            this.$router.push("/collections/search");
        },
        printRecord() {
            this.$message.success("打印任务已创建。");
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
        radial-gradient(circle at top right, rgba(83, 133, 255, 0.18), transparent 30%),
        linear-gradient(145deg, #ffffff 0%, #f4f8ff 100%);
}

.summary-label {
    color: #69809e;
    font-size: 13px;
}

.summary-value {
    margin-top: 14px;
    color: #1a3f6b;
    font-size: 22px;
    font-weight: 700;
    word-break: break-all;
}

.summary-meta {
    margin-top: 10px;
    color: #7b8ca5;
    line-height: 1.6;
}

.upload-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 0;
    border-bottom: 1px solid #f0f2f5;
}

.upload-item:last-child {
    border-bottom: 0;
}

.upload-action {
    display: flex;
    align-items: center;
    gap: 8px;
}

.ocean-action {
    border: 0;
    color: #fff;
    background: linear-gradient(135deg, #2f80ed 0%, #42b7ff 100%);
}

.violet-action {
    border: 0;
    color: #fff;
    background: linear-gradient(135deg, #6f59ff 0%, #9f7bff 100%);
}

.soft-action {
    color: #31567f;
    border-color: #c8d7eb;
    background: linear-gradient(135deg, #ffffff 0%, #eef5ff 100%);
}
</style>