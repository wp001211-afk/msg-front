<template>
    <div class="liucheng-page">
        <!-- 上半部分：交接流程 -->
        <div class="process-section">
            <div class="process-header">
                <div class="process-header__left">
                    <div class="process-title">交接流程</div>
                    <div class="process-desc">说明藏品调用、交接、入库回馆的完整流程。</div>
                </div>
                <div class="process-header__right">
                    <el-button type="primary" size="small" icon="el-icon-document">查看办理提示</el-button>
                </div>
            </div>
            <div class="process-content">
                <ul class="process-list">
                    <li>1. 在藏品查询中检索所需藏品信息，并保存为调用清单。</li>
                    <li>2. 填写《浙江美术馆藏品调用申请审批表》，提交馆部审批。</li>
                    <li>3. 馆外单位调用需同步准备介绍信、清单与借用协议。</li>
                    <li>4. 签订协议后将扫描件上传系统，并通知库房管理人员。</li>
                    <li>5. 按规定日期办理出库、交接、回馆入库及档案归集。</li>
                </ul>
            </div>
        </div>

        <!-- 下半部分：表单卡片 -->
        <div class="form-list-section">
            <el-row :gutter="20">
                <el-col :span="6" v-for="(item, index) in forms" :key="index">
                    <div class="form-card">
                        <div class="form-card__tag">{{ item.tag }}</div>
                        <div class="form-card__title">{{ item.title }}</div>
                        <div class="form-card__desc">{{ item.desc }}</div>
                        <div class="form-card__actions">
                            <el-button size="small">预览</el-button>
                            <el-button type="primary" size="small" icon="el-icon-download">下载</el-button>
                        </div>
                    </div>
                </el-col>
            </el-row>
        </div>
    </div>
</template>

<script>
export default {
    name: "HandoverProcess",
    data() {
        return {
            forms: [
                {
                    tag: "交接表",
                    title: "藏品出入库交接表",
                    desc: "用于办理藏品出库与入库时的交接确认。"
                },
                {
                    tag: "现状描述",
                    title: "重要藏品交接现状描述表",
                    desc: "重点记录重要藏品交接前后的现状与附图。"
                },
                {
                    tag: "交接表",
                    title: "非藏品出入库交接表",
                    desc: "适用于展陈器材、包装箱等非藏品物资的交接。"
                },
                {
                    tag: "现状描述",
                    title: "重要非藏品交接现状描述表",
                    desc: "用于重要非藏品物资现状描述与附件上传。"
                }
            ]
        };
    }
};
</script>

<style scoped>
.liucheng-page {
    padding: 20px;
}

/* 顶部交接流程区块 */
.process-section {
    background-color: #ffffff;
    border-radius: 6px;
    border: 1px solid #ebeef5;
    padding: 24px;
    margin-bottom: 24px;
}

.process-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 24px;
}

.process-title {
    font-size: 17px;
    font-weight: 700;
    color: #1f2d3d;
    margin-bottom: 6px;
}

.process-desc {
    font-size: 13px;
    color: #8c9eae;
}

.process-list {
    list-style: none;
    padding: 0;
    margin: 0;
}

.process-list li {
    font-size: 14px;
    color: #3f4e61;
    line-height: 2;
}

/* 底部表单卡片区块 */
.form-card {
    background-color: #ffffff;
    border-radius: 6px;
    border: 1px solid #ebeef5;
    padding: 20px;
    display: flex;
    flex-direction: column;
    height: 100%;
}

.form-card__tag {
    display: inline-block;
    align-self: flex-start;
    padding: 2px 10px;
    background-color: #eaf3ff;
    color: #3a80ff;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 500;
    margin-bottom: 12px;
}

.form-card__title {
    font-size: 15px;
    font-weight: 700;
    color: #1f2d3d;
    margin-bottom: 10px;
}

.form-card__desc {
    font-size: 13px;
    color: #798b9e;
    flex: 1;
    line-height: 1.6;
    margin-bottom: 20px;
}

.form-card__actions {
    display: flex;
    gap: 10px;
}
</style>
