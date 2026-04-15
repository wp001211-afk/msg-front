<template>
    <div class="collection-call-page">
        <el-card shadow="never" class="call-header-card">
            <div class="call-header">
                <div class="call-header__title">调用申请</div>
                <div class="call-header__actions">
                    <template v-if="isViewMode">
                        <el-button size="small" @click="goBack">返回</el-button>
                        <el-button size="small" type="primary" plain @click="printRecord">打印</el-button>
                    </template>
                    <template v-else>
                        <el-button size="small" @click="saveDraft">保存草稿</el-button>
                        <el-button size="small" type="primary" @click="submitApply">提交</el-button>
                    </template>
                </div>
            </div>
        </el-card>

        <el-card shadow="never" class="step-card">
            <el-steps :active="activeStep" finish-status="success" align-center>
                <el-step v-for="item in steps" :key="item" :title="item" />
            </el-steps>
        </el-card>

        <el-row :gutter="16" class="content-row">
            <el-col :xl="16" :lg="16" :md="24" :sm="24">
                <el-card shadow="never" class="panel-card info-card">
                    <div slot="header" class="panel-title">调用信息</div>
                    <el-form :model="form" label-width="80px" class="call-form">
                        <!-- Row 1: 调用单号 | 单位/个人 | 调用单位 | 调用人 -->
                        <el-row :gutter="14">
                            <el-col :span="12">
                                <el-form-item label="调用单号">
                                    <el-input v-model="form.recordNo" disabled placeholder="系统自动生成" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="单位/个人">
                                    <el-select v-model="form.unitType" :disabled="isViewMode" placeholder="请选择"
                                        style="width:100%">
                                        <el-option label="单位" value="unit" />
                                        <el-option label="个人" value="person" />
                                    </el-select>
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row :gutter="14">
                            <el-col :span="12">
                                <el-form-item label="调用单位">
                                    <el-input v-model="form.callingUnit" :disabled="isViewMode" placeholder="请选调用单位" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="调用人">
                                    <el-input v-model="form.caller" :disabled="isViewMode" placeholder="调用人" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <!-- Row 2: 经办人 | 调用时间 | 预计入库时间 -->
                        <el-row :gutter="14">
                            <el-col :span="12">
                                <el-form-item label="经办人">
                                    <el-input v-model="form.handler" :disabled="isViewMode" placeholder="经办人" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="调用时间">
                                    <el-date-picker v-model="form.callTime" type="datetime" :disabled="isViewMode"
                                        placeholder="请选择调用时间" style="width:100%" value-format="yyyy-MM-dd HH:mm:ss" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row :gutter="14">
                            <el-col :span="12">
                                <el-form-item label="预计入库">
                                    <el-date-picker v-model="form.expectedInTime" type="datetime" :disabled="isViewMode"
                                        placeholder="请选择入库时间" style="width:100%" value-format="yyyy-MM-dd HH:mm:ss" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <!-- Row 3: 调用原因 | 备注 -->
                        <el-row :gutter="14">
                            <el-col :span="12">
                                <el-form-item label="调用原因" class="textarea-item">
                                    <el-input v-model="form.reason" :disabled="isViewMode" type="textarea" :rows="3"
                                        placeholder="调用原因" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="备注" class="textarea-item">
                                    <el-input v-model="form.remarks" :disabled="isViewMode" type="textarea" :rows="3"
                                        placeholder="备注" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                    </el-form>
                </el-card>

                <el-card shadow="never" class="panel-card list-card">
                    <div slot="header" class="list-header">
                        <div class="panel-title-wrap">
                            <span class="panel-title">调用清单</span>
                            <span v-if="selectedListName" class="list-source">来源清单：{{ selectedListName }}</span>
                        </div>
                        <el-button v-if="!isViewMode" size="small" type="primary" plain @click="openListDialog">
                            从查询页添加
                        </el-button>
                    </div>

                    <el-table :data="selectedCollections" class="collection-table"
                        header-row-class-name="table-header-row">
                        <el-table-column prop="collectionCode" label="藏品编号" min-width="120" />
                        <el-table-column prop="name" label="藏品名称" min-width="220" />
                        <el-table-column prop="author" label="作者" min-width="120" />
                        <el-table-column label="当前状态" min-width="120">
                            <template slot-scope="{ row }">
                                <span
                                    :class="['status-pill', row.storageStatus === '在库' ? 'status-pill--success' : 'status-pill--warning']">
                                    {{ row.storageStatus }}
                                </span>
                            </template>
                        </el-table-column>
                    </el-table>
                </el-card>
            </el-col>

            <el-col :xl="8" :lg="8" :md="24" :sm="24">
                <el-card shadow="never" class="panel-card attachment-card">
                    <div slot="header" class="panel-title">附件材料</div>
                    <div v-for="item in attachments" :key="item.key" class="attachment-row">
                        <div class="attachment-row__info">
                            <div class="attachment-row__name">{{ item.name }}</div>
                            <div class="attachment-row__desc">{{ item.desc }}</div>
                        </div>
                        <div class="attachment-row__action">
                            <span
                                :class="['attachment-status', item.status === '已上传' ? 'attachment-status--done' : 'attachment-status--waiting']">
                                {{ item.status }}
                            </span>
                            <el-button size="small" plain :disabled="isViewMode" @click="triggerUpload(item.key)">
                                上传
                            </el-button>
                            <input :ref="'uploader-' + item.key" class="hidden-uploader" type="file"
                                @change="handleAttachmentUpload($event, item.key)" />
                        </div>
                    </div>
                </el-card>

                <el-card shadow="never" class="panel-card progress-card">
                    <div slot="header" class="panel-title">流程进度</div>
                    <div class="progress-list">
                        <div v-for="item in timeline" :key="item.title" class="progress-item">
                            <div class="progress-item__line"></div>
                            <span :class="['progress-item__dot', 'progress-item__dot--' + item.status]"></span>
                            <div class="progress-item__content">
                                <div class="progress-item__title">{{ item.title }}</div>
                                <div class="progress-item__desc">{{ item.desc }}</div>
                            </div>
                        </div>
                    </div>
                </el-card>
            </el-col>
        </el-row>

        <el-dialog title="藏品清单及明细" :visible.sync="listDialogVisible" width="1500px" top="4vh"
            :close-on-click-modal="false" append-to-body class="collection-list-dialog">
            <div class="dialog-block">
                <div class="dialog-block__title">藏品清单</div>
                <el-table ref="listTable" :data="listPageRows" highlight-current-row height="235" border row-key="id"
                    @current-change="handleCurrentListChange" @row-click="handleCurrentListChange">
                    <el-table-column type="index" label="序" width="60" />
                    <el-table-column prop="name" label="清单名" min-width="320" />
                    <el-table-column prop="createdAt" label="创建时间" width="180" />
                    <el-table-column prop="count" label="藏品数" width="120" />
                </el-table>
                <div class="dialog-pagination">
                    <span class="dialog-pagination__total">共 {{ collectionLists.length }} 条</span>
                    <el-pagination small layout="prev, pager, next, sizes" :current-page="listPage"
                        :page-size="listPageSize" :page-sizes="[2, 5, 10, 20, 100]" :total="collectionLists.length"
                        @current-change="handleListPageChange" @size-change="handleListSizeChange" />
                </div>
            </div>

            <div class="dialog-block dialog-block--detail">
                <div class="dialog-block__title">清单详情</div>
                <el-table :data="currentListDetails" height="365" border>
                    <el-table-column type="index" label="序" width="56" />
                    <el-table-column prop="name" label="藏品名称" min-width="220" />
                    <el-table-column prop="category1" label="类别一级" width="110" />
                    <el-table-column prop="category2" label="类别二级" width="130" />
                    <el-table-column prop="category3" label="类别三级" width="100" />
                    <el-table-column prop="creationYear" label="创作年代" width="110" />
                    <el-table-column prop="material" label="质地" width="90" />
                    <el-table-column prop="size" label="尺寸" min-width="300" />
                    <el-table-column prop="actualCount" label="实际数量" width="96" />
                    <el-table-column prop="registerNo" label="藏品登记号" width="120" />
                    <el-table-column prop="author" label="作者" width="110" />
                    <el-table-column prop="form" label="形态形制" width="100" />
                    <el-table-column label="图片" width="118">
                        <template slot-scope="{ row }">
                            <div :class="['detail-thumb', 'detail-thumb--' + row.thumbTone]"></div>
                        </template>
                    </el-table-column>
                    <el-table-column prop="storageStatus" label="库存状态" width="100" />
                </el-table>
            </div>

            <span slot="footer" class="dialog-footer">
                <el-button @click="listDialogVisible = false">取消</el-button>
                <el-button type="primary" @click="confirmListSelection">确认</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
