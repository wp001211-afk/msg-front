<template>
    <div class="approval-page">

        <!-- 筛选和操作栏 -->
        <el-card shadow="never" class="filter-card">
            <div class="filter-actions-bar">
                <div class="action-buttons">
                    <el-button size="small" @click="handleApprove" :disabled="!selectedRow">审批</el-button>
                    <el-button size="small" @click="exportList">导出</el-button>
                </div>
                <div class="filter-form">
                    <el-form :model="filters" inline size="small">
                        <el-form-item label="单号">
                            <el-input v-model="filters.requestNo" placeholder="请输入关键字" style="width:160px" clearable />
                        </el-form-item>
                        <el-form-item label="审批状态">
                            <el-select v-model="filters.approvalStatus" placeholder="未审核" style="width:120px" clearable>
                                <el-option label="未审核" value="未审核" />
                                <el-option label="已审核" value="已审核" />
                            </el-select>
                        </el-form-item>
                        <el-form-item label="馆内/外调用">
                            <el-select v-model="filters.callType" placeholder="请选择" style="width:120px" clearable>
                                <el-option label="馆内" value="馆内" />
                                <el-option label="馆外" value="馆外" />
                            </el-select>
                        </el-form-item>
                        <el-form-item label="调用人">
                            <el-input v-model="filters.applicant" placeholder="请输入关键字" style="width:140px" clearable />
                        </el-form-item>
                        <el-form-item>
                            <el-button type="primary" size="small" @click="handleSearch">查询</el-button>
                        </el-form-item>
                    </el-form>
                </div>
            </div>
        </el-card>

        <!-- 数据表格 -->
        <el-card shadow="never" class="table-card">
            <el-table :data="pagedRecords"  highlight-current-row row-key="requestNo" class="approval-table"
                header-row-class-name="table-header-row" @selection-change="handleSelectionChange"
                @row-dblclick="openDetail" empty-text="暂无数据">
                <el-table-column type="selection" width="45" align="center" />
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="requestNo" label="单号" min-width="160" />
                <el-table-column prop="callType" label="馆内/外" width="70" align="center" />
                <el-table-column prop="unitName" label="调用单位" min-width="130" />
                <el-table-column prop="department" label="调用部门" width="90" align="center" />
                <el-table-column prop="applicant" label="调用人" width="80" align="center" />
                <el-table-column prop="handler" label="经办人" width="80" align="center" />
                <el-table-column prop="reason" label="调用原因" min-width="200" show-overflow-tooltip />
                <el-table-column prop="callTime" label="调用时间" width="100" align="center" />
                <el-table-column prop="expectedInTime" label="预计入库时间" width="110" align="center" />
                <el-table-column prop="storeManager" label="库房管理员" width="96" align="center" />
                <el-table-column prop="expectedOutTime" label="拟定出库时间" width="110" align="center" />
                <el-table-column prop="status" label="状态" width="80" align="center">
                    <template slot-scope="{ row }">
                        {{ row.status || '未审核' }}
                    </template>
                </el-table-column>
            </el-table>

            <!-- 分页 -->
            <div class="pagination-bar">
                <el-pagination :current-page="currentPage" :page-size="pageSize" :page-sizes="[20, 50, 100]"
                    :total="filteredRecords.length" layout="sizes, total, prev, pager, next, jumper"
                    @size-change="handleSizeChange" @current-change="handlePageChange" />
            </div>
        </el-card>

        <!-- 审批/查看详情弹框 -->
        <el-dialog title="查看" :visible.sync="dialogVisible" width="1200px" top="4vh" :close-on-click-modal="false"
            append-to-body class="detail-dialog">
            <div v-if="currentRecord" class="detail-content">
                <!-- 基本信息 -->
                <el-form :model="currentRecord" label-width="90px" class="detail-form" size="small">
                    <el-row :gutter="16">
                        <el-col :span="6">
                            <el-form-item label="调用单号">
                                <el-input :value="currentRecord.requestNo" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="调用单位">
                                <el-input :value="currentRecord.unitName" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="调用部门">
                                <el-input :value="currentRecord.department" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="申请人">
                                <el-input :value="currentRecord.applicant" disabled />
                            </el-form-item>
                        </el-col>
                    </el-row>
                    <el-row :gutter="16">
                        <el-col :span="24">
                            <el-form-item label="调用事由">
                                <el-input :value="currentRecord.reason" disabled type="textarea" :rows="2" />
                            </el-form-item>
                        </el-col>
                    </el-row>
                </el-form>

                <!-- 审批流程节点 -->
                <div class="approval-section">
                    <div v-for="(node, idx) in approvalNodes" :key="idx" class="approval-row">
                        <el-form label-width="90px" class="detail-form" size="small" inline>
                            <el-form-item :label="'流程节点'">
                                <el-input :value="node.nodeName" disabled style="width:100px" />
                            </el-form-item>
                            <el-form-item label="审批人">
                                <el-input :value="node.approver" disabled style="width:80px" />
                            </el-form-item>
                            <el-form-item label="审批状态">
                                <el-select :value="node.status" disabled style="width:110px">
                                    <el-option label="拟同意" value="拟同意" />
                                    <el-option label="同意" value="同意" />
                                    <el-option label="不同意" value="不同意" />
                                </el-select>
                            </el-form-item>
                            <el-form-item label="审批意见">
                                <el-input :value="node.opinion" disabled style="width:180px" />
                            </el-form-item>
                            <el-form-item label="审批时间">
                                <el-date-picker :value="node.time" type="date" disabled style="width:130px"
                                    placeholder="" />
                            </el-form-item>
                        </el-form>
                    </div>
                </div>

                <!-- 图像数据管理员 & 拟定调用时间 -->
                <el-form label-width="120px" class="detail-form" size="small" style="margin-top:6px">
                    <el-row :gutter="16">
                        <el-col :span="8">
                            <el-form-item label="图像数据管理员">
                                <el-input :value="currentRecord.manager" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="8">
                            <el-form-item label="拟定调用时间">
                                <el-input :value="currentRecord.expectedAt" disabled />
                            </el-form-item>
                        </el-col>
                    </el-row>
                </el-form>

                <!-- 藏品明细表 -->
                <div class="detail-block-title">藏品明细</div>
                <el-table :data="currentRecord.items || []" border size="small" class="detail-table">
                    <el-table-column type="index" label="序" width="50" align="center" />
                    <el-table-column prop="name" label="藏品名称" min-width="200" />
                    <el-table-column prop="creationYear" label="创作年代" width="100" />
                    <el-table-column prop="size" label="尺寸" min-width="260" />
                    <el-table-column prop="actualCount" label="实际数量" width="80" align="center" />
                    <el-table-column prop="registerNo" label="藏品登记号" width="110" align="center" />
                    <el-table-column prop="form" label="形态形制" width="90" align="center" />
                    <el-table-column prop="storageStatus" label="库存状态" width="90" align="center" />
                    <el-table-column label="图片" width="100" align="center">
                        <template slot="header">
                            图片 <el-checkbox checked disabled />
                        </template>
                        <template slot-scope="{ row }">
                            <div v-if="row.thumbTone" :class="['thumb-box', 'thumb-box--' + row.thumbTone]"></div>
                        </template>
                    </el-table-column>
                </el-table>

                <!-- 附件表 -->
                <div class="detail-block-title" style="margin-top:12px">附件材料</div>
                <el-table :data="currentRecord.attachments || []" border size="small" class="detail-table">
                    <el-table-column type="index" label="序" width="50" align="center" />
                    <el-table-column prop="typeName" label="类型说明" min-width="160" />
                    <el-table-column prop="fileName" label="文件名称" min-width="280" />
                    <el-table-column prop="ext" label="后缀名" width="90" align="center" />
                    <el-table-column prop="size" label="大小" width="90" align="center" />
                    <el-table-column label="操作" width="120" align="center">
                        <template>
                            <el-button type="text" size="mini" icon="el-icon-download" />
                            <el-button type="text" size="mini" icon="el-icon-view" />
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <span slot="footer">
                <el-button size="small" @click="dialogVisible = false">取消</el-button>
                <el-button size="small" type="primary" @click="dialogVisible = false">确定</el-button>
            </span>
        </el-dialog>

    </div>
