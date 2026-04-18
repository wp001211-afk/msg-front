<template>
    <div  style="padding: 20px;">
        <PageHeaderCard :title="project.name"
            :description="`${project.code} · ${project.method} · 当前阶段：${project.stage}`">
            <template slot="extra">
                <a-button class="soft-action" @click="goBack">返回列表</a-button>
                <a-button class="violet-action" @click="notifyStorage">通知库房</a-button>
                <a-button class="sunset-action" @click="$router.push('/acquisition/create')">新增单子</a-button>
            </template>
        </PageHeaderCard>

        <!-- <a-row :gutter="16" class="summary-row">
            <a-col v-for="card in summaryCards" :key="card.label" :xl="6" :md="12" :xs="24">
                <a-card class="page-card summary-card" :bordered="false">
                    <div class="summary-label">{{ card.label }}</div>
                    <div class="summary-value">{{ card.value }}</div>
                    <div class="summary-meta">{{ card.meta }}</div>
                </a-card>
            </a-col>
        </a-row> -->

        <a-row :gutter="16">
            <a-col :xl="8" :lg="24">
                <a-card class="page-card" :bordered="false">
                    <div class="page-section-title">项目概览</div>
                    <a-descriptions :column="1" size="small" bordered>
                        <a-descriptions-item label="项目编号">{{ project.code }}</a-descriptions-item>
                        <a-descriptions-item label="项目负责人">{{ project.manager }}</a-descriptions-item>
                        <a-descriptions-item label="归口部门">{{ project.department }}</a-descriptions-item>
                        <a-descriptions-item label="征集方式">{{ project.method }}</a-descriptions-item>
                        <a-descriptions-item label="当前任务">{{ project.currentTask }}</a-descriptions-item>
                        <a-descriptions-item label="审核状态">
                            <a-tag :color="approvalColor(project.approvalStatus)">{{ project.approvalStatus }}</a-tag>
                        </a-descriptions-item>
                        <a-descriptions-item label="归档状态">
                            <a-tag :color="archiveColor(project.archiveStatus)">{{ project.archiveStatus }}</a-tag>
                        </a-descriptions-item>
                        <a-descriptions-item label="预计入库时间">{{ project.expectedStorageAt }}</a-descriptions-item>
                        <a-descriptions-item label="库房管理员">{{ project.storageManager }}</a-descriptions-item>
                    </a-descriptions>
                </a-card>

                <a-card class="page-card" :bordered="false">
                    <div class="page-section-title">流程总览</div>
                    <a-steps :current="project.stepIndex" direction="vertical" size="small">
                        <a-step v-for="step in workflowSteps" :key="step" :title="step" />
                    </a-steps>
                </a-card>

                <a-card class="page-card flow-card" :bordered="false">
                    <div class="page-section-title">分支办理提示</div>
                    <div class="flow-legend">
                        {{ isFreeMethod(project.method) ? "当前项目走无偿捐赠分支，重点关注专家意见表、审批表和捐赠证书。" :
                        "当前项目走综合征集分支，需串联立项、评估、申报文本与协议材料。" }}
                    </div>
                    <div v-for="item in branchFlow" :key="item" class="flow-node">{{ item }}</div>
                </a-card>
            </a-col>

            <a-col :xl="16" :lg="24">
                <a-card class="page-card" :bordered="false">
                    <div class="page-section-title">项目说明</div>
                    <div class="detail-text-block">
                        <div class="detail-text-title">项目简介</div>
                        <div class="detail-text-desc">{{ project.projectIntro }}</div>
                    </div>
                    <div class="detail-text-block">
                        <div class="detail-text-title">相关单位/个人简介</div>
                        <div class="detail-text-desc">{{ project.donorIntro || "暂无说明" }}</div>
                    </div>
                    <div class="detail-text-block">
                        <div class="detail-text-title">征集方案</div>
                        <div class="detail-text-desc">{{ project.plan || "当前征集方式下可暂不填写征集方案。" }}</div>
                    </div>
                </a-card>

                <a-card class="page-card" :bordered="false">
                    <div class="page-toolbar">
                        <div class="page-toolbar-left">
                            <div class="page-section-title">拟征集作品清单</div>
                        </div>
                    </div>
                    <a-table row-key="key" :data-source="project.artworks" :columns="artworkColumns" :pagination="false"
                        :scroll="{ x: 1300 }" size="small">
                        <template slot="image" slot-scope="text">
                            <a-tag :color="text === '有' ? 'green' : 'default'">{{ text }}</a-tag>
                        </template>
                    </a-table>
                </a-card>

                <a-row :gutter="16">
                    <a-col :xl="12" :lg="24">
                        <a-card class="page-card" :bordered="false">
                            <div class="page-toolbar">
                                <div class="page-toolbar-left">
                                    <div class="page-section-title">项目附件</div>
                                </div>
                                <div class="page-toolbar-right">
                                    <a-button class="mint-action" @click="uploadMaterial">补传材料</a-button>
                                </div>
                            </div>
                            <a-table row-key="key" :data-source="project.attachments" :columns="attachmentColumns"
                                :pagination="false" size="small">
                                <template slot="status" slot-scope="text">
                                    <a-tag :color="attachmentColor(text)">{{ text }}</a-tag>
                                </template>
                            </a-table>
                        </a-card>
                    </a-col>

                    <a-col :xl="12" :lg="24">
                        <a-card class="page-card" :bordered="false">
                            <div class="page-section-title">审批记录</div>
                            <a-table row-key="key" :data-source="project.approvalLogs" :columns="approvalColumns"
                                :pagination="false" size="small">
                                <template slot="status" slot-scope="text">
                                    <a-tag :color="logColor(text)">{{ text }}</a-tag>
                                </template>
                            </a-table>
                        </a-card>
                    </a-col>
                </a-row>

                <a-card class="page-card" :bordered="false">
                    <div class="page-section-title">办理时间线</div>
                    <a-timeline>
                        <a-timeline-item v-for="item in project.timeline" :key="item.title + item.time"
                            :color="item.color">
                            <div class="timeline-title">{{ item.title }}</div>
                            <div class="timeline-meta">{{ item.time }}</div>
                            <div class="timeline-desc">{{ item.desc }}</div>
                        </a-timeline-item>
                    </a-timeline>
                </a-card>

                <a-card class="page-card" :bordered="false">
                    <div class="page-section-title">当前可执行动作</div>
                    <a-row :gutter="16">
                        <a-col :xl="6" :md="12" :xs="24">
                            <button type="button" class="action-tile action-tile--ocean" @click="openAgreement">
                                <div class="action-tile__title">下载协议模板</div>
                                <div class="action-tile__desc">适用于购买、有偿捐赠、交换及其他需签订协议的征集方式。</div>
                            </button>
                        </a-col>
                        <a-col :xl="6" :md="12" :xs="24">
                            <button type="button" class="action-tile action-tile--mint" @click="uploadCertificate">
                                <div class="action-tile__title">上传捐赠证书</div>
                                <div class="action-tile__desc">录入证书系统后，将签章扫描件同步归档。</div>
                            </button>
                        </a-col>
                        <a-col :xl="6" :md="12" :xs="24">
                            <button type="button" class="action-tile action-tile--violet" @click="uploadFeeSheet">
                                <div class="action-tile__title">上传论证费发放表</div>
                                <div class="action-tile__desc">用于专家签收与后续档案移交。</div>
                            </button>
                        </a-col>
                        <a-col :xl="6" :md="12" :xs="24">
                            <button type="button" class="action-tile action-tile--sunset" @click="notifyStorage">
                                <div class="action-tile__title">通知库房管理员</div>
                                <div class="action-tile__desc">项目完成后，通知库房接收作品并安排入库。</div>
                            </button>
                        </a-col>
                    </a-row>
                </a-card>
            </a-col>
        </a-row>
    </div>
