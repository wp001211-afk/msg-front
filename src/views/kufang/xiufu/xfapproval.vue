<template>
    <div class="repair-approval-page">
        <el-card class="repair-approval-filter-card" shadow="never">
            <el-form :inline="true" :model="filters" class="repair-approval-filter-form" @submit.native.prevent>
                <el-form-item label="单号">
                    <el-input v-model.trim="filters.number" clearable placeholder="单号 / 关键字"
                        @keyup.enter.native="handleSearch" />
                </el-form-item>

                <el-form-item label="出入库">
                    <el-select v-model="filters.direction" clearable placeholder="出入库">
                        <el-option v-for="item in directionOptions" :key="item" :label="item" :value="item" />
                    </el-select>
                </el-form-item>

                <el-form-item label="状态">
                    <el-select v-model="filters.status" clearable placeholder="状态">
                        <el-option v-for="item in statusOptions" :key="item" :label="item" :value="item" />
                    </el-select>
                </el-form-item>

                <el-form-item label="项目申请人">
                    <el-input v-model.trim="filters.applicant" clearable placeholder="项目申请人"
                        @keyup.enter.native="handleSearch" />
                </el-form-item>

                <el-form-item class="repair-approval-filter-form__submit">
                    <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <el-card class="repair-approval-table-card" shadow="never">
            <div class="repair-approval-table-card__toolbar">
                <div class="repair-approval-table-card__summary">
                    当前总共 {{ filteredRows.length }} 条记录。
                </div>
            </div>

            <div class="repair-approval-table-wrap">
                <el-table :data="pagedRows" class="repair-approval-table" style="height: calc(100vh - 336px)"
                    empty-text="暂无藏品修复审批记录">
                    <el-table-column label="序号" width="72" align="center" fixed="left">
                        <template slot-scope="scope">
                            {{ (pagination.page - 1) * pagination.pageSize + scope.$index + 1 }}
                        </template>
                    </el-table-column>

                    <el-table-column prop="number" label="单号" min-width="170" show-overflow-tooltip />
                    <el-table-column prop="projectName" label="项目名称" min-width="180" show-overflow-tooltip />

                    <el-table-column label="出入库" width="100" align="center">
                        <template slot-scope="scope">
                            <el-tag :type="directionTagType(scope.row.direction)" effect="plain">
                                {{ scope.row.direction || "--" }}
                            </el-tag>
                        </template>
                    </el-table-column>

                    <el-table-column prop="applicant" label="项目申请人" width="120" show-overflow-tooltip />
                    <el-table-column prop="name" label="藏品名称" min-width="220" show-overflow-tooltip />
                    <el-table-column prop="currentNode" label="当前节点" min-width="230" show-overflow-tooltip />
                    <el-table-column prop="manager" label="库房管理员" width="120" show-overflow-tooltip />

                    <el-table-column label="状态" width="110" align="center">
                        <template slot-scope="scope">
                            <el-tag :type="statusTagType(scope.row.status)" effect="plain">
                                {{ scope.row.status || "--" }}
                            </el-tag>
                        </template>
                    </el-table-column>

                    <el-table-column label="操作" width="120" align="center" fixed="right">
                        <template slot-scope="scope">
                            <el-button size="mini" type="primary" @click="openApprovalDialog(scope.row)">审批</el-button>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <div class="repair-approval-pagination">
                <el-pagination :current-page="pagination.page" :page-size="pagination.pageSize" :page-sizes="pageSizes"
                    :total="filteredRows.length" background layout="total, sizes, prev, pager, next, jumper"
                    @current-change="handlePageChange" @size-change="handleSizeChange" />
            </div>
        </el-card>

        <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="1420px" top="3vh"
            :close-on-click-modal="false" class="repair-approval-dialog" @closed="resetDialog">
            <div v-if="dialogRecord" class="repair-approval-dialog__body">
                <el-form label-width="88px" class="repair-approval-form">
                    <div class="repair-approval-grid repair-approval-grid--triple">
                        <el-form-item label="项目名称">
                            <el-input :value="dialogRecord.projectName" disabled />
                        </el-form-item>

                        <el-form-item label="项目编号">
                            <el-input :value="dialogRecord.projectCode" disabled />
                        </el-form-item>

                        <el-form-item label="项目申请人">
                            <el-input :value="dialogRecord.applicant" disabled />
                        </el-form-item>

                        <el-form-item label="出入库">
                            <el-select :value="dialogRecord.direction" disabled style="width: 100%">
                                <el-option v-for="item in directionOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                        </el-form-item>

                        <el-form-item label="藏品名称">
                            <el-input :value="dialogRecord.name" disabled />
                        </el-form-item>

                        <el-form-item label="藏品编号">
                            <el-input :value="dialogRecord.code" disabled />
                        </el-form-item>

                        <el-form-item label="类别一级">
                            <el-input :value="dialogRecord.category1" disabled />
                        </el-form-item>

                        <el-form-item label="类别二级">
                            <el-input :value="dialogRecord.category2" disabled />
                        </el-form-item>

                        <el-form-item label="类别三级">
                            <el-input :value="dialogRecord.category3" disabled />
                        </el-form-item>

                        <el-form-item label="尺寸">
                            <el-input :value="dialogRecord.size" disabled />
                        </el-form-item>

                        <el-form-item label="形态形制">
                            <el-input :value="dialogRecord.form" disabled />
                        </el-form-item>

                        <el-form-item label="质地">
                            <el-input :value="dialogRecord.material" disabled />
                        </el-form-item>
                    </div>

                    <el-form-item label="修复后描述" class="repair-approval-form__desc">
                        <el-input :value="dialogRecord.repairDesc" type="textarea" :rows="2" disabled />
                    </el-form-item>

                    <div class="repair-approval-grid repair-approval-grid--review">
                        <el-form-item label="典藏部意见人">
                            <el-input :value="dialogRecord.collectionReviewer" disabled />
                        </el-form-item>

                        <el-form-item label="典藏部意见时间">
                            <el-date-picker :value="dialogRecord.collectionReviewTime" type="date"
                                value-format="yyyy-MM-dd" format="yyyy-MM-dd" disabled style="width: 100%" />
                        </el-form-item>

                        <el-form-item label="典藏部意见">
                            <el-input :value="dialogRecord.collectionOpinion" disabled />
                        </el-form-item>

                        <el-form-item label="分管领导审批人">
                            <el-input :value="dialogRecord.leaderReviewer" disabled />
                        </el-form-item>

                        <el-form-item label="分管领导审批时间">
                            <el-date-picker :value="dialogRecord.leaderReviewTime" type="date" value-format="yyyy-MM-dd"
                                format="yyyy-MM-dd" disabled style="width: 100%" />
                        </el-form-item>

                        <el-form-item label="分管领导审批">
                            <el-input :value="dialogRecord.leaderOpinion" disabled />
                        </el-form-item>

                        <el-form-item label="馆长审批人">
                            <el-input :value="dialogRecord.directorReviewer" disabled />
                        </el-form-item>

                        <el-form-item label="馆长审批时间">
                            <el-date-picker :value="dialogRecord.directorReviewTime" type="date"
                                value-format="yyyy-MM-dd" format="yyyy-MM-dd" disabled style="width: 100%" />
                        </el-form-item>

                        <el-form-item label="馆长审批">
                            <el-input :value="dialogRecord.directorOpinion" disabled />
                        </el-form-item>

                        <el-form-item label="库房管理员">
                            <el-input :value="dialogRecord.manager" disabled />
                        </el-form-item>

                        <div class="repair-approval-grid__spacer"></div>

                        <el-form-item label="修复时间">
                            <el-date-picker :value="dialogRecord.repairTime" type="date" value-format="yyyy-MM-dd"
                                format="yyyy-MM-dd" disabled style="width: 100%" />
                        </el-form-item>
                    </div>

                    <div class="repair-approval-section">
                        <el-table :data="dialogRecord.imagesData || []" border size="small" empty-text="暂无数据"
                            class="repair-approval-section__table">
                            <el-table-column type="index" label="序" width="50" align="center" />
                            <el-table-column prop="position" label="图片位置" min-width="180" align="center" />
                            <el-table-column prop="code" label="图片编号" min-width="180" align="center" />
                            <el-table-column label="图片" min-width="240" align="center">
                                <template slot-scope="scope">
                                    <div class="approval-thumb-group">
                                        <div v-for="(thumb, index) in scope.row.thumbs"
                                            :key="scope.row.code + '-' + index"
                                            :class="['approval-thumb', 'approval-thumb--' + thumb]">
                                            <div class="approval-thumb__head"></div>
                                            <div class="approval-thumb__frame">
                                                <div class="approval-thumb__art"></div>
                                            </div>
                                        </div>
                                    </div>
                                </template>
                            </el-table-column>
                        </el-table>
                    </div>

                    <div class="repair-approval-section">
                        <el-table :data="dialogRecord.attachmentsData || []" border size="small" empty-text="暂无数据"
                            class="repair-approval-section__table">
                            <el-table-column type="index" label="序" width="50" align="center" />
                            <el-table-column prop="name" label="文件名称" min-width="300" />
                            <el-table-column prop="ext" label="后缀名" width="90" align="center" />
                            <el-table-column prop="size" label="大小" width="100" align="center" />
                            <el-table-column label="操作" width="100" align="center" />
                        </el-table>
                    </div>

                    <el-form-item label="审批意见" class="repair-approval-form__opinion">
                        <el-input v-model.trim="dialogRemark" type="textarea" :rows="4" maxlength="300" show-word-limit
                            placeholder="填写审批意见、修复要求或补充说明" />
                    </el-form-item>
                </el-form>
            </div>

            <div slot="footer" class="repair-approval-dialog__footer">
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button plain @click="handleReject">退回</el-button>
                <el-button type="primary" @click="handleApprove">通过</el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script>