</template>

<script>
const mockRecords = [
    {
        requestNo: "ZJMSGTX20251215001",
        callType: "馆内",
        unitName: "浙江美术馆",
        department: "典藏部",
        applicant: "蔡荣",
        handler: "王工",
        reason: "该词诞辰130周年，其家属捐赠橄榄出版纪念画集中需调用",
        callTime: "2025-12-15",
        expectedInTime: "",
        storeManager: "管理员A",
        expectedOutTime: "",
        status: "未审核",
        manager: "杨鉴",
        expectedAt: "2026-01-08",
        items: [
            { name: "沈定庵行书王羲之兰亭序", creationYear: "2011XXXX", size: "画心：长，33厘米；宽，245厘米 外边：长，39厘米；宽，783厘米", actualCount: 1, registerNo: "5351", form: "长卷", storageStatus: "在库", thumbTone: "gold" },
            { name: "沈定庵书书'墨华'并录墨华亭额题跋", creationYear: "2011XXXX", size: "画心：长，35厘米，宽，138厘米 外边：长，53厘米；宽，158厘米", actualCount: 1, registerNo: "5352", form: "镜片", storageStatus: "申请中", thumbTone: "jade" }
        ],
        attachments: [
            { typeName: "高清图像调用·合约", fileName: "福建福江出版社未署相图片申请函", ext: "pdf", size: "427kb" }
        ]
    }
];

