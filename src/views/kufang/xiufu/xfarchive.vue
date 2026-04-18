<template>
    <div class="archive-page">
        <!-- 过滤栏 -->
        <el-card class="archive-filter-card" shadow="never">
            <el-form :inline="true" :model="filters" class="archive-filter-form" @submit.native.prevent>
                <el-form-item label="单号">
                    <el-input v-model.trim="filters.number" clearable placeholder="单号 / 关键字"
                        @keyup.enter.native="handleSearch" />
                </el-form-item>

                <el-form-item label="出/入库">
                    <el-select v-model="filters.direction" clearable placeholder="出/入库">
                        <el-option label="入库" value="入库" />
                        <el-option label="出库" value="出库" />
                    </el-select>
                </el-form-item>

                <el-form-item label="状态">
                    <el-select v-model="filters.status" clearable placeholder="状态">
                        <el-option v-for="item in statusOptions" :key="item" :label="item" :value="item" />
                    </el-select>
                </el-form-item>

                <el-form-item label="接收单位">
                    <el-input v-model.trim="filters.receiveOrg" clearable placeholder="接收单位"
                        @keyup.enter.native="handleSearch" />
                </el-form-item>

                <el-form-item class="archive-filter-form__submit">
                    <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <!-- 数据表格 -->
        <el-card class="archive-table-card" shadow="never">
            <div class="archive-table-card__toolbar">
                <div class="archive-table-card__summary">
                    当前总共 {{ filteredRows.length }} 条记录。
                </div>
            </div>

            <div class="archive-table-wrap">
                <el-table :data="pagedRows" class="archive-table" empty-text="暂无藏品修复档案记录"
                    style="height: calc(100vh - 340px)">
                    <el-table-column label="序号" type="index" width="70" align="center" fixed="left" />
                    <el-table-column prop="number" label="单号" min-width="180" show-overflow-tooltip />

                    <el-table-column label="出/入库" width="90" align="center">
                        <template slot-scope="scope">
                            <el-tag :type="directionTagType(scope.row.direction)" size="small" effect="plain">
                                {{ scope.row.direction || '--' }}
                            </el-tag>
                        </template>
                    </el-table-column>

                    <el-table-column label="类型" width="80" align="center">
                        <template slot-scope="scope">
                            <el-tag :type="typeTagType(scope.row.type)" size="small" effect="plain">
                                {{ scope.row.type || '--' }}
                            </el-tag>
                        </template>
                    </el-table-column>

                    <el-table-column prop="transferOrg" label="移交单位" min-width="150" show-overflow-tooltip />
                    <el-table-column prop="receiveOrg" label="接收单位" min-width="120" show-overflow-tooltip />
                    <el-table-column prop="receivePerson" label="接收人" width="100" align="center" />
                    <el-table-column prop="manager" label="经办人" width="100" align="center" />
                    <el-table-column prop="reason" label="原因" min-width="220" show-overflow-tooltip />
                    <el-table-column prop="inDate" label="时间" width="110" align="center" />

                    <el-table-column label="状态" width="110" align="center">
                        <template slot-scope="scope">
                            <el-tag :type="statusTagType(scope.row.status)" size="small" effect="plain">
                                {{ scope.row.status || '--' }}
                            </el-tag>
                        </template>
                    </el-table-column>

                    <el-table-column label="操作" width="90" align="center" fixed="right">
                        <template slot-scope="scope">
                            <el-button size="mini" type="primary" @click="openViewDialog(scope.row)">查看</el-button>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <div class="archive-pagination">
                <el-pagination :current-page="pagination.page" :page-size="pagination.pageSize"
                    :page-sizes="pageSizes" :total="filteredRows.length" background
                    layout="total, sizes, prev, pager, next, jumper" @current-change="handlePageChange"
                    @size-change="handleSizeChange" />
            </div>
        </el-card>

        <!-- 查看弹窗（与 apply.vue 的查看弹框结构保持一致，全部只读） -->
        <el-dialog title="查看修复申请" :visible.sync="dialogVisible" width="1100px" top="5vh"
            :close-on-click-modal="false" class="apply-dialog" @closed="resetDialogState">
            <div class="dialog-content" v-if="dialogRecord">
                <el-steps :active="1" class="dialog-steps" align-center finish-status="success">
                    <el-step title="组建修复档案" />
                    <el-step title="审批流程" />
                    <el-step title="通知库房管理员" />
                </el-steps>

                <el-form :model="dialogRecord" label-width="100px" size="small" class="detail-form">
                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="项目名称">
                                <el-input :value="dialogRecord.projectName" disabled placeholder="--" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="单据单号">
                                <el-input :value="dialogRecord.number" disabled placeholder="--" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="项目申请人">
                                <el-input :value="dialogRecord.applicant" disabled placeholder="--" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="出入库">
                                <el-select :value="dialogRecord.direction" style="width: 100%" disabled>
                                    <el-option label="入库" value="入库" />
                                    <el-option label="出库" value="出库" />
                                </el-select>
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="藏品名称">
                                <el-input :value="dialogRecord.name" disabled placeholder="--" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="藏品编号">
                                <el-input :value="dialogRecord.code" disabled placeholder="--" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="类别一级">
                                <el-input :value="dialogRecord.category1" disabled placeholder="--" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="类别二级">
                                <el-input :value="dialogRecord.category2" disabled placeholder="--" />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="类别三级">
                                <el-input :value="dialogRecord.category3" disabled placeholder="--" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="质地">
                                <el-input :value="dialogRecord.material" disabled placeholder="--" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="尺寸">
                                <el-input :value="dialogRecord.size" disabled placeholder="--" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="形态形制">
                                <el-input :value="dialogRecord.form" disabled placeholder="--" />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="24">
                        <el-col :span="24">
                            <el-form-item label="修复原因">
                                <el-input :value="dialogRecord.reason" disabled placeholder="--" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="24">
                            <el-form-item label="修复方案">
                                <el-input :value="dialogRecord.plan" disabled placeholder="--" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="24">
                            <el-form-item label="备注">
                                <el-input :value="dialogRecord.remark" disabled placeholder="--" />
                            </el-form-item>
                        </el-col>
                    </el-row>
                </el-form>

                <!-- 藏品图片 -->
                <div class="sub-table-section">
                    <div class="sub-table-toolbar">
                        <el-button size="mini" plain icon="el-icon-plus" disabled class="sub-table-toolbar__primary">
                            上传藏品现状全图/局部图
                        </el-button>
                        <el-button size="mini" plain disabled class="sub-table-toolbar__danger">删除</el-button>
                    </div>
                    <el-table :data="dialogImages" border size="small" empty-text="暂无数据">
                        <el-table-column type="selection" width="45" align="center" />
                        <el-table-column type="index" label="序" width="50" align="center" />
                        <el-table-column prop="position" label="图片位置" min-width="120" />
                        <el-table-column prop="code" label="图片编号" min-width="150" />
                        <el-table-column label="图片" min-width="100" align="center" />
                        <el-table-column label="操作" width="100" align="center" />
                    </el-table>
                </div>

                <!-- 附件 -->
                <div class="sub-table-section">
                    <div class="sub-table-toolbar">
                        <el-button size="mini" type="primary" plain icon="el-icon-upload2" disabled>上传附件</el-button>
                    </div>
                    <el-table :data="dialogAttachments" border size="small" empty-text="暂无数据">
                        <el-table-column type="index" label="序" width="50" align="center" />
                        <el-table-column prop="name" label="文件名称" min-width="250" />
                        <el-table-column prop="ext" label="后缀名" width="90" align="center" />
                        <el-table-column prop="size" label="大小" width="100" align="center" />
                        <el-table-column label="操作" width="100" align="center" />
                    </el-table>
                </div>
            </div>

            <div slot="footer" class="dialog-footer">
                <el-button size="small" @click="dialogVisible = false">关闭</el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script>