const directionOptions = ["出库", "入库"];
const statusOptions = ["待审批", "审批中", "已完成", "已归档"];
const pageSizes = [8, 16, 24];

function buildCurrentNode(status, direction) {
    if (status === "待审批") {
        return "等待修复审批意见确认";
    }
    if (status === "审批中") {
        return "等待馆领导审核修复方案";
    }
    if (status === "已完成") {
        return direction === "出库" ? "等待后续入库流转" : "等待通知库房完成回库";
    }
    if (status === "已归档") {
        return "已完成归档";
    }
    return "待处理";
}

function createImageRows(prefix) {
    return [
        {
            position: "正面",
            code: prefix + "-001",
            thumbs: ["gold", "forest"]
        },
        {
            position: "正面",
            code: prefix + "-002",
            thumbs: ["ink", "stone"]
        }
    ];
}

function createApprovalRows() {
    return [
        {
            key: "xfa-1",
            number: "ZJMSGXF20260412001",
            projectCode: "XM-2026-001",
            projectName: "纸本人物修复项目",
            applicant: "测试人员1",
            direction: "出库",
            name: "池沙鸿中国画《浙南古山道》",
            code: "2301",
            category1: "绘画",
            category2: "中国画含水墨画",
            category3: "人物",
            material: "纸本",
            size: "画心：长 191 厘米；宽 180 厘米",
            form: "镜框",
            repairDesc: "已恢复画布结构连续性和完整性，增强画布支撑，统一光泽并完成边缘保护处理。",
            collectionReviewer: "典藏部",
            collectionReviewTime: "2026-04-12",
            collectionOpinion: "同意提交审批",
            leaderReviewer: "分管领导",
            leaderReviewTime: "2026-04-13",
            leaderOpinion: "原则同意",
            directorReviewer: "馆长",
            directorReviewTime: "2026-04-14",
            directorOpinion: "同意修复",
            manager: "张颖儿",
            repairTime: "2026-04-15",
            status: "待审批",
            remark: "",
            attachmentsData: [],
            imagesData: createImageRows("2301-a-杨鉴")
        },
        {
            key: "xfa-2",
            number: "ZJMSGXF20260410002",
            projectCode: "XM-2026-002",
            projectName: "卷轴稳定性修复",
            applicant: "王家",
            direction: "入库",
            name: "秦兰德油画《风景》",
            code: "2302",
            category1: "绘画",
            category2: "油画含丙烯画",
            category3: "风景",
            material: "布面",
            size: "画心：长 65 厘米；宽 81 厘米；外框：长 93 厘米；宽 109 厘米",
            form: "带框",
            repairDesc: "已恢复画布结构连续性和完整性，统一画面色层并安装保护背板，防止意外挂击。",
            collectionReviewer: "典藏部",
            collectionReviewTime: "2026-04-10",
            collectionOpinion: "建议尽快安排回库",
            leaderReviewer: "分管领导",
            leaderReviewTime: "2026-04-11",
            leaderOpinion: "同意办理",
            directorReviewer: "馆长",
            directorReviewTime: "2026-04-12",
            directorOpinion: "待最终确认",
            manager: "张颖儿",
            repairTime: "2026-04-13",
            status: "审批中",
            remark: "",
            attachmentsData: [],
            imagesData: createImageRows("2302-a-秦兰德")
        },
        {
            key: "xfa-3",
            number: "ZJMSGXF20260408003",
            projectCode: "XM-2026-003",
            projectName: "绢本设色加固修复",
            applicant: "陈峰",
            direction: "出库",
            name: "人物图册页",
            code: "2303",
            category1: "绘画",
            category2: "中国画含水墨画",
            category3: "人物",
            material: "绢本",
            size: "画心：长 88 厘米；宽 42 厘米",
            form: "册页",
            repairDesc: "完成病害分析后对开裂区域进行了边缘加固、色层稳定与装裱整理。",
            collectionReviewer: "典藏部",
            collectionReviewTime: "2026-04-08",
            collectionOpinion: "已审核",
            leaderReviewer: "分管领导",
            leaderReviewTime: "2026-04-09",
            leaderOpinion: "同意",
            directorReviewer: "馆长",
            directorReviewTime: "2026-04-10",
            directorOpinion: "已通过",
            manager: "姚可人",
            repairTime: "2026-04-11",
            status: "已完成",
            remark: "已完成第一轮审批，可继续查看审批意见。",
            attachmentsData: [],
            imagesData: createImageRows("2303-a-人物图")
        }
    ].map((item) => ({
        ...item,
        currentNode: buildCurrentNode(item.status, item.direction)
    }));
}

