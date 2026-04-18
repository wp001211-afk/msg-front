<template>
    <div class="rattach-page">
        <!-- 过滤栏 -->
        <el-card class="rattach-filter-card" shadow="never">
            <el-form :inline="true" :model="filters" class="rattach-filter-form" @submit.native.prevent>
                <el-form-item label="单号">
                    <el-input v-model.trim="filters.number" clearable placeholder="单号 / 关键字"
                        @keyup.enter.native="handleSearch" />
                </el-form-item>

                <!-- <el-form-item label="出/入库">
                    <el-select v-model="filters.direction" clearable placeholder="出/入库">
                        <el-option label="入库" value="入库" />
                        <el-option label="出库" value="出库" />
                    </el-select>
                </el-form-item> -->

                <el-form-item label="状态">
                    <el-select v-model="filters.status" clearable placeholder="状态">
                        <el-option v-for="item in statusOptions" :key="item" :label="item" :value="item" />
                    </el-select>
                </el-form-item>

                <el-form-item label="接收单位">
                    <el-input v-model.trim="filters.receiveOrg" clearable placeholder="接收单位"
                        @keyup.enter.native="handleSearch" />
                </el-form-item>

                <el-form-item class="rattach-filter-form__submit">
                    <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <!-- 数据表格 -->
        <el-card class="rattach-table-card" shadow="never">
            <div class="rattach-table-card__toolbar">
                <div class="rattach-table-card__summary">
                    当前总共 {{ filteredRows.length }} 条记录。
                </div>
            </div>

            <div class="rattach-table-wrap">
                <el-table :data="pagedRows" class="rattach-table" empty-text="暂无数据" style="height: calc(100vh - 340px)">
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
                            <el-button size="mini" type="primary" @click="openEditDialog(scope.row)">修改</el-button>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <div class="rattach-pagination">
                <el-pagination :current-page="pagination.page" :page-size="pagination.pageSize" :page-sizes="pageSizes"
                    :total="filteredRows.length" background layout="total, sizes, prev, pager, next, jumper"
                    @current-change="handlePageChange" @size-change="handleSizeChange" />
            </div>
        </el-card>

        <!-- 修改弹框 -->
        <el-dialog title="修改" :visible.sync="dialogVisible" width="1200px" top="5vh" :close-on-click-modal="false"
            @closed="resetDialog">
            <el-form :model="dialogForm" label-width="80px" size="small" class="edit-form">
                <el-row :gutter="16">
                    <el-col :span="6">
                        <el-form-item label="入库单号">
                            <el-input v-model="dialogForm.number" disabled />
                        </el-form-item>
                    </el-col>
                    <el-col :span="6">
                        <el-form-item label="移交单位">
                            <el-input v-model="dialogForm.transferOrg" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="6">
                        <el-form-item label="移交人">
                            <el-input v-model="dialogForm.transferPerson" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="6">
                        <el-form-item label="接收部门">
                            <el-input v-model="dialogForm.receiveOrg" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="16">
                    <el-col :span="6">
                        <el-form-item label="接收人">
                            <el-input v-model="dialogForm.receivePerson" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="6">
                        <el-form-item label="入库时间">
                            <el-date-picker v-model="dialogForm.inDate" type="date" value-format="yyyy-MM-dd"
                                placeholder="请选择" style="width:100%" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="16">
                    <el-col :span="24">
                        <el-form-item label="入库原因">
                            <el-input v-model="dialogForm.reason" placeholder="请输入入库原因" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="16">
                    <el-col :span="24">
                        <el-form-item label="备注">
                            <el-input v-model="dialogForm.remark" placeholder="请输入备注" />
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>

            <div class="sub-section-title">入库单明细</div>
            <el-table :data="dialogDetails" border size="small" empty-text="暂无数据" max-height="220">
                <el-table-column type="selection" width="40" align="center" />
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="name" label="藏品名称" min-width="150" />
                <el-table-column prop="year" label="创作年代" width="90" />
                <el-table-column prop="size" label="尺寸" min-width="170" show-overflow-tooltip />
                <el-table-column prop="quantity" label="实际数量" width="75" align="center" />
                <el-table-column prop="code" label="藏品登记号" width="95" />
                <el-table-column prop="form" label="形态形制" width="80" />
                <el-table-column label="图片" width="80" align="center">
                    <template slot="header">图片 <el-checkbox checked disabled /></template>
                    <template slot-scope="scope">
                        <div v-if="scope.row.imgColor" class="mock-img" :style="{ background: scope.row.imgColor }">
                        </div>
                    </template>
                </el-table-column>
                <el-table-column prop="statusNote" label="现状备注" min-width="90" />
                <el-table-column prop="storageArea" label="库存区域" width="90" />
            </el-table>

            <div class="file-toolbar">
                <el-button size="mini" plain icon="el-icon-printer" class="btn-print">打印藏品入库交接表</el-button>
                <el-button size="mini" plain icon="el-icon-upload2" class="btn-upload">上传藏品入库交接表</el-button>
            </div>
            <el-table :data="dialogTransferFiles" border size="small" empty-text="暂无数据">
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="typeDesc" label="类型说明" width="120" />
                <el-table-column prop="name" label="文件名称" min-width="200" />
                <el-table-column prop="ext" label="后缀名" width="80" align="center" />
                <el-table-column prop="size" label="大小" width="80" align="center" />
                <el-table-column prop="remark" label="备注" min-width="100" />
                <el-table-column label="操作" width="100" align="center">
                    <template slot-scope="scope">
                        <el-button type="text" icon="el-icon-download" title="下载" />
                        <el-button type="text" icon="el-icon-document" title="预览" />
                        <el-button type="text" icon="el-icon-delete" class="btn-delete" title="删除"
                            @click="dialogTransferFiles.splice(scope.$index, 1)" />
                    </template>
                </el-table-column>
            </el-table>

            <div class="file-toolbar mt-12">
                <el-button size="mini" plain icon="el-icon-printer" class="btn-print">打印藏品交接现状描述表</el-button>
                <el-button size="mini" plain icon="el-icon-upload2" class="btn-upload">上传藏品交接现状描述表</el-button>
            </div>
            <el-table :data="dialogConditionFiles" border size="small" empty-text="暂无数据">
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="typeDesc" label="类型说明" width="120" />
                <el-table-column prop="name" label="文件名称" min-width="200" />
                <el-table-column prop="ext" label="后缀名" width="80" align="center" />
                <el-table-column prop="size" label="大小" width="80" align="center" />
                <el-table-column prop="remark" label="备注" min-width="100" />
                <el-table-column label="操作" width="100" align="center">
                    <template slot-scope="scope">
                        <el-button type="text" icon="el-icon-download" title="下载" />
                        <el-button type="text" icon="el-icon-document" title="预览" />
                        <el-button type="text" icon="el-icon-delete" class="btn-delete" title="删除"
                            @click="dialogConditionFiles.splice(scope.$index, 1)" />
                    </template>
                </el-table-column>
            </el-table>

            <div slot="footer">
                <el-button size="small" @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" size="small" @click="handleSave">保存</el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script>