const approvalNodesTemplate = [
    { nodeName: "典藏部意见", approver: "刘颖", status: "拟同意", opinion: "拟同意，请领导审定", time: "" },
    { nodeName: "典藏部分管领导审批", approver: "杜群", status: "拟同意", opinion: "拟同意", time: "" },
    { nodeName: "馆长审批", approver: "应全飞", status: "同意", opinion: "同意", time: "" }
];

export default {
    name: "ImageCallApproval",
    data() {
        return {
            filters: {
                requestNo: "",
                approvalStatus: "未审核",
                callType: "",
                applicant: ""
            },
            currentPage: 1,
            pageSize: 20,
            dialogVisible: false,
            currentRecord: null,
            selectedRow: null,
            approvalNodes: approvalNodesTemplate,
            tableData: [] // Set to empty to match "暂无数据" visual state from image 1, but keep mockRecords for logic
        };
    },
    computed: {
        filteredRecords() {
            // By default empty, simulating "暂无数据". You can change this to mockRecords later.
            return this.tableData.filter((item) => {
                return (
                    (!this.filters.requestNo ||
                        item.requestNo.includes(this.filters.requestNo) ||
                        item.reason.includes(this.filters.requestNo)) &&
                    (!this.filters.callType || item.callType === this.filters.callType) &&
                    (!this.filters.approvalStatus || item.status === this.filters.approvalStatus) &&
                    (!this.filters.applicant || item.applicant.includes(this.filters.applicant))
                );
            });
        },
        pagedRecords() {
            const start = (this.currentPage - 1) * this.pageSize;
            return this.filteredRecords.slice(start, start + this.pageSize);
        }
    },
    created() {
        this.tableData = mockRecords; // Populate for demo purposes
    },
    methods: {
        handleSearch() {
            this.currentPage = 1;
        },
        handleSelectionChange(val) {
            if (val.length > 0) {
                this.selectedRow = val[0];
            } else {
                this.selectedRow = null;
            }
        },
        handleApprove() {
            if (!this.selectedRow) {
                this.$message.warning("请选择要审批的数据");
                return;
            }
            this.openDetail(this.selectedRow);
        },
        resetFilters() {
            this.filters = { requestNo: "", approvalStatus: "未审核", callType: "", applicant: "" };
            this.currentPage = 1;
        },
        exportList() {
            this.$message.success("审批列表导出中...");
        },
        handlePageChange(page) {
            this.currentPage = page;
        },
        handleSizeChange(size) {
            this.pageSize = size;
            this.currentPage = 1;
        },
        openDetail(row) {
            this.currentRecord = row;
            this.dialogVisible = true;
        }
    }
};
</script>