const collectionListRows = [
    { id: "list-1", name: "吴冠中·副本", createdAt: "2025-10-17", count: 8 },
    { id: "list-2", name: "吴冠中", createdAt: "2025-10-17", count: 8 },
    { id: "list-3", name: "中国画", createdAt: "2025-10-23", count: 5 },
    { id: "list-4", name: "书法", createdAt: "2025-10-25", count: 2 }
];

const collectionDetailMap = {
    "list-1": [
        {
            id: "detail-1",
            collectionCode: "CP-2024-011",
            name: "吴冠中油画半圈",
            category1: "绘画",
            category2: "油画含丙烯画",
            category3: "风景",
            creationYear: "1998XXXX",
            material: "布面",
            size: "画心：长 50 厘米；宽 60 厘米 外框：长 76 厘米；宽 86 厘米；厚 8 厘米",
            actualCount: 1,
            registerNo: "2606",
            author: "吴冠中",
            form: "镜框",
            technique: "设色",
            storageStatus: "在库",
            thumbTone: "forest"
        },
        {
            id: "detail-2",
            collectionCode: "CP-2024-012",
            name: "吴冠中油画春",
            category1: "绘画",
            category2: "油画含丙烯画",
            category3: "风景",
            creationYear: "1999XXXX",
            material: "布面",
            size: "画心：长 73 厘米；宽 91 厘米 外框：长 99 厘米；宽 117 厘米；厚 7.5 厘米",
            actualCount: 1,
            registerNo: "2607",
            author: "吴冠中",
            form: "镜框",
            technique: "设色",
            storageStatus: "在库",
            thumbTone: "jade"
        },
        {
            id: "detail-3",
            collectionCode: "CP-2024-013",
            name: "吴冠中油画岸",
            category1: "绘画",
            category2: "油画含丙烯画",
            category3: "风景",
            creationYear: "2002XXXX",
            material: "布面",
            size: "画心：长 70 厘米；宽 60 厘米 外框：长 96 厘米；宽 86 厘米；厚 7 厘米",
            actualCount: 1,
            registerNo: "2608",
            author: "吴冠中",
            form: "镜框",
            technique: "设色",
            storageStatus: "在库",
            thumbTone: "rose"
        }
    ],
    "list-2": [
        {
            id: "detail-4",
            collectionCode: "CP-2024-014",
            name: "江南园林册页",
            category1: "绘画",
            category2: "中国画含水墨画",
            category3: "山水",
            creationYear: "2006XXXX",
            material: "纸本",
            size: "画心：长 32 厘米；宽 200 厘米",
            actualCount: 1,
            registerNo: "2650",
            author: "周治米",
            form: "册页",
            technique: "水墨",
            storageStatus: "出库中",
            thumbTone: "gold"
        },
        {
            id: "detail-5",
            collectionCode: "CP-2024-015",
            name: "钱塘江春色图",
            category1: "绘画",
            category2: "中国画含水墨画",
            category3: "山水",
            creationYear: "2017",
            material: "设色纸本",
            size: "68cm x 138cm",
            actualCount: 1,
            registerNo: "CP-2024-001",
            author: "许江",
            form: "立轴",
            technique: "设色",
            storageStatus: "在库",
            thumbTone: "ink"
        }
    ],
    "list-3": [
        {
            id: "detail-6",
            collectionCode: "CP-2024-021",
            name: "金松中国画尺八杭州认祖图",
            category1: "绘画",
            category2: "中国画含水墨画",
            category3: "人物",
            creationYear: "2004XXXX",
            material: "纸本",
            size: "画心：长 32 厘米；宽 200 厘米",
            actualCount: 1,
            registerNo: "1",
            author: "金松",
            form: "托片",
            technique: "白描",
            storageStatus: "在库",
            thumbTone: "gold"
        },
        {
            id: "detail-7",
            collectionCode: "CP-2024-022",
            name: "池沙鸿中国画浙南古山道",
            category1: "绘画",
            category2: "中国画含水墨画",
            category3: "人物",
            creationYear: "2004XXXX",
            material: "纸本",
            size: "画心：长 191 厘米；宽 180 厘米 外边：长 200 厘米；宽 189 厘米",
            actualCount: 1,
            registerNo: "2",
            author: "池沙鸿",
            form: "镜片",
            technique: "写意",
            storageStatus: "申请中",
            thumbTone: "ink"
        }
    ],
    "list-4": [
        {
            id: "detail-8",
            collectionCode: "CP-2024-023",
            name: "书法册页",
            category1: "书法",
            category2: "行草",
            category3: "册页",
            creationYear: "2012",
            material: "纸本",
            size: "长 42 厘米；宽 28 厘米",
            actualCount: 2,
            registerNo: "3012",
            author: "王冬龄",
            form: "册页",
            technique: "书法",
            storageStatus: "在库",
            thumbTone: "forest"
        }
    ]
};

