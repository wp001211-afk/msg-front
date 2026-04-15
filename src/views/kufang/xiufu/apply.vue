<template>
    <div class="storage-page">

        <el-card shadow="never" class="list-card">
            <div class="toolbar">
                <div class="toolbar-left">
                    <el-button size="small" @click="handleOutboundApply">出库申请</el-button>
                    <el-button size="small" @click="handleInboundApply">入库申请</el-button>
                    <el-button size="small">下一步</el-button>
                    <el-button size="small">删除</el-button>
                </div>
                <div class="toolbar-right">
                    <el-form :inline="true" :model="filters" size="small" class="inline-filter-form">
                        <el-form-item label="出入库">
                            <el-select v-model="filters.direction" placeholder="请选择出入库" style="width: 120px" clearable>
                                <el-option label="出库" value="出库" />
                                <el-option label="入库" value="入库" />
                            </el-select>
                        </el-form-item>
                        <el-form-item label="审批状态">
                            <el-select v-model="filters.status" placeholder="请选择" style="width: 120px" clearable>
                                <el-option label="新增" value="新增" />
                                <el-option label="审批中" value="审批中" />
                                <el-option label="已完成" value="已完成" />
                            </el-select>
                        </el-form-item>
                        <el-form-item label="单号">
                            <el-input v-model="filters.number" placeholder="输入关键字" style="width: 150px" />
                        </el-form-item>
                        <el-form-item>
                            <el-button type="primary" @click="onSearch">查询</el-button>
                        </el-form-item>
                    </el-form>
                </div>
            </div>

            <el-table :data="pagedRows" border size="small" class="storage-table"
                @selection-change="handleSelectionChange">
                <el-table-column type="selection" width="45" align="center" />
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="number" label="单号" min-width="170" />
                <el-table-column prop="projectName" label="项目名称" min-width="120" />
                <el-table-column prop="applicant" label="项目申请人" width="100" />
                <el-table-column prop="direction" label="出入库" width="70" align="center" />
                <el-table-column prop="name" label="藏品名称" min-width="160" />
                <el-table-column prop="code" label="藏品编号" width="90" />
                <el-table-column prop="category1" label="类别一级" width="90" />
                <el-table-column prop="category2" label="类别二级" width="110" />
                <el-table-column prop="category3" label="类别三级" width="90" />
                <el-table-column prop="material" label="质地" width="90" />
                <el-table-column prop="size" label="尺寸" min-width="180" show-overflow-tooltip />
                <el-table-column prop="form" label="形态形制" width="90" />
                <el-table-column prop="status" label="状态" width="80" align="center" />
            </el-table>

            <div class="pagination-bar">
                <el-pagination background layout="sizes, total, prev, pager, next, jumper"
                    :current-page="pagination.page" :page-size="pagination.pageSize" :page-sizes="[20, 50, 100]"
                    :total="filteredRows.length" @size-change="handleSizeChange" @current-change="handlePageChange" />
            </div>
        </el-card>

        <!-- 出出库申请弹框 -->
        <el-dialog title="出库申请" :visible.sync="dialogVisible" width="1100px" top="5vh" :close-on-click-modal="false"
            class="apply-dialog">
            <div class="dialog-content">
                <el-steps :active="0" class="dialog-steps" align-center finish-status="success">
                    <el-step title="组建修复档案" />
                    <el-step title="审批流程" />
                    <el-step title="通知库房管理员" />
                </el-steps>

                <el-form :model="dialogForm" label-width="100px" size="small" class="detail-form">
                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="项目名称">
                                <el-input v-model="dialogForm.projectName" placeholder="请输入项目名称" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="单据单号">
                                <el-input v-model="dialogForm.number" placeholder="电脑自动生成" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="项目申请人">
                                <el-input v-model="dialogForm.applicant" placeholder="测试人员1" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="出入库">
                                <el-select v-model="dialogForm.direction" style="width: 100%" disabled>
                                    <el-option label="出库" value="出库" />
                                </el-select>
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="藏品名称">
                                <el-input :value="dialogForm.name" placeholder="根据藏品编号自动带出" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="藏品编号">
                                <el-input :value="dialogForm.code" placeholder="请选择藏品编号" readonly
                                    @click.native="openCollectionDialog" suffix-icon="el-icon-search"
                                    class="clickable-input" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="类别一级">
                                <el-input :value="dialogForm.category1" placeholder="根据藏品编号自动带出" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="类别二级">
                                <el-input :value="dialogForm.category2" placeholder="根据藏品编号自动带出" disabled />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="类别三级">
                                <el-input :value="dialogForm.category3" placeholder="根据藏品编号自动带出" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="质地">
                                <el-input :value="dialogForm.material" placeholder="根据藏品编号自动带出" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="尺寸">
                                <el-input :value="dialogForm.size" placeholder="根据藏品编号自动带出" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="形态形制">
                                <el-input :value="dialogForm.form" placeholder="根据藏品编号自动带出" disabled />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="24">
                        <el-col :span="24">
                            <el-form-item label="修复原因">
                                <el-input v-model="dialogForm.reason" placeholder="请输入修复原因" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="24">
                            <el-form-item label="修复方案">
                                <el-input v-model="dialogForm.plan" placeholder="请输入修复方案" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="24">
                            <el-form-item label="备注">
                                <el-input v-model="dialogForm.remark" placeholder="请输入备注" />
                            </el-form-item>
                        </el-col>
                    </el-row>
                </el-form>

                <div class="sub-table-section">
                    <div class="sub-table-toolbar">
                        <el-button size="mini" plain icon="el-icon-plus"
                            style="color: #409eff; border-color: #c6e2ff; background: #ecf5ff;">上传藏品现状全图/局部图</el-button>
                        <el-button size="mini" plain
                            style="color: #f56c6c; border-color: #fbc4c4; background: #fef0f0;">删除</el-button>
                    </div>
                    <el-table :data="imagesData" border size="small" empty-text="暂无数据">
                        <el-table-column type="selection" width="45" align="center" />
                        <el-table-column type="index" label="序" width="50" align="center" />
                        <el-table-column prop="position" label="图片位置" min-width="120" />
                        <el-table-column prop="code" label="图片编号" min-width="150" />
                        <el-table-column label="图片" min-width="100" align="center" />
                        <el-table-column label="操作" width="100" align="center" />
                    </el-table>
                </div>

                <div class="sub-table-section">
                    <div class="sub-table-toolbar">
                        <el-button size="mini" type="primary" plain icon="el-icon-upload2">上传附件</el-button>
                    </div>
                    <el-table :data="attachmentsData" border size="small" empty-text="暂无数据">
                        <el-table-column type="index" label="序" width="50" align="center" />
                        <el-table-column prop="name" label="文件名称" min-width="250" />
                        <el-table-column prop="ext" label="后缀名" width="90" align="center" />
                        <el-table-column prop="size" label="大小" width="100" align="center" />
                        <el-table-column label="操作" width="100" align="center" />
                    </el-table>
                </div>
            </div>

            <div slot="footer" class="dialog-footer">
                <el-button size="small" @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" size="small" @click="handleNextStep">下一步</el-button>
            </div>
        </el-dialog>

        <!-- 藏品选择弹框 -->
        <el-dialog title="藏品" :visible.sync="collectionDialogVisible" width="1200px" top="4vh" append-to-body
            :close-on-click-modal="false" class="collection-dialog">
            <div class="collection-dialog-content">
                <div class="search-bar">
                    <el-input v-model="collectionSearchQuery" placeholder="藏品登记号" size="small" style="width: 200px">
                        <el-button slot="append" icon="el-icon-search"></el-button>
                    </el-input>
                </div>
                <el-table :data="mockCollections" border size="small" height="500px" highlight-current-row
                    @current-change="handleCollectionCurrentChange" class="collection-table">
                    <el-table-column type="index" label="序" width="50" align="center" />
                    <el-table-column prop="name" label="藏品名称" min-width="150" />
                    <el-table-column prop="category1" label="类别一级" width="90" />
                    <el-table-column prop="category2" label="类别二级" width="130" show-overflow-tooltip />
                    <el-table-column prop="category3" label="类别三级" width="90" />
                    <el-table-column prop="material" label="质地" width="70" />
                    <el-table-column prop="size" label="尺寸" min-width="180" show-overflow-tooltip />
                    <el-table-column prop="quantity" label="实际数量" width="80" align="center" />
                    <el-table-column prop="code" label="藏品登记号" width="100" />
                    <el-table-column prop="author" label="作者" width="90" />
                    <el-table-column prop="form" label="形态形制" width="80" />
                    <el-table-column label="图片" width="80" align="center">
                        <template slot="header">
                            图片 <el-checkbox checked disabled />
                        </template>
                        <template slot-scope="{ row }">
                            <div v-if="row.thumbTone" :class="['thumb-box', 'thumb-box--' + row.thumbTone]"></div>
                        </template>
                    </el-table-column>
                </el-table>
                <div class="pagination-bar">
                    <el-pagination layout="sizes, total, prev, pager, next, jumper" :current-page="1" :page-size="20"
                        :page-sizes="[20, 50, 100]" :total="32045" background />
                </div>
            </div>
            <div slot="footer" class="dialog-footer">
                <el-button size="small" @click="collectionDialogVisible = false">取消</el-button>
                <el-button type="primary" size="small" @click="confirmCollectionSelection">确定</el-button>
            </div>
        </el-dialog>

    </div>