function makeRows() {
    return [
        { id: 1, number: "ZJMSGLK20260402002", direction: "入库", type: "调用", transferOrg: "杭州国家版本馆", transferPerson: "张黛儿", receiveOrg: "浙江美术馆", receivePerson: "张黛儿", manager: "张黛儿", reason: "杭州国际版图大展增加借展作品撤展第二", inDate: "2026-04-03", remark: "藏品6件", status: "已完成" },
        { id: 2, number: "ZJMSGLK20260304001", direction: "入库", type: "调用", transferOrg: "浙江省文史研究馆", transferPerson: "张黛儿", receiveOrg: "浙江美术馆", receivePerson: "吴佳宁", manager: "吴佳宁", reason: "青山行不尽专题展撤展后作品已出入库", inDate: "2026-03-04", remark: "", status: "新增" },
        { id: 3, number: "ZJMSGLK20260215001", direction: "入库", type: "修复", transferOrg: "馆内修复工作室", transferPerson: "郑可人", receiveOrg: "浙江美术馆", receivePerson: "郑可人", manager: "郑可人", reason: "修复项目前段阶段完成，作品回库保管", inDate: "2026-02-15", remark: "", status: "新增" }
    ];
}

function getDetails(row) {
    if (!row) return [];
    return [{
        name: "王庆明中国画仕女图",
        year: "2001XXXX",
        size: "画心：长，90厘米；宽，55.5厘米 外边：长，93.5厘米；宽，58.5厘米",
        quantity: 1,
        code: "15039",
        form: "片",
        imgColor: "#d4a373",
        statusNote: "",
        storageArea: "3-2-5-B-B-1"
    }];
}

function getTransferFiles(row) {
    if (!row) return [];
    return [{ typeDesc: "藏品入库单-交接表", name: "杭州国画院王庆明1件入库表", ext: "pdf", size: "289kb", remark: "" }];
}