function createBaseRows() {
    return [
        {
            id: 1,
            number: "ZJMSGLK20260402002",
            direction: "入库",
            type: "调用",
            transferOrg: "杭州国际版本馆",
            receiveOrg: "浙江美术馆",
            receivePerson: "张黛儿",
            manager: "张黛儿",
            reason: "杭州国际版本馆大展100世界作品返展二",
            inDate: "2026-04-03",
            status: "已完成",
            // apply.vue 弹框对应字段
            projectName: "杭州国际版本馆藏品修复项目",
            applicant: "张黛儿",
            name: "金城中国画《认祖图》",
            code: "2663",
            category1: "绘画",
            category2: "中国画含水墨画",
            category3: "人物",
            material: "纸本",
            size: "画心：长 32 厘米；宽 200 厘米",
            form: "托片",
            plan: "纸本揭裱修复",
            remark: "",
            imagesData: [{ position: "全图", code: "2663-A" }],
            attachmentsData: [{ name: "修复申请说明.docx", ext: "docx", size: "128KB" }]
        },
        {
            id: 2,
            number: "ZJMSGLK20260304001",
            direction: "入库",
            type: "调用",
            transferOrg: "浙江省文史研究馆",
            receiveOrg: "浙江美术馆",
            receivePerson: "吴佳宁",
            manager: "吴佳宁",
            reason: "黄山行不识专题展撤展后作品已出入库",
            inDate: "2026-03-04",
            status: "审批中",
            projectName: "卷轴稳定性修复",
            applicant: "吴佳宁",
            name: "流动美术馆馆藏书法作品",
            code: "4",
            category1: "书法",
            category2: "纸本",
            category3: "轴",
            material: "纸本",
            size: "纵 148 厘米；横 52 厘米",
            form: "立轴",
            plan: "整体加固",
            remark: "",
            imagesData: [{ position: "全图", code: "4-A" }],
            attachmentsData: [{ name: "入库交接说明.docx", ext: "docx", size: "96KB" }]
        },
        {
            id: 3,
            number: "ZJMSGLK20260215001",
            direction: "入库",
            type: "修复",
            transferOrg: "馆内修复工作室",
            receiveOrg: "浙江美术馆",
            receivePerson: "郑可人",
            manager: "郑可人",
            reason: "修复项目前段阶段完成，作品回库保管",
            inDate: "2026-02-15",
            status: "审批中",
            projectName: "绢本设色加固修复",
            applicant: "郑可人",
            name: "人物图册页",
            code: "7",
            category1: "绘画",
            category2: "中国画含水墨画",
            category3: "人物",
            material: "绢本",
            size: "画心：长 88 厘米；宽 42 厘米",
            form: "册页",
            plan: "绢本加固修复",
            remark: "",
            imagesData: [{ position: "全图", code: "7-A" }, { position: "局部", code: "7-B" }],
            attachmentsData: [{ name: "修复申请说明.docx", ext: "docx", size: "112KB" }]
        }
    ];
}

