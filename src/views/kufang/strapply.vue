<template>
    <div style="padding: 20px;">
        <PageHeaderCard title="库房日常管理" description="处理每日值班日志、盘点进度、人员进出审批和异常巡检事项。" />

        <div class="summary-grid">
            <div v-for="item in dailyTodos" :key="item.title" class="summary-card">
                <div class="label">{{ item.title }}</div>
                <div class="value">{{ item.count }}</div>
                <div class="meta">需优先处理</div>
            </div>
        </div>

        <a-row :gutter="16" style="margin-top: 16px">
            <a-col :xl="12" :lg="24">
                <a-card class="page-card" :bordered="false">
                    <div class="page-section-title">今日库房日志</div>
                    <a-row :gutter="16">
                        <a-col :span="12"><a-input v-model="logForm.operator" placeholder="值班人员" /></a-col>
                        <a-col :span="12"><a-input v-model="logForm.temperature" placeholder="温湿度" /></a-col>
                        <a-col :span="24" style="margin-top: 12px"><a-textarea v-model="logForm.inspect" :rows="4"
                                placeholder="巡检记录" /></a-col>
                        <a-col :span="24" style="margin-top: 12px"><a-textarea v-model="logForm.exception" :rows="3"
                                placeholder="异常说明" /></a-col>
                        <a-col :span="24" style="margin-top: 12px"><a-button type="primary"
                                @click="$message.success('日志已提交')">提交日志</a-button></a-col>
                    </a-row>
                </a-card>
            </a-col>

            <a-col :xl="12" :lg="24">
                <a-card class="page-card" :bordered="false">
                    <div class="page-section-title">盘点任务</div>
                    <a-table :data-source="inventoryTasks" :columns="inventoryColumns" :pagination="false"
                        row-key="key">
                        <template slot="progress" slot-scope="text">
                            <a-progress :percent="text" size="small" />
                        </template>
                    </a-table>
                </a-card>
            </a-col>
        </a-row>

        <a-card class="page-card" :bordered="false">
            <div class="page-section-title">人员进出审批</div>
            <a-table :data-source="approvalEntries" :columns="approvalColumns" :pagination="false" row-key="key" />
        </a-card>
    </div>
</template>

<script>
import PageHeaderCard from "@/component/PageHeaderCard.vue";
import { dailyTodos, inventoryTasks, approvalEntries } from "@/mock/data";

export default {
    name: "StorageDaily",
    components: {
        PageHeaderCard
    },
    data() {
        return {
            dailyTodos,
            inventoryTasks,
            approvalEntries,
            logForm: {
                operator: "李强",
                temperature: "温度 20℃ / 湿度 46%",
                inspect: "",
                exception: ""
            },
            inventoryColumns: [
                { title: "任务名称", dataIndex: "name" },
                { title: "负责人", dataIndex: "owner" },
                { title: "进度", dataIndex: "progress", scopedSlots: { customRender: "progress" } },
                { title: "差异数量", dataIndex: "difference" }
            ],
            approvalColumns: [
                { title: "申请人", dataIndex: "applicant" },
                { title: "事由", dataIndex: "purpose" },
                { title: "访问日期", dataIndex: "visitDate" },
                { title: "状态", dataIndex: "status" }
            ]
        };
    }
};
</script>