export default {
    name: "StorageInboundRattach",
    data() {
        return {
            statusOptions: ["新增", "已完成"],
            pageSizes: [9, 20, 50, 100],
            filters: { number: "", direction: "", status: "", receiveOrg: "" },
            pagination: { page: 1, pageSize: 9 },
            rows: makeRows(),
            dialogVisible: false,
            dialogForm: {},
            dialogDetails: [],
            dialogTransferFiles: [],
            dialogConditionFiles: []
        };
    },
    computed: {
        filteredRows() {
            return this.rows.filter(row => {
                const kw = this.filters.number;
                const matchDir = !this.filters.direction || row.direction === this.filters.direction;
                const matchStatus = !this.filters.status || row.status === this.filters.status;
                const matchOrg = !this.filters.receiveOrg || String(row.receiveOrg || "").includes(this.filters.receiveOrg);
                const matchKw = !kw || [row.number, row.transferOrg, row.receiveOrg, row.reason].some(v => String(v || "").includes(kw));
                return matchDir && matchStatus && matchOrg && matchKw;
            });
        },
        pagedRows() {
            const s = (this.pagination.page - 1) * this.pagination.pageSize;
            return this.filteredRows.slice(s, s + this.pagination.pageSize);
        }
    },
    methods: {
        handleSearch() { this.pagination.page = 1; },
        handlePageChange(val) { this.pagination.page = val; },
        handleSizeChange(val) { this.pagination.pageSize = val; this.pagination.page = 1; },
        directionTagType(d) { return { 入库: "success", 出库: "warning" }[d] || "info"; },
        typeTagType(t) { return { 调用: "primary", 修复: "warning", 展览: "success", 征集: "" }[t] || "info"; },
        statusTagType(s) { return { 新增: "info", 审批中: "warning", 已完成: "success", 已归还: "success", 已归档: "success" }[s] || "info"; },
        openEditDialog(row) {
            this.dialogForm = { ...row };
            this.dialogDetails = getDetails(row);
            this.dialogTransferFiles = getTransferFiles(row);
            this.dialogConditionFiles = [];
            this.dialogVisible = true;
        },
        resetDialog() {
            this.dialogForm = {};
            this.dialogDetails = [];
            this.dialogTransferFiles = [];
            this.dialogConditionFiles = [];
        },
        handleSave() {
            const idx = this.rows.findIndex(r => r.id === this.dialogForm.id);
            if (idx !== -1) this.$set(this.rows, idx, { ...this.rows[idx], ...this.dialogForm });
            this.$message.success("保存成功");
            this.dialogVisible = false;
        }
    }
};
</script>

<style scoped>
.rattach-page {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
}

/* 过滤卡片 */
.rattach-filter-card {
    border-radius: 8px;
}

.rattach-filter-card ::v-deep .el-card__body {
    padding: 16px 20px;
}

.rattach-filter-form {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
}

.rattach-filter-form ::v-deep .el-form-item {
    margin-bottom: 0;
    margin-right: 16px;
}

.rattach-filter-form ::v-deep .el-form-item__label {
    font-weight: 600;
    color: #16375b;
    padding-right: 10px;
}

.rattach-filter-form ::v-deep .el-input,
.rattach-filter-form ::v-deep .el-select {
    width: 160px;
}

.rattach-filter-form__submit {
    margin-left: auto;
}

/* 表格卡片 */
.rattach-table-card {
    border-radius: 8px;
    flex: 1;
}

.rattach-table-card ::v-deep .el-card__body {
    padding: 16px 20px;
    display: flex;
    flex-direction: column;
}

.rattach-table-card__toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
}

.rattach-table-card__summary {
    font-size: 13px;
    color: #666;
}

.rattach-table-wrap {
    flex: 1;
    min-height: 0;
}

.rattach-table {
    width: 100%;
}

.rattach-pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 14px;
}

/* 弹框 */
.edit-form ::v-deep .el-form-item {
    margin-bottom: 10px;
}

.edit-form ::v-deep .el-form-item__label {
    color: #333;
    font-weight: 500;
}

.sub-section-title {
    font-size: 13px;
    font-weight: 700;
    color: #15365d;
    background: #f5f7fa;
    padding: 6px 12px;
    border-left: 3px solid #409eff;
    margin: 14px 0 8px;
}

.file-toolbar {
    display: flex;
    gap: 8px;
    margin: 12px 0 8px;
}

.btn-print {
    color: #409eff;
    border-color: #c6e2ff;
    background: #ecf5ff;
}

.btn-upload {
    color: #409eff;
    border-color: #c6e2ff;
    background: #ecf5ff;
}

.btn-delete {
    color: #f56c6c !important;
}

.mt-12 {
    margin-top: 12px;
}

.mock-img {
    width: 48px;
    height: 38px;
    border-radius: 2px;
    margin: 0 auto;
    opacity: 0.85;
}
</style>