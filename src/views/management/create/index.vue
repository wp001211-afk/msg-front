<template>
    <div style="padding: 20px;">
        <PageHeaderCard title="新增藏品信息采集" description="覆盖基础信息、征集来源、图像资料、RFID 定位和延展件录入。">
            <template slot="extra">
          
                <a-button type="primary" @click="saveEntry">保存并入库</a-button>
            </template>
        </PageHeaderCard>

        <a-row :gutter="16">
            <a-col :xl="16" :lg="24">
                <a-card class="page-card" :bordered="false">
                    <div class="page-section-title">基础信息</div>
                    <a-row :gutter="16">
                        <a-col :span="12"><a-input v-model="form.code" placeholder="馆内编号" /></a-col>
                        <a-col :span="12"><a-input v-model="form.name" placeholder="藏品名称" /></a-col>
                        <a-col :span="12" style="margin-top: 12px"><a-input v-model="form.category"
                                placeholder="分类" /></a-col>
                        <a-col :span="12" style="margin-top: 12px"><a-input v-model="form.author"
                                placeholder="作者" /></a-col>
                        <a-col :span="12" style="margin-top: 12px"><a-input v-model="form.year"
                                placeholder="创作年代" /></a-col>
                        <a-col :span="12" style="margin-top: 12px"><a-input v-model="form.material"
                                placeholder="材质" /></a-col>
                        <a-col :span="24" style="margin-top: 12px"><a-input v-model="form.size"
                                placeholder="尺寸" /></a-col>
                    </a-row>
                </a-card>

                <a-card class="page-card" :bordered="false">
                    <div class="page-section-title">征集与定位信息</div>
                    <a-row :gutter="16">
                        <a-col :span="12"><a-input v-model="form.method" placeholder="征集方式" /></a-col>
                        <a-col :span="12"><a-input v-model="form.source" placeholder="来源" /></a-col>
                        <a-col :span="12" style="margin-top: 12px"><a-input v-model="form.project"
                                placeholder="所属项目" /></a-col>
                        <a-col :span="12" style="margin-top: 12px"><a-input v-model="form.rfid"
                                placeholder="RFID 编号" /></a-col>
                        <a-col :span="8" style="margin-top: 12px"><a-input v-model="form.room"
                                placeholder="库房" /></a-col>
                        <a-col :span="8" style="margin-top: 12px"><a-input v-model="form.area"
                                placeholder="区域" /></a-col>
                        <a-col :span="8" style="margin-top: 12px"><a-input v-model="form.shelf"
                                placeholder="货架" /></a-col>
                    </a-row>
                </a-card>


            </a-col>

            <a-col :xl="8" :lg="24">
                <a-card class="page-card" :bordered="false">
                    <div class="page-section-title">图像与研究信息</div>
                    <div class="upload-preview">主图上传区域</div>
                    <a-textarea v-model="form.inscription" :rows="3" placeholder="题跋释文" style="margin-top: 12px" />
                    <a-textarea v-model="form.seal" :rows="2" placeholder="印鉴信息" style="margin-top: 12px" />
                    <a-textarea v-model="form.research" :rows="4" placeholder="学术研究成果" style="margin-top: 12px" />
                </a-card>
            </a-col>
        </a-row>


    </div>
</template>

<script>
import PageHeaderCard from "@/component/PageHeaderCard.vue";

export default {
    name: "StorageCollectionEntry",
    components: {
        PageHeaderCard
    },
    data() {
        return {
            addModalVisible: false,
            form: {
                code: "CP-2026-001",
                name: "潮生江岸图",
                category: "绘画",
                author: "馆藏征集",
                year: "2026",
                material: "纸本设色",
                size: "136cm x 68cm",
                method: "无偿捐赠",
                source: "艺术家本人",
                project: "浙美征2026年1号",
                rfid: "RFID-778201",
                room: "一号库",
                area: "A 区",
                shelf: "A-03-02",
                inscription: "",
                seal: "",
                research: ""
            },
            addonForm: {
                name: "",
                code: "",
                category: "",
                author: "",
                size: "",
                note: ""
            },
            addons: [
                { name: "作品题签", code: "FJ-001", category: "附件", author: "随件", size: "20cm x 6cm", note: "题签原件" }
            ],
            addonColumns: [
                { title: "名称", dataIndex: "name" },
                { title: "编号", dataIndex: "code" },
                { title: "类别", dataIndex: "category" },
                { title: "作者", dataIndex: "author" },
                { title: "尺寸", dataIndex: "size" },
                { title: "备注", dataIndex: "note" }
            ]
        };
    },
    methods: {
        saveEntry() {
            this.$message.success("藏品采集信息已保存，并已进入在库状态。");
        },
        handleAddAddon() {
            if (!this.addonForm.name) {
                this.$message.warning("请先填写延展件名称。");
                return;
            }
            this.addons.push(Object.assign({}, this.addonForm));
            this.addonForm = {
                name: "",
                code: "",
                category: "",
                author: "",
                size: "",
                note: ""
            };
            this.addModalVisible = false;
            this.$message.success("延展件已添加。");
        }
    }
};
</script>

<style scoped>
.upload-preview {
    height: 180px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #73849a;
    background: linear-gradient(135deg, #edf3ff 0%, #dbe8ff 100%);
}
</style>