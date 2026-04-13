<template>
    <div style="padding: 20px;">
        <PageHeaderCard title="高清图像调用模版下载" description="集中提供申请表、调用协议和使用授权说明，便于申请前快速下载与查阅。" />

        <a-row :gutter="16">
            <a-col v-for="item in templates" :key="item.key" :xl="8" :md="12" :xs="24">
                <a-card class="page-card template-card" :bordered="false">
                    <a-tag color="blue">{{ item.badge }}</a-tag>
                    <div class="template-title">{{ item.name }}</div>
                    <div class="template-desc">{{ item.desc }}</div>
                    <div class="template-meta">{{ item.format }} · 更新于 {{ item.updatedAt }}</div>
                    <div class="template-actions">
                        <a-button class="soft-action" @click="preview(item)">预览</a-button>
                        <a-button class="sunset-action" @click="download(item)">下载</a-button>
                    </div>
                </a-card>
            </a-col>
        </a-row>
    </div>
</template>

<script>
import PageHeaderCard from "@/component/PageHeaderCard.vue";
import { imageCallTemplates } from "@/mock/imageCallData";

export default {
    name: "ImageCallTemplate",
    components: {
        PageHeaderCard
    },
    data() {
        return {
            templates: imageCallTemplates
        };
    },
    methods: {
        preview(item) {
            this.$message.success(`已打开 ${item.name} 预览。`);
        },
        download(item) {
            this.$message.success(`${item.name} 下载任务已创建。`);
        }
    }
};
</script>

<style scoped>
.template-card {
    height: 100%;
    border-radius: 10px;
    background:
        radial-gradient(circle at top right, rgba(255, 138, 52, 0.18), transparent 28%),
        linear-gradient(145deg, #ffffff 0%, #fff8f2 100%);
}

.template-title {
    margin-top: 14px;
    color: #17375e;
    font-size: 20px;
    font-weight: 700;
}

.template-desc {
    margin-top: 10px;
    color: #6d7c92;
    line-height: 1.8;
}

.template-meta {
    margin-top: 12px;
    color: #8d7a73;
}

.template-actions {
    margin-top: 18px;
    display: flex;
    gap: 10px;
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