const callRecordLibrary = [
    {
        recordNo: "ZJMSGDY20260122001",
        department: "浙江美术馆 / 展览部",
        applicant: "任书涵",
        phone: "13800000000",
        period: "2026-01-26 至 2026-07-31",
        reason: "透明之境专题展陈布置与研究调用。",
        selectedListId: "list-3",
        attachments: {
            request: "已上传",
            agreement: "待上传",
            insurance: "待上传"
        },
        timeline: [
            { title: "申请创建", desc: "调用申请单已保存，待补齐附件。", status: "done" },
            { title: "待馆部审批", desc: "等待馆部领导审核调用必要性与时间安排。", status: "active" },
            { title: "待上传协议", desc: "审批通过后上传外借协议和保险资料。", status: "pending" }
        ]
    },
    {
        recordNo: "ZJMSGDY20260116001",
        department: "浙江美术馆 / 典藏部",
        applicant: "周婧",
        phone: "13800000000",
        period: "2026-02-12 至 2026-04-18",
        reason: "用于馆内研究与展览筹备。",
        selectedListId: "list-1",
        attachments: {
            request: "待上传",
            agreement: "待上传",
            insurance: "待上传"
        },
        timeline: [
            { title: "申请创建", desc: "调用申请单已保存，待补齐附件。", status: "done" },
            { title: "待馆部审批", desc: "等待馆部领导审核调用必要性与时间安排。", status: "active" },
            { title: "待上传协议", desc: "审批通过后上传外借协议和保险资料。", status: "pending" }
        ]
    }
];