export default {
    name: "StorageRestorationApproval",
    data() {
        return {
            filters: {
                number: "",
                direction: "",
                status: "",
                applicant: ""
            },
            directionOptions,
            statusOptions,
            pageSizes,
            pagination: {
                page: 1,
                pageSize: 8
            },
            rows: createApprovalRows(),
            dialogVisible: false,
            dialogRecord: null,
            dialogRemark: ""
        };
    },
    computed: {
        filteredRows() {
            return this.rows.filter((row) => {
                const keyword = this.filters.number;
                const matchDirection = !this.filters.direction || row.direction === this.filters.direction;
                const matchStatus = !this.filters.status || row.status === this.filters.status;
                const matchApplicant = !this.filters.applicant || String(row.applicant || "").includes(this.filters.applicant);
                const matchKeyword =
                    !keyword ||
                    [row.number, row.projectName, row.name, row.code].some((item) => String(item || "").includes(keyword));
                return matchDirection && matchStatus && matchApplicant && matchKeyword;
            });
        },
        pagedRows() {
            const start = (this.pagination.page - 1) * this.pagination.pageSize;
            return this.filteredRows.slice(start, start + this.pagination.pageSize);
        },
        dialogTitle() {
            return "审批修复申请";
        }
    },
    methods: {
        handleSearch() {
            this.pagination.page = 1;
        },
        handlePageChange(page) {
            this.pagination.page = page;
        },
        handleSizeChange(size) {
            this.pagination.pageSize = size;
            this.pagination.page = 1;
        },
        directionTagType(direction) {
            return direction === "入库" ? "success" : "primary";
        },
        statusTagType(status) {
            return {
                待审批: "warning",
                审批中: "",
                已完成: "success",
                已归档: "success"
            }[status] || "info";
        },
        openApprovalDialog(row) {
            this.dialogRecord = {
                ...row,
                imagesData: (row.imagesData || []).map((item) => ({
                    ...item,
                    thumbs: (item.thumbs || []).slice()
                })),
                attachmentsData: (row.attachmentsData || []).map((item) => ({ ...item }))
            };
            this.dialogRemark = row.remark || "";
            this.dialogVisible = true;
        },
        updateDialogRecord(nextStatus, message) {
            if (!this.dialogRecord) {
                return;
            }
            const targetKey = this.dialogRecord.key;
            this.rows = this.rows.map((item) =>
                item.key === targetKey
                    ? {
                        ...item,
                        status: nextStatus,
                        currentNode: buildCurrentNode(nextStatus, item.direction),
                        remark: this.dialogRemark
                    }
                    : item
            );
            this.$message.success(message);
            this.dialogVisible = false;
        },
        handleReject() {
            this.updateDialogRecord("待审批", "已退回修复申请");
        },
        handleApprove() {
            this.updateDialogRecord("已完成", "修复申请已审批通过");
        },
        resetDialog() {
            this.dialogRecord = null;
            this.dialogRemark = "";
        }
    }
};
</script>

