<template>
    <div class="compact-form-page"  style="padding: 20px;">
        <PageHeaderCard :title="pageTitle" :description="pageDescription">
            <template slot="extra">
                <template v-if="isViewMode">
                    <a-button @click="goBack">返回列表</a-button>
                    <a-button class="violet-action" @click="downloadRecord">导出申请单</a-button>
                </template>
                <template v-else>
                    <a-button @click="saveDraft">暂存</a-button>
                    <a-button class="sunset-action" @click="submitApply">提交申请</a-button>
                </template>
            </template>
        </PageHeaderCard>

        <a-card class="page-card" :bordered="false">
            <a-steps :current="activeStep" size="small">
                <a-step v-for="item in steps" :key="item" :title="item" />
            </a-steps>
        </a-card>

        <a-row v-if="isViewMode" :gutter="16" class="summary-row">
            <a-col v-for="item in summaryCards" :key="item.label" :xl="6" :md="12" :xs="24">
                <a-card :bordered="false" class="page-card summary-card">
                    <div class="summary-label">{{ item.label }}</div>
                    <div class="summary-value">{{ item.value }}</div>
                    <div class="summary-meta">{{ item.meta }}</div>
                </a-card>
            </a-col>
        </a-row>

        <a-card class="page-card" :bordered="false">
            <a-row :gutter="16">
                <a-col :xl="6" :md="12">
                    <a-input v-model="form.requestNo" :disabled="true" placeholder="系统自动生成" />
                </a-col>
                <a-col :xl="6" :md="12">
                    <a-input v-model="form.unitName" :disabled="isViewMode" placeholder="调用单位" />
                </a-col>
                <a-col :xl="6" :md="12">
                    <a-input v-model="form.department" :disabled="isViewMode" placeholder="调用部门" />
                </a-col>
                <a-col :xl="6" :md="12">
                    <a-input v-model="form.applicant" :disabled="isViewMode" placeholder="申请人" />
                </a-col>
                <a-col :span="24" style="margin-top: 12px">
                    <a-textarea v-model="form.reason" :disabled="isViewMode" :rows="3" placeholder="调用事由" />
                </a-col>
            </a-row>
        </a-card>

        <a-row :gutter="16">
            <a-col :xl="17" :lg="24">
                <a-card class="page-card" :bordered="false">
                    <div class="page-toolbar">
                        <div class="page-toolbar-left">
                            <div class="page-section-title" style="margin-bottom: 0">高清图像调用清单</div>
                        </div>
                        <div class="page-toolbar-right">
                            <a-button v-if="!isViewMode" class="ocean-action" @click="addImageItem">添加</a-button>
                        </div>
                    </div>
                    <a-table :data-source="selectedItems" :columns="columns" :pagination="false" row-key="key">
                        <template slot="imageNeeded" slot-scope="text">
                            <a-checkbox :checked="text === '是'" disabled />
                        </template>
                        <template slot="storageStatus" slot-scope="text">
                            <a-tag :color="text === '在库' ? 'green' : 'orange'">{{ text }}</a-tag>
                        </template>
                    </a-table>
                </a-card>
            </a-col>

            <a-col :xl="7" :lg="24">
                <a-card class="page-card" :bordered="false">
                    <div class="page-section-title">办理说明</div>
                    <div class="tip-card" v-for="item in tips" :key="item.title">
                        <div class="tip-title">{{ item.title }}</div>
                        <div class="soft-text">{{ item.desc }}</div>
                    </div>
                </a-card>

                <a-card class="page-card" :bordered="false">
                    <div class="page-section-title">下一步提醒</div>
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
import { imageCallRequests } from "@/mock/imageCallData";

function createDefaultForm() {
    return {
        requestNo: "系统自动生成",
        unitName: "",
        department: "典藏部",
        applicant: "测试人员1",
        reason: ""
    };
}