export default {
    name: "CollectionCall",
    data() {
        return {
            isViewMode: false,
            recordNo: "",
            activeStep: 2,
            steps: ["填写申请", "选择调用清单", "上传附件", "提交审批", "上传协议与保单", "通知库房"],
            form: {
                recordNo: "",
                unitType: "unit",
                callingUnit: "浙江美术馆 / 典藏部",
                caller: "周婧",
                handler: "测试人员1",
                callTime: "",
                expectedInTime: "",
                reason: "用于馆内研究与展览筹备。",
                remarks: ""
            },
            selectedListId: "list-2",
            selectedCollections: [],
            listDialogVisible: false,
            listPage: 1,
            listPageSize: 2,
            currentDialogListId: "list-1",
            collectionLists: collectionListRows,
            attachments: [
                { key: "request", name: "调用申请函", desc: "上传签字或盖章后的调用申请函。", status: "待上传" },
                { key: "agreement", name: "调用协议", desc: "审批通过后补充上传调用协议。", status: "待上传" },
                { key: "insurance", name: "保险材料", desc: "可上传保单或承保书面说明。", status: "待上传" }
            ],
            timeline: [
                { title: "申请创建", desc: "调用申请单已保存，待补齐附件。", status: "done" },
                { title: "待馆部审批", desc: "等待馆部领导审核调用必要性与时间安排。", status: "active" },
                { title: "待上传协议", desc: "审批通过后上传外借协议和保险资料。", status: "pending" }
            ]
        };
    },
    computed: {
        selectedListName() {
            const matched = this.collectionLists.find((item) => item.id === this.selectedListId);
            return matched ? matched.name : "";
        },
        currentListDetails() {
            return collectionDetailMap[this.currentDialogListId] || [];
        },
        listPageRows() {
            const start = (this.listPage - 1) * this.listPageSize;
            return this.collectionLists.slice(start, start + this.listPageSize);
        }
    },
    created() {
        this.initPage();
    },
    methods: {
        initPage() {
            const { mode, record } = this.$route.query || {};
            this.isViewMode = mode === "view";
            this.recordNo = record || "";

            if (this.recordNo) {
                const matched = callRecordLibrary.find((item) => item.recordNo === this.recordNo);
                if (matched) {
                    this.form = {
                        recordNo: matched.recordNo || "",
                        unitType: matched.unitType || "unit",
                        callingUnit: matched.department || "",
                        caller: matched.applicant || "",
                        handler: matched.handler || "测试人员1",
                        callTime: matched.callTime || "",
                        expectedInTime: matched.expectedInTime || "",
                        reason: matched.reason || "",
                        remarks: matched.remarks || ""
                    };
                    this.selectedListId = matched.selectedListId;
                    this.currentDialogListId = matched.selectedListId;
                    this.selectedCollections = (collectionDetailMap[matched.selectedListId] || []).map(this.mapToSelectedRow);
                    this.timeline = matched.timeline.map((item) => ({ ...item }));
                    this.attachments = this.attachments.map((item) => ({
                        ...item,
                        status: matched.attachments[item.key] || item.status
                    }));
                    return;
                }
            }

            this.selectedCollections = (collectionDetailMap[this.selectedListId] || []).map(this.mapToSelectedRow);
        },
        mapToSelectedRow(row) {
            return {
                collectionCode: row.collectionCode,
                name: row.name,
                author: row.author,
                storageStatus: row.storageStatus
            };
        },
        goBack() {
            this.$router.back();
        },
        saveDraft() {
            this.$message.success("草稿已保存");
        },
        submitApply() {
            this.$message.success("调用申请已提交");
        },
        printRecord() {
            this.$message.success("已发送打印任务");
        },
        openListDialog() {
            this.listDialogVisible = true;
            this.$nextTick(() => {
                const currentIndex = this.collectionLists.findIndex((item) => item.id === this.currentDialogListId);
                if (currentIndex >= 0) {
                    const currentRow = this.collectionLists[currentIndex];
                    if (this.$refs.listTable) {
                        this.$refs.listTable.setCurrentRow(currentRow);
                    }
                }
            });
        },
        handleCurrentListChange(row) {
            if (!row) return;
            this.currentDialogListId = row.id;
        },
        handleListPageChange(page) {
            this.listPage = page;
            this.$nextTick(() => {
                const first = this.listPageRows[0];
                if (first && this.$refs.listTable) {
                    this.$refs.listTable.setCurrentRow(first);
                    this.currentDialogListId = first.id;
                }
            });
        },
        handleListSizeChange(size) {
            this.listPageSize = size;
            this.listPage = 1;
            this.$nextTick(() => {
                const first = this.listPageRows[0];
                if (first && this.$refs.listTable) {
                    this.$refs.listTable.setCurrentRow(first);
                    this.currentDialogListId = first.id;
                }
            });
        },
        confirmListSelection() {
            this.selectedListId = this.currentDialogListId;
            this.selectedCollections = this.currentListDetails.map(this.mapToSelectedRow);
            this.listDialogVisible = false;
            this.$message.success("已添加清单明细");
        },
        triggerUpload(key) {
            const ref = this.$refs["uploader-" + key];
            if (ref && ref.click) {
                ref.click();
            }
        },
        handleAttachmentUpload(event, key) {
            const file = event.target.files && event.target.files[0];
            if (!file) return;
            this.attachments = this.attachments.map((item) =>
                item.key === key ? { ...item, status: "已上传", desc: "已上传：" + file.name } : item
            );
            event.target.value = "";
            this.$message.success("附件上传成功");
        }
    }
};
</script>