<style scoped>
.repair-approval-page {
    padding: 16px;
    min-height: 100%;
    background: #eef4fb;
}

.repair-approval-filter-card,
.repair-approval-table-card {
    border: 1px solid #dbe7f6;
    border-radius: 12px;
    box-shadow: none;
}

.repair-approval-filter-card {
    margin-bottom: 16px;
}

.repair-approval-table-card {
    min-height: calc(100vh - 208px);
}

.repair-approval-filter-form {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 8px;
}

.repair-approval-filter-form ::v-deep .el-form-item {
    margin-right: 0;
    margin-bottom: 0;
}

.repair-approval-filter-form ::v-deep .el-form-item__label {
    padding-right: 10px;
    color: #16375b;
    font-weight: 700;
}

.repair-approval-filter-form ::v-deep .el-input,
.repair-approval-filter-form ::v-deep .el-select {
    width: 220px;
}

.repair-approval-filter-form__submit {
    margin-left: auto;
}

.repair-approval-table-card__toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 12px;
}

.repair-approval-table-card__summary {
    flex: 1;
    min-width: 240px;
    color: #445976;
    line-height: 1.7;
}

.repair-approval-table-wrap {
    overflow-x: auto;
}

.repair-approval-table {
    width: 100%;
}

.repair-approval-table ::v-deep .el-table__header-wrapper th {
    background: #f8fbff;
    color: #15365d;
    font-weight: 700;
}