export default {
    name: "ImageCallApply",
    components: {
        PageHeaderCard
    },
    data() {
        return {
            steps: ["填写申请表", "审批流程", "上传协议", "通知图像数据管理员"],
            tips: [
                { title: "调用范围", desc: "支持研究、出版、展览、宣传等用途的高清图像信息调用。" },
                { title: "协议要求", desc: "馆外调用需签订调用协议，并在使用范围内规范署名。" },
                { title: "数据交付", desc: "审批完成后由图像管理员统一处理下载、刻录或网盘交付。" }
            ],
            timeline: [
                { color: "blue", title: "填写申请", desc: "补充调用单位、申请人和调用事由。" },
                { color: "orange", title: "进入审批", desc: "系统将根据馆内 / 馆外调用路径自动流转。" },
                { color: "green", title: "通知管理员", desc: "协议补齐后通知图像数据管理员处理交付。" }
            ],
            form: createDefaultForm(),
            selectedItems: [],
            columns: [
                { title: "序", dataIndex: "key", width: 60 },
                { title: "藏品名称", dataIndex: "name" },
                { title: "创作年代", dataIndex: "year", width: 110 },
                { title: "尺寸", dataIndex: "size", width: 160 },
                { title: "实际数量", dataIndex: "quantity", width: 100 },
                { title: "藏品登记号", dataIndex: "registerNo", width: 140 },
                { title: "形态形制", dataIndex: "form", width: 120 },
                { title: "库存状态", dataIndex: "storageStatus", width: 110, scopedSlots: { customRender: "storageStatus" } },
                { title: "图片", dataIndex: "imageNeeded", width: 80, scopedSlots: { customRender: "imageNeeded" } }
            ]
        };
    },
    computed: {
        isViewMode() {
            return this.$route.query.mode === "view";
        },
        detailRecord() {
            return imageCallRequests.find((item) => item.requestNo === this.$route.query.requestNo) || null;
        },
        pageTitle() {
            return this.isViewMode ? "高清图像申请详情" : "高清图像申请";
        },
        pageDescription() {
            if (!this.isViewMode || !this.detailRecord) {
                return "按照本馆高清图像调用流程提交申请、发起审批并同步附件材料。";
            }
            return `当前申请单号 ${this.detailRecord.requestNo}，状态：${this.detailRecord.approvalStatus} / ${this.detailRecord.archiveStatus}。`;
        },
        activeStep() {
            if (!this.isViewMode || !this.detailRecord) {
                return 0;
            }
            if (["待审核", "审核中"].includes(this.detailRecord.approvalStatus)) {
                return 1;
            }
            if (this.detailRecord.archiveStatus === "待归档") {
                return 2;
            }
            return 3;
        },
        summaryCards() {
            if (!this.detailRecord) {
                return [];
            }
            return [
                { label: "申请单号", value: this.detailRecord.requestNo, meta: "用于审批、协议归档和数据交付追踪。" },
                { label: "调用类型", value: this.detailRecord.requestType, meta: `${this.detailRecord.unitName} / ${this.detailRecord.department}` },
                { label: "审核状态", value: this.detailRecord.approvalStatus, meta: `图像管理员：${this.detailRecord.manager}` },
                { label: "预计完成", value: this.detailRecord.expectedAt, meta: `申请时间：${this.detailRecord.requestedAt}` }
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
        syncFromRoute() {
            if (!this.isViewMode || !this.detailRecord) {
                this.form = createDefaultForm();
                this.selectedItems = [];
                return;
            }
            this.form = {
                requestNo: this.detailRecord.requestNo,
                unitName: this.detailRecord.unitName,
                department: this.detailRecord.department,
                applicant: this.detailRecord.applicant,
                reason: this.detailRecord.reason
            };
            this.selectedItems = this.detailRecord.items;
        },
        addImageItem() {
            this.$message.success("可从藏品查询中继续选择高清图像调用条目。");
        },
        saveDraft() {
            this.$message.success("高清图像调用申请已暂存。");
        },
        submitApply() {
            this.$message.success("高清图像调用申请已提交审批。");
        },
        downloadRecord() {
            this.$message.success("申请单导出任务已创建。");
        },
        goBack() {
            const from = this.$route.query.from;
            if (from === "approval") {
                this.$router.push("/collections/image-call-approval");
                return;
            }
            if (from === "archive") {
                this.$router.push("/collections/image-call-archive");
                return;
            }
            this.$router.push("/collections/image-call-approval");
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
        radial-gradient(circle at top right, rgba(47, 128, 237, 0.16), transparent 30%),
        linear-gradient(145deg, #ffffff 0%, #f4f8ff 100%);
}

.summary-label {
    color: #6c7b91;
    font-size: 13px;
}

.summary-value {
    margin-top: 12px;
    color: #17375e;
    font-size: 24px;
    font-weight: 700;
    word-break: break-all;
}

.summary-meta {
    margin-top: 8px;
    color: #7a8aa1;
    line-height: 1.6;
}

.tip-card {
    padding: 12px 14px;
    margin-bottom: 12px;
    border-radius: 7px;
    background: linear-gradient(135deg, #fff8ea 0%, #fffdf7 100%);
}

.tip-title {
    margin-bottom: 6px;
    color: #6a4a12;
    font-weight: 600;
}

.ocean-action {
    border: 0;
    color: #fff;
    background: linear-gradient(135deg, #2f80ed 0%, #42b7ff 100%);
}

.sunset-action {
    border: 0;
    color: #fff;
    background: linear-gradient(135deg, #ff6b6b 0%, #ff8f5a 100%);
}

.violet-action {
    border: 0;
    color: #fff;
    background: linear-gradient(135deg, #6f59ff 0%, #9f7bff 100%);
}
</style>