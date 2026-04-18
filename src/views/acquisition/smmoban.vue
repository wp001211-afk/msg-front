<template>
    <div class="acquisition-template-page">
        <el-tabs v-model="activeTab" class="acquisition-template-tabs">
            <el-tab-pane label="征集流程图" name="flowChart">
                <div class="flow-chart-panel">
                    <div class="flow-chart-scroll">
                        <div class="flow-chart-board">
                            <div class="flow-chart-common">
                                <div class="flow-chart-common__side flow-chart-common__side--left">
                                    <div v-for="item in commonLeftSteps" :key="item"
                                        class="flow-node flow-node--compact">
                                        {{ item }}
                                    </div>
                                </div>

                                <div class="flow-chart-main">
                                    <div class="flow-node flow-node--root">组建征集档案</div>
                                    <div class="flow-chart-main__line"></div>
                                    <div class="flow-node flow-node--method">征集方式选择（菜单选项）</div>
                                </div>

                                <div class="flow-chart-common__side flow-chart-common__side--right">
                                    <div v-for="item in commonRightSteps" :key="item"
                                        class="flow-node flow-node--compact">
                                        {{ item }}
                                    </div>
                                </div>
                            </div>

                            <div class="flow-chart-divider"></div>

                            <div class="flow-chart-branches">
                                <div class="flow-branch">
                                    <div class="flow-branch__head">无偿捐赠</div>
                                    <div class="flow-branch__stack">
                                        <div v-for="(item, index) in freeFlowSteps" :key="item"
                                            :class="['flow-node', 'flow-node--step', { 'is-last': index === freeFlowSteps.length - 1 }]">
                                            {{ item }}
                                        </div>
                                    </div>
                                </div>

                                <div class="flow-branch flow-branch--multi">
                                    <div class="flow-branch__head flow-branch__head--stacked">
                                        <span v-for="item in paidModes" :key="item">{{ item }}</span>
                                    </div>
                                    <div class="flow-branch__stack">
                                        <div v-for="(item, index) in paidFlowSteps" :key="item"
                                            :class="['flow-node', 'flow-node--step', { 'is-last': index === paidFlowSteps.length - 1 }]">
                                            {{ item }}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </el-tab-pane>

            <el-tab-pane label="征集相关附件" name="attachments">
                <div class="attachment-panel">
                    <!-- <div class="attachment-quick-links">
                        <button v-for="item in quickLinks" :key="item.title" type="button" class="quick-link-card"
                            @click="previewResource(item)">
                            {{ item.title }}
                        </button>
                    </div> -->

                    <div class="attachment-download-card">
                        <!-- <div class="attachment-download-card__header">
                            <i class="el-icon-download"></i>
                            <span>附件下载：</span>
                        </div> -->

                        <div class="attachment-download-list">
                            <button v-for="item in downloadLinks" :key="item.title" type="button"
                                class="download-link-button" @click="previewResource(item)">
                                {{ item.title }}
                            </button>
                        </div>
                    </div>
                </div>
            </el-tab-pane>
        </el-tabs>
    </div>
</template>

<script>
export default {
    name: "AcquisitionTemplateBoard",
    data() {
        return {
            activeTab: "flowChart",
            commonLeftSteps: [
                "填写项目名称（填写全称）",
                "选择项目编号（电脑自动选择）",
                "填写项目负责人"
            ],
            commonRightSteps: [
                "填写项目简介",
                "填写相关单位/个人简介",
                "填写征集方案（无偿捐赠不需要填写）"
            ],
            paidModes: ["旧藏", "购买", "有偿捐赠", "拨交", "移交", "交换", "其他"],
            freeFlowSteps: [
                "下载《浙江美术馆捐赠作品征集项目专家鉴定评估意见表》，专家填写评估意见。",
                "专家签署后扫描上传，作为《审批表》附件提交馆部审批。",
                "填报《浙江美术馆无偿捐赠作品征集项目审批表》。",
                "制作捐赠证书上传系统，向捐赠者颁发。",
                "制作费用发放单，向鉴定评估专家发放论证费，向被征集人发放征集费用并将单据上传系统。",
                "确定项目完成，整理纸质和电子档案，向档案管理员移交。",
                "通知库房管理员，将审批结束后的作品入库。",
                "保存项目"
            ],
            paidFlowSteps: [
                "立项申请：填写《浙江美术馆藏品征集立项申请表》，向馆部申报项目审批。",
                "项目评估：组织相关专家对拟征集作品进行鉴定评估并形成征集意见。",
                "填报《浙江美术馆藏品征集项目申报文本》，向浙江省文化和旅游厅申报征集项目。",
                "将审批后的《浙江美术馆藏品征集项目申报文本》扫描上传。",
                "下载《浙江美术馆作品征集协议书》空白模板，与捐赠者签订《征集协议书》。",
                "将签署后的《浙江美术馆作品征集协议书》扫描上传。",
                "制作捐赠证书上传系统，向捐赠者颁发。",
                "制作费用发放单，向鉴定评估专家发放论证费，向被征集人发放征集费用并将单据上传系统。",
                "确定项目完成，整理纸质和电子档案，向档案管理员移交。",
                "通知库房管理员，将审批结束后的作品入库。",
                "保存项目"
            ],
            quickLinks: [
                { title: "《浙江美术馆藏品征集工作流程》" },
                { title: "《征集方式》" }
            ],
            downloadLinks: [
                { title: "《浙江美术馆藏品征集工作流程》" },
                { title: "《征集方式》" },
                { title: "《浙江美术馆捐赠作品征集项目专家鉴定评估意见表》" },
                { title: "《浙江美术馆藏品征集项目申报表签章、申报文本模板》" },
                { title: "《浙江美术馆藏品征集协议书》" }
            ]
        };
    },
    methods: {
        previewResource(item) {
            const title = item && item.title ? item.title : "附件";
            this.$message.info(`${title} 下载功能待接入`);
        }
    }
};
</script>