.repair-approval-table ::v-deep td,
.repair-approval-table ::v-deep th {
    padding: 10px 0;
}

.repair-approval-pagination {
    display: flex;
    justify-content: flex-end;
    padding-top: 16px;
}

.repair-approval-dialog ::v-deep .el-dialog {
    border-radius: 12px;
}

.repair-approval-dialog ::v-deep .el-dialog__body {
    padding: 16px 20px 12px;
    max-height: calc(100vh - 170px);
    overflow-y: auto;
}

.repair-approval-form ::v-deep .el-form-item {
    margin-bottom: 12px;
}

.repair-approval-form ::v-deep .el-input__inner,
.repair-approval-form ::v-deep .el-textarea__inner {
    border-color: #d7e3f3;
    color: #23395d;
}

.repair-approval-form ::v-deep .el-input.is-disabled .el-input__inner,
.repair-approval-form ::v-deep .el-textarea.is-disabled .el-textarea__inner {
    background-color: #fafcff;
    border-color: #e4eaf4;
    color: #97a7bc;
}

.repair-approval-grid {
    display: grid;
    gap: 0 18px;
}

.repair-approval-grid--triple,
.repair-approval-grid--review {
    grid-template-columns: repeat(3, minmax(0, 1fr));
}

.repair-approval-grid__spacer {
    min-height: 1px;
}

.repair-approval-form__desc {
    margin-top: 4px;
}

.repair-approval-form__desc ::v-deep .el-textarea__inner {
    min-height: 64px;
}

.repair-approval-section {
    margin-top: 10px;
}

.repair-approval-section__table ::v-deep th {
    background: #fdfdfe;
    color: #466488;
    font-weight: 600;
}

.approval-thumb-group {
    display: flex;
    justify-content: center;
    gap: 14px;
    padding: 8px 0;
}

.approval-thumb {
    width: 116px;
    height: 74px;
    border-radius: 4px;
    border: 1px solid #d8e1ec;
    background: #eef3f9;
    overflow: hidden;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.5);
}

.approval-thumb__head {
    height: 10px;
    background: rgba(36, 56, 84, 0.12);
}

.approval-thumb__frame {
    height: calc(100% - 10px);
    padding: 10px 12px;
}

.approval-thumb__art {
    height: 100%;
    border: 6px solid #9e7c47;
    border-radius: 2px;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.35), rgba(0, 0, 0, 0.08));
}

.approval-thumb--gold .approval-thumb__art {
    background-color: #d9c693;
}

.approval-thumb--forest .approval-thumb__art {
    background-color: #95b18d;
}

.approval-thumb--ink .approval-thumb__art {
    background-color: #a8aaa5;
}

.approval-thumb--stone .approval-thumb__art {
    background-color: #b7ac9a;
}

.repair-approval-form__opinion {
    margin-top: 12px;
}

.repair-approval-dialog__footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}

@media (max-width: 1280px) {
    .repair-approval-filter-form__submit {
        margin-left: 0;
    }

    .repair-approval-grid--triple,
    .repair-approval-grid--review {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 900px) {

    .repair-approval-grid--triple,
    .repair-approval-grid--review {
        grid-template-columns: 1fr;
    }

    .approval-thumb-group {
        flex-direction: column;
        align-items: center;
    }
}
</style>