<style scoped>
.approval-page {
    padding: 16px;
    background: #eef4fb;
    min-height: 100%;
}

.filter-card {
    margin-bottom: 14px;
    border: 1px solid #dbe7f6;
    border-radius: 8px;
}

.filter-actions-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.action-buttons {
    display: flex;
    gap: 10px;
}

.filter-form ::v-deep .el-form-item {
    margin-bottom: 0;
    margin-right: 12px;
}

.table-card {
    border: 1px solid #dbe7f6;
    border-radius: 8px;
    min-height: 500px;
    /* Simulate the large empty space */
    display: flex;
    flex-direction: column;
}

.approval-table {
    width: 100%;
    flex-grow: 1;
}

.approval-table ::v-deep .el-table__empty-block {
    min-height: 300px;
}

.approval-table ::v-deep .table-header-row th {
    background: #fdfdfe;
    color: #466488;
    font-weight: 600;
    font-size: 13px;
    border-bottom: 1px solid #e1e9f4;
}

.approval-table ::v-deep td,
.approval-table ::v-deep th {
    padding: 9px 0;
}

.approval-table ::v-deep .el-table__row {
    cursor: pointer;
}

.approval-table ::v-deep .el-table__row:hover td {
    background: #f0f7ff !important;
}

.pagination-bar {
    display: flex;
    justify-content: flex-end;
    padding: 12px 16px;
    border-top: 1px solid #e1e9f4;
    background: #f8fbff;
}

/* Detail Dialog */
.detail-dialog ::v-deep .el-dialog__body {
    padding: 12px 20px 8px;
    max-height: 82vh;
    overflow-y: auto;
}

.detail-form {
    margin-bottom: 4px;
}

.detail-form ::v-deep .el-form-item {
    margin-bottom: 10px;
}

.detail-form ::v-deep .el-input__inner,
.detail-form ::v-deep .el-textarea__inner {
    border-color: #d7e3f3;
    background: #fbfdff;
    color: #23395d;
    font-size: 13px;
}

.approval-section {
    border: 1px solid #e4eaf5;
    border-radius: 6px;
    padding: 8px 12px 0;
    background: #f8fbff;
    margin-bottom: 10px;
}

.approval-row {
    border-bottom: 1px dashed #dbe7f6;
    padding-bottom: 2px;
}

.approval-row:last-child {
    border-bottom: none;
}

.detail-block-title {
    font-size: 13px;
    font-weight: 700;
    color: #16396a;
    margin-bottom: 8px;
    padding-left: 8px;
    border-left: 3px solid #3a84ff;
}

.detail-table {
    font-size: 12px;
}

.detail-table ::v-deep th {
    background: #eef5ff;
    color: #466488;
    font-weight: 600;
}

.thumb-box {
    width: 60px;
    height: 44px;
    border-radius: 4px;
    margin: 0 auto;
}

.thumb-box--forest {
    background: #c8e6c9;
}

.thumb-box--jade {
    background: #b2dfdb;
}

.thumb-box--rose {
    background: #f8bbd0;
}

.thumb-box--gold {
    background: #fff9c4;
}

.thumb-box--ink {
    background: #cfd8dc;
}
</style>