</template>

<script>
const mockCollectionData = [
    { name: "金松中国画尺八杭州认祖图", category1: "绘画", category2: "中国画含水墨画", category3: "人物", material: "纸本", size: "画心:长,32厘米;宽,200厘米", quantity: 1, code: "1", author: "金松", form: "托片", thumbTone: "gold" },
    { name: "叶必武中国画爽秋", category1: "绘画", category2: "中国画含水墨画", category3: "人物", material: "纸本", size: "画心:长,175厘米;宽,141厘米 外边:长,205厘米;宽,156厘米", quantity: 1, code: "3", author: "叶必武", form: "镜片", thumbTone: "forest" },
    { name: "邓先仙中国画春", category1: "绘画", category2: "中国画含水墨画", category3: "人物", material: "纸本", size: "画心:长,37厘米;宽,32厘米", quantity: 1, code: "4(4_1)", author: "邓先仙", form: "托片", thumbTone: "jade" },
    { name: "周青中国画林间", category1: "绘画", category2: "中国画含水墨画", category3: "花鸟", material: "纸本", size: "画心:长,199厘米;宽,66厘米 外边:长,220厘米;宽,80厘米", quantity: 1, code: "6", author: "周青", form: "镜片", thumbTone: "ink" },
    { name: "李明中国画服装班的学生", category1: "绘画", category2: "中国画含水墨画", category3: "人物", material: "纸本", size: "画心:长,190厘米;宽,108厘米 外边:长,210厘米;宽,126厘米", quantity: 1, code: "7", author: "李明", form: "镜片", thumbTone: "rose" }
];