<style scoped>
.collection-call-page {
    padding: 16px;
    background: #eef4fb;
}

.call-header-card,
.step-card,
.panel-card {
    border: 1px solid #dbe7f6;
    border-radius: 8px;
    box-shadow: none;
}

.call-header-card {
    margin-bottom: 14px;
}

.call-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 44px;
}

.call-header__title {
    font-size: 18px;
    font-weight: 700;
    color: #17345f;
    letter-spacing: 0.5px;
}

.call-header__actions {
    display: flex;
    gap: 10px;
}

.step-card {
    margin-bottom: 14px;
}

.content-row {
    margin-bottom: 6px;
}

.panel-card {
    margin-bottom: 14px;
}

.panel-title,
.panel-title-wrap {
    font-size: 15px;
    font-weight: 700;
    color: #16396a;
}

.list-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.panel-title-wrap {
    display: flex;
    align-items: center;
    gap: 12px;
}

.list-source {
    font-size: 12px;
    font-weight: 400;
    color: #6e86a6;
}

.call-form ::v-deep .el-form-item {
    margin-bottom: 14px;
}

.call-form ::v-deep .el-input__inner,
.call-form ::v-deep .el-textarea__inner {
    border-radius: 6px;
    border-color: #d7e3f3;
    background: #fbfdff;
    color: #23395d;
}

