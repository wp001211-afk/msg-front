<template>
    <div style="padding: 20px;">
        <PageHeaderCard title="高清图像调用说明" description="按馆内与馆外两条路径说明高清图像信息调用流程，便于申请前快速理解办理要求。" />

        <a-row :gutter="16">
            <a-col :xl="10" :lg="24">
                <a-card class="page-card" :bordered="false">
                    <div class="page-section-title">流程总览</div>
                    <div class="hero-panel">
                        <div class="hero-title">浙江美术馆藏品高清图像调用工作流程</div>
                        <div class="hero-desc">先在藏品查询中选择条目，再按照馆内 / 馆外审批路径完成申请、协议与通知。</div>
                    </div>
                    <div class="step-list">
                        <div v-for="(step, index) in overviewSteps" :key="step" class="step-chip">
                            <span class="step-index">{{ index + 1 }}</span>
                            <span>{{ step }}</span>
                        </div>
                    </div>
                </a-card>
            </a-col>
            <a-col :xl="14" :lg="24">
                <a-card class="page-card" :bordered="false">
                    <div class="page-section-title">审批路径</div>
                    <a-row :gutter="16">
                        <a-col v-for="branch in branches" :key="branch.title" :span="12">
                            <div class="branch-card">
                                <div class="branch-title">{{ branch.title }}</div>
                                <div v-for="step in branch.steps" :key="step" class="branch-step">{{ step }}</div>
                            </div>
                        </a-col>
                    </a-row>
                </a-card>
            </a-col>
        </a-row>
    </div>
</template>

<script>
import PageHeaderCard from "@/component/PageHeaderCard.vue";
import { imageCallGuideBranches } from "@/mock/imageCallData";

export default {
    name: "ImageCallGuide",
    components: {
        PageHeaderCard
    },
    data() {
        return {
            branches: imageCallGuideBranches,
            overviewSteps: ["选择条目", "填写申请", "发起审批", "签订协议", "上传附件", "通知管理员"]
        };
    }
};
</script>

<style scoped>
.hero-panel {
    padding: 20px;
    border-radius: 9px;
    background: linear-gradient(135deg, #fff7e8 0%, #fffdf7 100%);
}

.hero-title {
    color: #6a4a12;
    font-size: 20px;
    font-weight: 700;
}

.hero-desc {
    margin-top: 10px;
    color: #856f54;
    line-height: 1.8;
}

.step-list {
    margin-top: 18px;
    display: grid;
    gap: 12px;
}

.step-chip {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    border-radius: 7px;
    background: #f7faff;
}

.step-index {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    background: linear-gradient(135deg, #2f80ed 0%, #42b7ff 100%);
}

.branch-card {
    height: 100%;
    padding: 18px;
    border-radius: 9px;
    background: linear-gradient(145deg, #ffffff 0%, #f5f9ff 100%);
}

.branch-title {
    margin-bottom: 14px;
    color: #17375e;
    font-size: 18px;
    font-weight: 700;
}

.branch-step {
    position: relative;
    margin-bottom: 10px;
    padding: 12px 14px 12px 22px;
    border-radius: 7px;
    background: #fff;
    box-shadow: 0 10px 24px rgba(23, 55, 94, 0.06);
}

.branch-step::before {
    content: "";
    position: absolute;
    left: 10px;
    top: 16px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #ff8a34;
}
</style>