export default {
    name: "StorageRestorationApply",
    data() {
        return {
            filters: {
                direction: "",
                status: "",
                number: ""
            },
            pagination: {
                page: 1,
                pageSize: 20
            },
            rows: [
                {
                    id: 1,
                    number: "ZJMSGXF20250109001",
                    projectName: "",
                    applicant: "测试人员1",
                    direction: "出库",
                    name: "池沙鸿中国画浙南古山道",
                    code: "2",
                    category1: "绘画",
                    category2: "中国画含水...",
                    category3: "人物",
                    material: "纸本",
                    size: "画心：长，191厘...",
                    form: "镜片",
                    status: "新增"
                }
            ],
            selectedRows: [],

            dialogVisible: false,
            dialogForm: {
                projectName: "",
                number: "",
                applicant: "测试人员1",
                direction: "出库",
                name: "",
                code: "",
                category1: "",
                category2: "",
                category3: "",
                material: "",
                size: "",
                form: "",
                reason: "",
                plan: "",
                remark: ""
            },
            imagesData: [],
            attachmentsData: [],

            // Collection Dialog
            collectionDialogVisible: false,
            collectionSearchQuery: "",
            mockCollections: mockCollectionData,
            tempSelectedCollection: null
        };
    },
    computed: {
        filteredRows() {
            return this.rows.filter(row => {
                const matchDirection = !this.filters.direction || row.direction === this.filters.direction;
                const matchStatus = !this.filters.status || row.status === this.filters.status;
                const matchNumber = !this.filters.number || (row.number && row.number.includes(this.filters.number));
                return matchDirection && matchStatus && matchNumber;
            });
        },
        pagedRows() {
            const start = (this.pagination.page - 1) * this.pagination.pageSize;
            return this.filteredRows.slice(start, start + this.pagination.pageSize);
        }
    },
    methods: {
        handleSelectionChange(val) {
            this.selectedRows = val;
        },
        onSearch() {
            this.pagination.page = 1;
        },
        handleSizeChange(val) {
            this.pagination.pageSize = val;
            this.pagination.page = 1;
        },
        handlePageChange(val) {
            this.pagination.page = val;
        },
        handleOutboundApply() {
            this.dialogVisible = true;
        },
        handleInboundApply() {
            // Rule: 请选择一条已完成且未入库申请过的【出库】单才能生成单子
            if (this.selectedRows.length !== 1) {
                this.$message.warning("请选择一条已完成且未入库申请过的【出库】单才能生成单子");
                return;
            }
            const selected = this.selectedRows[0];
            if (selected.status !== "已完成" || selected.direction !== "出库") {
                this.$message.warning("请选择一条已完成且未入库申请过的【出库】单才能生成单子");
                return;
            }
            this.$message.success("入库申请流程尚未实现");
        },
        handleNextStep() {
            this.$message.success("流转到审批环节");
            this.dialogVisible = false;
        },
        openCollectionDialog() {
            this.tempSelectedCollection = null;
            this.collectionDialogVisible = true;
        },
        handleCollectionCurrentChange(val) {
            this.tempSelectedCollection = val;
        },
        confirmCollectionSelection() {
            if (!this.tempSelectedCollection) {
                this.$message.warning("请选择一条藏品");
                return;
            }
            const item = this.tempSelectedCollection;
            this.dialogForm.name = item.name;
            this.dialogForm.code = item.code;
            this.dialogForm.category1 = item.category1;
            this.dialogForm.category2 = item.category2;
            this.dialogForm.category3 = item.category3;
            this.dialogForm.material = item.material;
            this.dialogForm.size = item.size;
            this.dialogForm.form = item.form;
            this.collectionDialogVisible = false;
        }
    }
};
</script>