.textarea-item {
    margin-bottom: 0 !important;
}

.collection-table {
    border-radius: 6px;
    overflow: hidden;
}

.collection-table ::v-deep .table-header-row th {
    background: #eef5ff;
    color: #466488;
    font-weight: 600;
}

.collection-table ::v-deep td,
.collection-table ::v-deep th {
    padding: 10px 0;
}

.status-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 42px;
    padding: 3px 10px;
    border-radius: 6px;
    font-size: 12px;
    line-height: 1;
}

.status-pill--success {
    color: #51a445;
    background: #f0faea;
    border: 1px solid #bde1ac;
}

.status-pill--warning {
    color: #ff8c1a;
    background: #fff4e8;
    border: 1px solid #ffd296;
}

.attachment-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 0;
    border-bottom: 1px solid #edf2fa;
}

.attachment-row:last-child {
    border-bottom: none;
    padding-bottom: 0;
}

.attachment-row__name {
    font-size: 15px;
    font-weight: 600;
    color: #17345f;
    margin-bottom: 4px;
}

.attachment-row__desc {
    font-size: 13px;
    color: #7890af;
    line-height: 1.5;
}

.attachment-row__action {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
}

.attachment-status {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 58px;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 12px;
}

.attachment-status--waiting {
    color: #f1a100;
    background: #fff7dc;
    border: 1px solid #ffe39b;
}

.attachment-status--done {
    color: #2f9f63;
    background: #eefaf4;
    border: 1px solid #b6e5c9;
}

.hidden-uploader {
    display: none;
}

.progress-list {
    position: relative;
    padding-left: 6px;
}

.progress-item {
    position: relative;
    padding-left: 26px;
    padding-bottom: 26px;
}

.progress-item:last-child {
    padding-bottom: 0;
}

.progress-item__line {
    position: absolute;
    left: 8px;
    top: 14px;
    bottom: -14px;
    width: 2px;
    background: #dbe5f2;
}

.progress-item:last-child .progress-item__line {
    display: none;
}

.progress-item__dot {
    position: absolute;
    left: 0;
    top: 4px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #c9d5e3;
    border: 3px solid #fff;
    box-shadow: 0 0 0 2px currentColor;
}

.progress-item__dot--done {
    color: #2d89ff;
}

.progress-item__dot--active {
    color: #f5a623;
}

.progress-item__dot--pending {
    color: #c7ced8;
}

.progress-item__title {
    font-size: 16px;
    color: #17345f;
    margin-bottom: 4px;
}

.progress-item__desc {
    color: #6f87a5;
    font-size: 13px;
    line-height: 1.6;
}

.dialog-block {
    margin-bottom: 14px;
}

.dialog-block--detail {
    margin-bottom: 0;
}

.dialog-block__title {
    font-size: 15px;
    font-weight: 700;
    color: #17345f;
    margin-bottom: 10px;
}

.dialog-pagination {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 10px;
}

.dialog-pagination__total {
    color: #6f87a5;
    font-size: 13px;
}

.detail-thumb {
    width: 76px;
    height: 52px;
    border-radius: 4px;
    margin: 0 auto;
    background-size: cover;
    background-position: center;
}

.detail-thumb--forest {
    background: linear-gradient(135deg, #7ab977, #2f6f5f);
}

.detail-thumb--jade {
    background: linear-gradient(135deg, #95b9d8, #4b7f8f);
}

.detail-thumb--rose {
    background: linear-gradient(135deg, #d3a36d, #c46f4e);
}

.detail-thumb--gold {
    background: linear-gradient(135deg, #ead39c, #c6944e);
}

.detail-thumb--ink {
    background: linear-gradient(135deg, #818792, #313947);
}

.dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}

.collection-list-dialog ::v-deep .el-dialog {
    border-radius: 10px;
}

.collection-list-dialog ::v-deep .el-dialog__body {
    padding-top: 14px;
}

@media (max-width: 1440px) {
    .call-form ::v-deep .el-col {
        width: 100%;
    }
}

@media (max-width: 1200px) {
    .call-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
    }

    .call-header__actions {
        width: 100%;
        justify-content: flex-end;
    }
}
</style>