<style scoped>
.acquisition-template-page {
    padding: 12px;
    background: #f2f6fb;
    box-sizing: border-box;
}

.acquisition-template-tabs /deep/ .el-tabs__header {
    margin: 0 0 12px;
}

.acquisition-template-tabs /deep/ .el-tabs__nav-wrap::after {
    background-color: #d8e2ef;
}

.acquisition-template-tabs /deep/ .el-tabs__item {
    height: 34px;
    line-height: 34px;
    color: #3e5a82;
}

.acquisition-template-tabs /deep/ .el-tabs__item.is-active {
    color: #2f87ff;
    font-weight: 600;
}

.flow-chart-panel,
.attachment-panel {
    border: 1px solid #d9e1ec;
    border-radius: 8px;
    background: #ffffff;
}

.flow-chart-scroll {
    overflow-x: auto;
}

.flow-chart-board {
    min-width: 1500px;
    padding: 18px 16px 24px;
    background: linear-gradient(180deg, #fff7d8 0%, #fff8e3 100%);
}

.flow-chart-common {
    display: grid;
    grid-template-columns: 1fr 260px 1fr;
    align-items: start;
    gap: 28px;
}

.flow-chart-common__side {
    display: flex;
    gap: 22px;
    padding-top: 68px;
}

.flow-chart-common__side--left {
    justify-content: flex-start;
}

.flow-chart-common__side--right {
    justify-content: flex-end;
}

.flow-chart-main {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.flow-chart-main__line {
    width: 1px;
    height: 34px;
    background: #7f8792;
}

.flow-chart-divider {
    width: 60%;
    height: 1px;
    margin: 14px auto 0;
    background: #8d939b;
}

.flow-chart-branches {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 88px;
    padding: 8px 80px 0;
}

.flow-branch {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.flow-branch__head {
    min-width: 110px;
    margin-bottom: 22px;
    padding: 10px 18px;
    border: 1px solid #6d7580;
    border-radius: 2px;
    background: #ffffff;
    color: #5b6068;
    text-align: center;
    line-height: 1.4;
    box-shadow: 0 1px 0 rgba(0, 0, 0, 0.05);
}

.flow-branch__head--stacked {
    display: flex;
    flex-direction: column;
    gap: 2px;
}

.flow-branch__stack {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 22px;
    width: 100%;
}

.flow-branch__stack::before {
    content: "";
    position: absolute;
    top: 10px;
    bottom: 18px;
    left: 50%;
    width: 1px;
    background: #8d939b;
    transform: translateX(-50%);
}

.flow-node {
    position: relative;
    z-index: 1;
    padding: 10px 18px;
    border: 1px solid #6d7580;
    border-radius: 2px;
    background: #ffffff;
    color: #5b6068;
    text-align: center;
    line-height: 1.5;
    box-shadow: 0 1px 0 rgba(0, 0, 0, 0.05);
}

.flow-node--root,
.flow-node--method {
    min-width: 180px;
}

.flow-node--compact {
    max-width: 240px;
    min-height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
}

.flow-node--step {
    width: min(420px, 100%);
    font-size: 13px;
}

.attachment-panel {
    padding: 18px 18px 22px;
}

.attachment-quick-links {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 220px));
    gap: 16px;
    margin-bottom: 18px;
}

.quick-link-card {
    min-height: 72px;
    padding: 18px 16px;
    border: 1px solid #d9e1ec;
    background: #ffffff;
    color: #2f87ff;
    text-align: left;
    line-height: 1.6;
    cursor: pointer;
}

.quick-link-card:hover,
.download-link-button:hover {
    color: #1b6de0;
}

.attachment-download-card {
    border: 1px solid #d9e1ec;
    background: #ffffff;
}

.attachment-download-card__header {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 14px 16px;
    border-bottom: 1px solid #d9e1ec;
    background: #f7faff;
    color: #445978;
    font-weight: 600;
}

.attachment-download-list {
    display: flex;
    flex-direction: column;
}

.download-link-button {
    padding: 12px 16px;
    border: 0;
    border-bottom: 1px solid #e5ebf3;
    background: #ffffff;
    color: #2f87ff;
    text-align: left;
    line-height: 1.6;
    cursor: pointer;
}

.download-link-button:last-child {
    border-bottom: 0;
}

@media (max-width: 1200px) {
    .attachment-quick-links {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 768px) {
    .acquisition-template-page {
        padding: 10px;
    }

    .attachment-panel {
        padding: 14px;
    }

    .flow-chart-board {
        padding: 14px 12px 18px;
    }
}
</style>