export default {
    name: "StorageRestorationArchive",
    data() {
        return {
            statusOptions: ["新增", "审批中", "已完成", "已归档"],
            pageSizes: [9, 20, 50, 100],
            filters: {
                number: "",
                direction: "",
                status: "",
                receiveOrg: ""
            },
            pagination: {
                page: 1,
                pageSize: 9
            },
            rows: createBaseRows(),
            dialogVisible: false,
            dialogRecord: null,
            dialogImages: [],
            dialogAttachments: []
        };
    },
    computed: {
        filteredRows() {
            return this.rows.filter((row) => {
                const keyword = this.filters.number;
                const matchDirection = !this.filters.direction || row.direction === this.filters.direction;
                const matchStatus = !this.filters.status || row.status === this.filters.status;
                const matchReceiveOrg = !this.filters.receiveOrg || String(row.receiveOrg || "").includes(this.filters.receiveOrg);
                const matchKeyword = !keyword || [row.number, row.transferOrg, row.receiveOrg, row.reason].some(
                    (item) => String(item || "").includes(keyword)
                );
                return matchDirection && matchStatus && matchReceiveOrg && matchKeyword;
            });
        },
        pagedRows() {
            const start = (this.pagination.page - 1) * this.pagination.pageSize;
            return this.filteredRows.slice(start, start + this.pagination.pageSize);
        }
    },
    methods: {
        handleSearch() {
            this.pagination.page = 1;
        },
        handleSizeChange(val) {
            this.pagination.pageSize = val;
            this.pagination.page = 1;
        },
        handlePageChange(val) {
            this.pagination.page = val;
        },
        directionTagType(direction) {
            return { 入库: "success", 出库: "warning" }[direction] || "info";
        },
        typeTagType(type) {
            return { 调用: "primary", 修复: "warning" }[type] || "info";
        },
        statusTagType(status) {
            return {
                新增: "info",
                审批中: "warning",
                已完成: "success",
                已归档: "success"
            }[status] || "info";
        },
        openViewDialog(record) {
            this.dialogRecord = { ...record };
            this.dialogImages = Array.isArray(record.imagesData) ? record.imagesData.map(i => ({ ...i })) : [];
            this.dialogAttachments = Array.isArray(record.attachmentsData) ? record.attachmentsData.map(i => ({ ...i })) : [];
            this.dialogVisible = true;
        },
        resetDialogState() {
            this.dialogRecord = null;
            this.dialogImages = [];
            this.dialogAttachments = [];
        }
    }
};
</script>