</template>

<script>
import PageHeaderCard from "@/component/PageHeaderCard.vue";
import { acquisitionWorkflowSteps, acquisitionFlowBlueprints, getAcquisitionProjectByCode, getAcquisitionProjects, isFreeAcquisitionMethod } from "@/mock/acquisitionData";

export default {
    name: "AcquisitionProjectDetail",
    components: {
        PageHeaderCard
    },
    data() {
        return {
            workflowSteps: acquisitionWorkflowSteps,
            flowBlueprints: acquisitionFlowBlueprints,
            artworkColumns: [
                { title: "序", dataIndex: "key", width: 50 },
                { title: "作品名称", dataIndex: "name", width: 170 },
                { title: "类别", dataIndex: "category", width: 100 },
                { title: "作者", dataIndex: "author", width: 110 },
                { title: "尺寸", dataIndex: "size", width: 150 },
                { title: "创作年代", dataIndex: "year", width: 100 },
                { title: "形态形式", dataIndex: "form", width: 110 },
                { title: "来源", dataIndex: "source", width: 120 },
                { title: "实际数量", dataIndex: "quantity", width: 90 },
                { title: "图片", dataIndex: "image", width: 80, scopedSlots: { customRender: "image" } }
            ],
            attachmentColumns: [
                { title: "类型说明", dataIndex: "type", width: 120 },
                { title: "文件名称", dataIndex: "name" },
                { title: "后缀名", dataIndex: "ext", width: 80 },
                { title: "大小", dataIndex: "size", width: 90 },
                { title: "状态", dataIndex: "status", width: 100, scopedSlots: { customRender: "status" } }
            ],
            approvalColumns: [
                { title: "节点", dataIndex: "node", width: 120 },
                { title: "处理人", dataIndex: "owner", width: 100 },
                { title: "状态", dataIndex: "status", width: 90, scopedSlots: { customRender: "status" } },
                { title: "意见", dataIndex: "opinion" },
                { title: "时间", dataIndex: "time", width: 110 }
            ]
        };
    },
    computed: {
        project() {
            const code = this.$route.query.code;
            return getAcquisitionProjectByCode(code) || getAcquisitionProjects()[0];
        },
        branchFlow() {
            return this.isFreeMethod(this.project.method) ? this.flowBlueprints.free : this.flowBlueprints.paid;
        },
        summaryCards() {
            return [
                { label: "当前阶段", value: this.project.stage, meta: `当前办理节点：${this.project.approvalNode}` },
                { label: "征集方式", value: this.project.method, meta: "不同征集方式会影响审批与协议链路。" },
                { label: "拟征集作品", value: this.project.collectionCount, meta: "作品清单与附件已经同步到详情页中。" },
                { label: "归档状态", value: this.project.archiveStatus, meta: "审核列表与档案页可从同一条数据进入本页查看。" }
            ];
        }
    },
    methods: {
        isFreeMethod(method) {
            return isFreeAcquisitionMethod(method);
        },
        approvalColor(status) {
            return {
                待审核: "gold",
                审核中: "processing",
                已通过: "green",
                已退回: "red",
                已归档: "cyan",
                草稿: "default"
            }[status] || "default";
        },
        archiveColor(status) {
            return {
                未归档: "default",
                整理中: "processing",
                待归档: "gold",
                已归档: "green"
            }[status] || "default";
        },
        attachmentColor(status) {
            return {
                已上传: "green",
                已归档: "cyan",
                待上传: "gold",
                待审核: "processing",
                审批中: "processing"
            }[status] || "default";
        },
        logColor(status) {
            return {
                完成: "green",
                处理中: "processing",
                待处理: "gold",
                退回: "red"
            }[status] || "default";
        },
        goBack() {
            const from = this.$route.query.from;
            if (from === "review") {
                this.$router.push("/acquisition/review");
                return;
            }
            this.$router.push("/acquisition/projects");
        },
        notifyStorage() {
            this.$message.success(`已通知库房管理员 ${this.project.storageManager} 处理 ${this.project.code} 的入库工作`);
        },
        openAgreement() {
            this.$message.success("协议模板下载任务已创建");
        },
        uploadCertificate() {
            this.$message.success("已打开捐赠证书上传入口");
        },
        uploadFeeSheet() {
            this.$message.success("已打开论证费发放表上传入口");
        },
        uploadMaterial() {
            this.$message.success("已打开补传材料入口");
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
        radial-gradient(circle at top right, rgba(93, 181, 255, 0.16), transparent 28%),
        linear-gradient(145deg, #ffffff 0%, #f7fbff 100%);
}

.summary-label {
    color: #6f8099;
    font-size: 13px;
}

.summary-value {
    margin-top: 10px;
    color: #193f6d;
    font-size: 26px;
    font-weight: 700;
}

.summary-meta {
    margin-top: 8px;
    color: #7d8ea7;
    line-height: 1.6;
}

.flow-card {
    background:
        radial-gradient(circle at top right, rgba(255, 174, 80, 0.16), transparent 30%),
        linear-gradient(180deg, #fffdfa 0%, #fff8ee 100%);
}

.flow-legend {
    margin-bottom: 12px;
    color: #7f705f;
    line-height: 1.6;
}

.flow-node {
    margin-bottom: 8px;
    padding: 10px 12px;
    border: 1px solid #e7d7c6;
    border-radius: 7px;
    background: rgba(255, 255, 255, 0.92);
    color: #5d5147;
    line-height: 1.6;
}

.detail-text-block+.detail-text-block {
    margin-top: 14px;
}

.detail-text-title {
    color: #2b476f;
    font-weight: 700;
}

.detail-text-desc {
    margin-top: 6px;
    color: #73839a;
    line-height: 1.7;
}

.timeline-title {
    color: #27476d;
    font-weight: 700;
}

.timeline-meta {
    margin-top: 2px;
    color: #8a98ad;
    font-size: 12px;
}

.timeline-desc {
    margin-top: 4px;
    color: #71819a;
    line-height: 1.6;
}

.action-tile {
    width: 100%;
    min-height: 120px;
    padding: 16px;
    border: 0;
    border-radius: 9px;
    color: #fff;
    text-align: left;
    cursor: pointer;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.action-tile:hover {
    transform: translateY(-2px);
}

.action-tile__title {
    font-size: 16px;
    font-weight: 700;
}

.action-tile__desc {
    margin-top: 8px;
    line-height: 1.6;
    opacity: 0.94;
}

.action-tile--ocean {
    background: linear-gradient(135deg, #2f80ed 0%, #42b7ff 100%);
    box-shadow: 0 14px 28px rgba(47, 128, 237, 0.18);
}

.action-tile--mint {
    background: linear-gradient(135deg, #18b67a 0%, #4fd3a1 100%);
    box-shadow: 0 14px 28px rgba(24, 182, 122, 0.18);
}

.action-tile--violet {
    background: linear-gradient(135deg, #6f59ff 0%, #9f7bff 100%);
    box-shadow: 0 14px 28px rgba(111, 89, 255, 0.18);
}

.action-tile--sunset {
    background: linear-gradient(135deg, #ff7b55 0%, #ffae4c 100%);
    box-shadow: 0 14px 28px rgba(255, 123, 85, 0.18);
}
</style>
