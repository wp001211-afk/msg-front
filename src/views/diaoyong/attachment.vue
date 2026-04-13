<template>
    <div  style="padding: 20px;">
        <PageHeaderCard title="调用申请附件" description="集中管理藏品调用申请过程中的申请函、协议、批示意见、保险单和交接附件。">
            <template slot="extra">
                <a-button class="violet-action" @click="uploadAll">批量上传</a-button>
            </template>
        </PageHeaderCard>

        <a-row :gutter="16">
            <a-col :xl="16" :lg="24">
                <a-card class="page-card" :bordered="false">
                    <a-table :data-source="tasks" :columns="columns" row-key="key"
                        :pagination="{ pageSize: 6, showSizeChanger: true, showQuickJumper: true, showTotal: (total) => `共${total}条`, pageSizeOptions: ['6', '12', '24'] }">
                        <template slot="status" slot-scope="text">
                            <a-tag :color="statusColor(text)">{{ text }}</a-tag>
                        </template>
                        <template slot="action" slot-scope="text, record">
                            <div class="table-actions">
                                <a-button size="small" class="ocean-action table-button"
                                    @click="upload(record)">上传</a-button>
                                <a-button size="small" class="amber-action table-button"
                                    @click="download(record)">下载</a-button>
                            </div>
                        </template>
                    </a-table>
                </a-card>
            </a-col>
            <a-col :xl="8" :lg="24">
                <a-card class="page-card" :bordered="false">
                    <div class="page-section-title">上传要求</div>
                    <div class="attach-tip" v-for="item in tips" :key="item.title">
                        <div class="tip-title">{{ item.title }}</div>
                        <div class="soft-text">{{ item.desc }}</div>
                    </div>
                </a-card>
            </a-col>
        </a-row>
    </div>
</template>

<script>
import PageHeaderCard from "@/component/PageHeaderCard.vue";

export default {
    name: "CollectionCallAttachments",
    components: {
        PageHeaderCard
    },
    data() {
        return {
            tasks: [
                {
                    key: "att-1",
                    requestNo: "ZJMSGDY20260325001",
                    name: "馆外单位申请函",
                    owner: "张黛儿",
                    updatedAt: "2026-03-25",
                    status: "待上传"
                },
                {
                    key: "att-2",
                    requestNo: "ZJMSGDY20260318003",
                    name: "藏品借用协议",
                    owner: "任书韵",
                    updatedAt: "2026-03-21",
                    status: "已上传"
                },
                {
                    key: "att-3",
                    requestNo: "ZJMSGDY20260312008",
                    name: "保险单扫描件",
                    owner: "黄松清",
                    updatedAt: "2026-03-19",
                    status: "待补件"
                }
            ],
            tips: [
                { title: "申请函文件", desc: "馆外调用需上传加盖公章的申请函，馆内调用需补充调用单和调用清单。" },
                { title: "协议与批示", desc: "如涉及借用协议或领导批示，请同步上传签字盖章后的正式版本。" },
                { title: "保险与交接材料", desc: "运输保险、交接确认单和现场照片建议一并上传，便于后续归档查询。" }
            ],
            columns: [
                { title: "申请单号", dataIndex: "requestNo" },
                { title: "附件名称", dataIndex: "name" },
                { title: "责任人", dataIndex: "owner" },
                { title: "最近更新", dataIndex: "updatedAt" },
                { title: "状态", dataIndex: "status", scopedSlots: { customRender: "status" } },
                { title: "操作", key: "action", width: 180, scopedSlots: { customRender: "action" } }
            ]
        };
    },
    methods: {
        statusColor(status) {
            return {
                待上传: "gold",
                已上传: "green",
                待补件: "orange"
            }[status] || "default";
        },
        upload(record) {
            this.$message.success(`已打开 ${record.requestNo} 的上传窗口。`);
        },
        download(record) {
            this.$message.success(`已开始下载 ${record.name}。`);
        },
        uploadAll() {
            this.$message.success("批量上传窗口已打开。");
        }
    }
};
</script>

<style scoped>
.table-actions {
    display: flex;
    gap: 8px;
}

.table-button {
    border: 0;
    color: #fff;
}

.attach-tip {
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
</style>