<style scoped>
.archive-page {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
}

/* 过滤卡片 */
.archive-filter-card {
    border-radius: 8px;
}

.archive-filter-card ::v-deep .el-card__body {
    padding: 16px 20px;
}

.archive-filter-form {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
}

.archive-filter-form ::v-deep .el-form-item {
    margin-bottom: 0;
    margin-right: 16px;
}

.archive-filter-form ::v-deep .el-form-item__label {
    font-weight: 600;
    color: #16375b;
    padding-right: 10px;
}

.archive-filter-form ::v-deep .el-input,
.archive-filter-form ::v-deep .el-select {
    width: 160px;
}

.archive-filter-form__submit {
    margin-left: auto;
}

/* 表格卡片 */
.archive-table-card {
    border-radius: 8px;
    flex: 1;
}

.archive-table-card ::v-deep .el-card__body {
    padding: 16px 20px;
    display: flex;
    flex-direction: column;
}

.archive-table-card__toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
}

.archive-table-card__summary {
    font-size: 13px;
    color: #666;
}

.archive-table-wrap {
    flex: 1;
    min-height: 0;
}

.archive-table {
    width: 100%;
}

/* 分页 */
.archive-pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 14px;
}

/* ===== 弹窗样式（与 apply.vue 保持一致） ===== */
.apply-dialog ::v-deep .el-dialog {
    border-radius: 12px;
}

.apply-dialog ::v-deep .el-dialog__body {
    padding: 12px 24px;
    max-height: 75vh;
    overflow-y: auto;
}

.dialog-steps {
    margin: 10px 0 20px;
}

.detail-form ::v-deep .el-form-item {
    margin-bottom: 12px;
}

.detail-form ::v-deep .el-input__inner,
.detail-form ::v-deep .el-textarea__inner {
    border-color: #d7e3f3;
    color: #23395d;
}

.detail-form ::v-deep .el-input.is-disabled .el-input__inner,
.detail-form ::v-deep .el-textarea.is-disabled .el-textarea__inner {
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

.sub-table-toolbar__primary {
    color: #409eff;
    border-color: #c6e2ff;
    background: #ecf5ff;
}

.sub-table-toolbar__danger {
    color: #f56c6c;
    border-color: #fbc4c4;
    background: #fef0f0;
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
</style>