<style scoped>
.storage-page {
    padding: 16px;
    background: #eef4fb;
    min-height: 100%;
}

.list-card {
    border: 1px solid #dbe7f6;
    border-radius: 8px;
    min-height: calc(100vh - 80px);
}

.toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
}

.toolbar-left {
    display: flex;
    gap: 8px;
}

.inline-filter-form {
    display: flex;
    gap: 12px;
}

.inline-filter-form ::v-deep .el-form-item {
    margin-bottom: 0;
    margin-right: 0;
}

.storage-table ::v-deep th {
    background: #fdfdfe;
    color: #5c6b7a;
    font-weight: 600;
    padding: 8px 0;
    border-bottom: 1px solid #eef2f9;
}

.storage-table ::v-deep td {
    padding: 8px 0;
}

.pagination-bar {
    display: flex;
    justify-content: flex-end;
    padding-top: 14px;
}

/* Dialog Styles */
.apply-dialog ::v-deep .el-dialog__body {
    padding: 12px 24px;
    max-height: 75vh;
    overflow-y: auto;
}

.dialog-steps {
    margin-bottom: 20px;
    margin-top: 10px;
}

.detail-form ::v-deep .el-form-item {
    margin-bottom: 12px;
}

.detail-form ::v-deep .el-input__inner {
    border-color: #d7e3f3;
    color: #23395d;
}

.detail-form ::v-deep .el-input.is-disabled .el-input__inner {
    background-color: #fafcff;
    border-color: #e4eaf4;
    color: #a7b6c8;
}

.sub-table-section {
    margin-top: 16px;
    border-top: 1px solid #f0f4fb;
    padding-top: 16px;
}

.sub-table-toolbar {
    margin-bottom: 10px;
    display: flex;
    gap: 8px;
}

.sub-table-section ::v-deep th {
    background: #fdfdfe;
    color: #466488;
    font-weight: 600;
}

.dialog-footer {
    text-align: right;
    padding-top: 10px;
}

.clickable-input ::v-deep .el-input__inner {
    cursor: pointer !important;
}

/* Collection Dialog Styles */
.collection-dialog-content {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.search-bar {
    display: flex;
    justify-content: flex-start;
    margin-bottom: 4px;
}

.search-bar ::v-deep .el-input-group__append {
    background: white;
    padding: 0 12px;
}

.collection-table ::v-deep th {
    background: #fdfdfe;
    color: #466488;
    font-weight: 600;
}

.collection-table ::v-deep .el-table__row {
    cursor: pointer;
}

.collection-table ::v-deep .current-row td {
    background: #e6f0ff !important;
}

.thumb-box {
    width: 60px;
    height: 40px;
    border-radius: 2px;
    margin: 0 auto;
}

.thumb-box--gold {
    background: #fee7b1;
}

.thumb-box--forest {
    background: #b8ccbb;
}

.thumb-box--jade {
    background: #e0ead7;
}

.thumb-box--ink {
    background: #d7d8c6;
}

.thumb-box--rose {
    background: #dac0af;
}
</style>