<template>
    <div class="archivecha-page">
        <el-card class="archivecha-filter-card" shadow="never">
            <el-form :inline="true" :model="filters" class="archivecha-filter-form" @submit.native.prevent>
                <el-form-item label="单号">
                    <el-input v-model.trim="filters.number" clearable placeholder="单号 / 关键字"
                        @keyup.enter.native="handleSearch" />
                </el-form-item>

                <el-form-item label="出/入库">
                    <el-select v-model="filters.direction" clearable placeholder="出/入库">
                        <el-option v-for="item in directionOptions" :key="item" :label="item" :value="item" />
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

                <el-form-item class="archivecha-filter-form__submit">
                    <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <el-card class="archivecha-table-card" shadow="never">
            <div class="archivecha-table-card__toolbar">
                <div class="archivecha-table-card__summary">当前总共 {{ filteredRows.length }} 条记录。</div>
            </div>

            <div class="archivecha-table-wrap">
                <el-table :data="pagedRows" class="archivecha-table" style="height: calc(100vh - 352px)"
                    empty-text="暂无出入库档案记录">
                    <el-table-column label="序号" type="index" width="70" align="center" fixed="left" />
                    <el-table-column prop="number" label="单号" min-width="170" show-overflow-tooltip />

                    <el-table-column label="出/入库" width="100" align="center">
                        <template slot-scope="scope">
                            <el-tag :type="directionTagType(scope.row.direction)" effect="plain">
                                {{ scope.row.direction || "--" }}
                            </el-tag>
                        </template>
                    </el-table-column>

                    <el-table-column label="类型" width="100" align="center">
                        <template slot-scope="scope">
                            <el-tag :type="typeTagType(scope.row.type)" effect="plain">
                                {{ scope.row.type || "--" }}
                            </el-tag>
                        </template>
                    </el-table-column>

                    <el-table-column prop="transferOrg" label="移交单位" min-width="160" show-overflow-tooltip />
                    <el-table-column prop="receiveOrg" label="接收单位" min-width="160" show-overflow-tooltip />
                    <el-table-column prop="receivePerson" label="接收人" width="120" show-overflow-tooltip />
                    <el-table-column prop="manager" label="经办人" width="120" show-overflow-tooltip />
                    <el-table-column prop="reason" label="原因" min-width="220" show-overflow-tooltip />
                    <el-table-column prop="actionAt" label="时间" width="120" align="center" />

                    <el-table-column label="状态" width="110" align="center">
                        <template slot-scope="scope">
                            <el-tag :type="statusTagType(scope.row.status)" effect="plain">
                                {{ scope.row.status || "--" }}
                            </el-tag>
                        </template>
                    </el-table-column>

                    <el-table-column label="操作" width="110" align="center" fixed="right">
                        <template slot-scope="scope">
                            <el-button size="mini" type="primary" @click="openDialog(scope.row)">查看</el-button>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <div class="archivecha-pagination">
                <el-pagination :current-page="pagination.page" :page-size="pagination.pageSize" :page-sizes="pageSizes"
                    :total="filteredRows.length" background layout="total, sizes, prev, pager, next, jumper"
                    @current-change="handlePageChange" @size-change="handleSizeChange" />
            </div>
        </el-card>

        <el-dialog title="查看档案" :visible.sync="dialogVisible" width="1380px" top="3vh" :close-on-click-modal="false"
            class="archivecha-dialog">
            <div class="archivecha-dialog__body">
                <el-form :model="dialogForm" label-width="92px" size="small" class="archivecha-detail-form">
                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="入库单号">
                                <el-input v-model="dialogForm.number" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="移交单位">
                                <el-input v-model="dialogForm.transferOrg" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="移交人">
                                <el-input v-model="dialogForm.transferPerson" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="接收部门">
                                <el-input v-model="dialogForm.receiveDept" disabled />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="接收人">
                                <el-input v-model="dialogForm.receivePerson" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="入库时间">
                                <el-input v-model="dialogForm.actionAt" disabled />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-form-item label="入库原因">
                        <el-input v-model="dialogForm.reason" disabled />
                    </el-form-item>

                    <el-form-item label="备注">
                        <el-input v-model="dialogForm.note" type="textarea" :rows="3" disabled />
                    </el-form-item>
                </el-form>

                <div class="archivecha-section-title">入库单明细</div>
                <el-table :data="dialogDetails" size="small" class="archivecha-detail-table" empty-text="暂无入库明细"
                    max-height="360">
                    <el-table-column type="index" label="序" width="46" align="center" />
                    <el-table-column prop="name" label="藏品名称" min-width="220" show-overflow-tooltip />
                    <el-table-column prop="year" label="创作年代" width="110" />
                    <el-table-column prop="size" label="尺寸" min-width="260" show-overflow-tooltip />
                    <el-table-column prop="quantity" label="实际数量" width="70" align="center" />
                    <el-table-column prop="code" label="藏品登记号" width="100" />
                    <el-table-column prop="form" label="形态形制" width="74" />
                    <el-table-column prop="statusNote" label="现状备注" min-width="160" show-overflow-tooltip />
                    <el-table-column prop="storageArea" label="库存区域" width="100" />
                    <el-table-column label="图片" width="160" align="center">
                        <template slot="header">
                            图片 <el-checkbox checked disabled />
                        </template>
                        <template slot-scope="{ row }">
                            <div class="archivecha-preview" :class="'archivecha-preview--' + row.thumbTone"></div>
                        </template>
                    </el-table-column>
                </el-table>

                <div class="archivecha-file-header">
                    <span class="archivecha-file-header__line"></span>
                    <span class="archivecha-file-header__text">
                        <i class="el-icon-document"></i>
                        藏品出库交接表
                    </span>
                    <span class="archivecha-file-header__line"></span>
                </div>
                <el-table :data="dialogTransferFiles" size="small" empty-text="暂无数据">
                    <el-table-column type="index" label="序" width="46" align="center" />
                    <el-table-column prop="type" label="类型说明" width="150" />
                    <el-table-column prop="name" label="文件名称" min-width="360" show-overflow-tooltip />
                    <el-table-column prop="ext" label="后缀名" width="110" />
                    <el-table-column prop="size" label="大小" width="110" />
                    <el-table-column prop="note" label="备注" min-width="120" show-overflow-tooltip />
                    <el-table-column label="操作" width="120" align="center">
                        <template slot-scope="{ row }">
                            <div class="archivecha-file-actions">
                                <el-button circle size="mini" icon="el-icon-download"
                                    @click="handleFileAction('download', row)" />
                                <el-button circle size="mini" icon="el-icon-view"
                                    @click="handleFileAction('preview', row)" />
                            </div>
                        </template>
                    </el-table-column>
                </el-table>

                <div class="archivecha-file-header">
                    <span class="archivecha-file-header__line"></span>
                    <span class="archivecha-file-header__text">
                        <i class="el-icon-document"></i>
                        重要藏品交接现状描述表
                    </span>
                    <span class="archivecha-file-header__line"></span>
                </div>
                <el-table :data="dialogImportantFiles" size="small" empty-text="暂无数据">
                    <el-table-column type="index" label="序" width="46" align="center" />
                    <el-table-column prop="type" label="类型说明" width="150" />
                    <el-table-column prop="name" label="文件名称" min-width="360" show-overflow-tooltip />
                    <el-table-column prop="ext" label="后缀名" width="110" />
                    <el-table-column prop="size" label="大小" width="110" />
                    <el-table-column prop="note" label="备注" min-width="120" show-overflow-tooltip />
                    <el-table-column label="操作" width="120" align="center">
                        <template slot-scope="{ row }">
                            <div class="archivecha-file-actions">
                                <el-button circle size="mini" icon="el-icon-download"
                                    @click="handleFileAction('download', row)" />
                                <el-button circle size="mini" icon="el-icon-view"
                                    @click="handleFileAction('preview', row)" />
                            </div>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <div slot="footer" class="archivecha-dialog__footer">
                <el-button @click="dialogVisible = false">关闭</el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script>
function createArchiveRows() {
    return [
        {
            id: 1,
            number: "ZJMSGLK20260402002",
            direction: "入库",
            type: "调用",
            transferOrg: "杭州国家版本馆",
            transferPerson: "张黛儿",
            receiveDept: "浙江美术馆",
            receiveOrg: "浙江美术馆",
            receivePerson: "张黛儿",
            manager: "张黛儿",
            reason: "杭州国家版本馆大展增加借展作品撤展二",
            actionAt: "2026-04-03",
            note: "藏品6件",
            status: "已完成",
            details: [
                {
                    name: "方利民版画湖山简述",
                    year: "2016XXXX",
                    size: "画心：长，23厘米；宽，640厘米 外边：长，45厘米；宽，640厘米",
                    quantity: 1,
                    code: "11651",
                    form: "册页",
                    statusNote: "",
                    storageArea: "4-8-1-B-39",
                    thumbTone: "mist"
                },
                {
                    name: "张晓峰版画湖开诗境",
                    year: "2016XXXX",
                    size: "画心：长，45厘米；宽，400厘米",
                    quantity: 1,
                    code: "11658",
                    form: "册页",
                    statusNote: "",
                    storageArea: "4-8-1-B-39",
                    thumbTone: "mountain"
                },
                {
                    name: "王超版画其色如烟",
                    year: "2016XXXX",
                    size: "画心：长，45厘米；宽，398厘米",
                    quantity: 1,
                    code: "11662",
                    form: "册页",
                    statusNote: "",
                    storageArea: "4-8-1-B-39",
                    thumbTone: "river"
                }
            ],
            transferFiles: [
                {
                    type: "藏品出库单-交接表",
                    name: "杭州国家版本馆版画归还入库表",
                    ext: ".pdf",
                    size: "1307kb",
                    note: ""
                }
            ],
            importantFiles: []
        },
        {
            id: 2,
            number: "ZJMSGLK20260304001",
            direction: "入库",
            type: "调用",
            transferOrg: "浙江省文史研究馆",
            transferPerson: "张黛儿",
            receiveDept: "浙江美术馆",
            receiveOrg: "浙江美术馆",
            receivePerson: "吴佳宁",
            manager: "吴佳宁",
            reason: "青山行不尽专题展撤展后作品归还入库",
            actionAt: "2026-03-04",
            note: "藏品7件",
            status: "已归档",
            details: [
                {
                    name: "纸本设色山水卷",
                    year: "2014XXXX",
                    size: "画心：长，62厘米；宽，420厘米",
                    quantity: 1,
                    code: "11912",
                    form: "手卷",
                    statusNote: "边缘有轻微褶皱",
                    storageArea: "3-2-A-16",
                    thumbTone: "ink"
                },
                {
                    name: "版画《山雨初晴》",
                    year: "2012XXXX",
                    size: "画心：长，55厘米；宽，240厘米",
                    quantity: 1,
                    code: "11918",
                    form: "镜片",
                    statusNote: "",
                    storageArea: "3-2-A-16",
                    thumbTone: "forest"
                }
            ],
            transferFiles: [
                {
                    type: "藏品出库单-交接表",
                    name: "青山行不尽展览撤展交接表",
                    ext: ".pdf",
                    size: "866kb",
                    note: "含签章"
                }
            ],
            importantFiles: [
                {
                    type: "现状描述表",
                    name: "青山行不尽重点作品现状描述表",
                    ext: ".docx",
                    size: "542kb",
                    note: "2页"
                }
            ]
        },
        {
            id: 3,
            number: "ZJMSGLK20260215001",
            direction: "入库",
            type: "修复",
            transferOrg: "馆内修复工作室",
            transferPerson: "李明",
            receiveDept: "浙江美术馆",
            receiveOrg: "浙江美术馆",
            receivePerson: "姚可人",
            manager: "姚可人",
            reason: "修复项目阶段性完成，作品回库保管",
            actionAt: "2026-02-15",
            note: "修复项目1件",
            status: "审批中",
            details: [
                {
                    name: "清代书法卷轴",
                    year: "清",
                    size: "画心：长，148厘米；宽，52厘米",
                    quantity: 1,
                    code: "XF-0215",
                    form: "立轴",
                    statusNote: "修复后纸性稳定",
                    storageArea: "修复暂存区",
                    thumbTone: "gold"
                }
            ],
            transferFiles: [
                {
                    type: "藏品出库单-交接表",
                    name: "修复完成回库交接表",
                    ext: ".pdf",
                    size: "724kb",
                    note: ""
                }
            ],
            importantFiles: []
        }
    ];
}

function createDialogForm() {
    return {
        number: "",
        transferOrg: "",
        transferPerson: "",
        receiveDept: "",
        receiveOrg: "",
        receivePerson: "",
        manager: "",
        reason: "",
        actionAt: "",
        note: ""
    };
}

export default {
    name: "StorageMovementArchive",
    data() {
        return {
            directionOptions: ["入库", "出库"],
            statusOptions: ["新增", "审批中", "已完成", "已归档"],
            pageSizes: [8, 20, 50],
            filters: {
                number: "",
                direction: "",
                status: "",
                receiveOrg: ""
            },
            pagination: {
                page: 1,
                pageSize: 8
            },
            rows: createArchiveRows(),
            dialogVisible: false,
            dialogForm: createDialogForm(),
            dialogDetails: [],
            dialogTransferFiles: [],
            dialogImportantFiles: []
        };
    },
    computed: {
        filteredRows() {
            return this.rows.filter((row) => {
                const keyword = this.filters.number;
                const matchDirection = !this.filters.direction || row.direction === this.filters.direction;
                const matchStatus = !this.filters.status || row.status === this.filters.status;
                const matchReceiveOrg =
                    !this.filters.receiveOrg ||
                    [row.receiveOrg, row.transferOrg].some((item) => String(item || "").includes(this.filters.receiveOrg));
                const matchKeyword =
                    !keyword ||
                    [row.number, row.transferOrg, row.receiveOrg, row.reason].some((item) =>
                        String(item || "").includes(keyword)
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
            return {
                入库: "success",
                出库: "warning"
            }[direction] || "info";
        },
        typeTagType(type) {
            return {
                调用: "primary",
                修复: "warning",
                展览: "success",
                征集: "info"
            }[type] || "info";
        },
        statusTagType(status) {
            return {
                新增: "info",
                审批中: "warning",
                已完成: "success",
                已归档: "success"
            }[status] || "info";
        },
        openDialog(record) {
            this.dialogForm = Object.assign(createDialogForm(), record);
            this.dialogDetails = Array.isArray(record.details) ? record.details.map((item) => ({ ...item })) : [];
            this.dialogTransferFiles = Array.isArray(record.transferFiles)
                ? record.transferFiles.map((item) => ({ ...item }))
                : [];
            this.dialogImportantFiles = Array.isArray(record.importantFiles)
                ? record.importantFiles.map((item) => ({ ...item }))
                : [];
            this.dialogVisible = true;
        },
        handleFileAction(action, row) {
            const actionText = action === "download" ? "下载" : "预览";
            this.$message.success(`${actionText}文件：${row.name}`);
        }
    }
};
</script>

<style scoped>
.archivecha-page {
    padding: 16px;
    background: #eef4fb;
    min-height: 100%;
}

.archivecha-filter-card,
.archivecha-table-card {
    border: 1px solid #dbe7f6;
    border-radius: 12px;
    box-shadow: none;
}

.archivecha-filter-card {
    margin-bottom: 16px;
}

.archivecha-filter-form {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 8px;
}

.archivecha-filter-form ::v-deep .el-form-item {
    margin-right: 0;
    margin-bottom: 0;
}

.archivecha-filter-form ::v-deep .el-form-item__label {
    padding-right: 10px;
    color: #16375b;
    font-weight: 700;
}

.archivecha-filter-form ::v-deep .el-input,
.archivecha-filter-form ::v-deep .el-select {
    width: 220px;
}

.archivecha-filter-form__submit {
    margin-left: auto;
}

.archivecha-table-card__toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 12px;
}

.archivecha-table-card__summary {
    color: #445976;
    line-height: 1.7;
}

.archivecha-table-wrap {
    overflow-x: auto;
}

.archivecha-table ::v-deep .el-table__header-wrapper th {
    background: #f8fbff;
    color: #15365d;
    font-weight: 700;
}

.archivecha-table ::v-deep td,
.archivecha-table ::v-deep th {
    padding: 10px 0;
}

.archivecha-pagination {
    display: flex;
    justify-content: flex-end;
    padding-top: 16px;
}

.archivecha-dialog ::v-deep .el-dialog {
    border-radius: 12px;
}

.archivecha-dialog ::v-deep .el-dialog__body {
    padding: 18px 22px 16px;
}

.archivecha-dialog__body {
    max-height: 76vh;
    overflow-y: auto;
}

.archivecha-detail-form ::v-deep .el-form-item {
    margin-bottom: 10px;
}

.archivecha-detail-form ::v-deep .el-input.is-disabled .el-input__inner,
.archivecha-detail-form ::v-deep .el-textarea.is-disabled .el-textarea__inner {
    color: #6d7d93;
    background: #f4f7fb;
    border-color: #dbe4f1;
}

.archivecha-section-title {
    margin: 10px 0 0;
    padding: 9px 12px;
    border: 1px solid #dbe4f1;
    background: #f7f9fc;
    color: #2b4363;
    font-weight: 600;
}

.archivecha-detail-table ::v-deep th {
    background: #fbfcfe;
}

.archivecha-preview {
    width: 132px;
    height: 74px;
    margin: 0 auto;
    border: 1px solid #d7dee8;
    border-radius: 2px;
    background-size: cover;
    background-position: center;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.38);
}

.archivecha-preview--mist {
    background-image:
        linear-gradient(180deg, rgba(255, 255, 255, 0.45), rgba(0, 0, 0, 0.05)),
        radial-gradient(circle at 20% 38%, rgba(87, 82, 63, 0.36) 0, rgba(87, 82, 63, 0.36) 9%, transparent 10%),
        linear-gradient(135deg, #efe7d9 0%, #e2ddce 36%, #cfc6b2 100%);
}

.archivecha-preview--mountain {
    background-image:
        linear-gradient(180deg, rgba(255, 255, 255, 0.35), rgba(0, 0, 0, 0.08)),
        linear-gradient(160deg, transparent 0 48%, rgba(74, 70, 59, 0.55) 48% 54%, transparent 54%),
        linear-gradient(180deg, #e9e4d7 0%, #dcd7ca 42%, #8a8377 100%);
}

.archivecha-preview--river {
    background-image:
        linear-gradient(180deg, rgba(255, 255, 255, 0.24), rgba(0, 0, 0, 0.12)),
        linear-gradient(155deg, transparent 0 46%, rgba(60, 72, 81, 0.68) 46% 60%, transparent 60%),
        linear-gradient(180deg, #d7dde1 0%, #bfc8d1 38%, #6c7d8e 100%);
}

.archivecha-preview--ink {
    background-image:
        linear-gradient(180deg, rgba(255, 255, 255, 0.3), rgba(0, 0, 0, 0.1)),
        linear-gradient(160deg, transparent 0 42%, rgba(49, 49, 49, 0.65) 42% 59%, transparent 59%),
        linear-gradient(180deg, #e7e7e3 0%, #d2d4d1 46%, #7b8287 100%);
}

.archivecha-preview--forest {
    background-image:
        linear-gradient(180deg, rgba(255, 255, 255, 0.2), rgba(0, 0, 0, 0.14)),
        linear-gradient(165deg, transparent 0 44%, rgba(57, 72, 51, 0.68) 44% 63%, transparent 63%),
        linear-gradient(180deg, #dbddd3 0%, #bcc2b0 42%, #546255 100%);
}

.archivecha-preview--gold {
    background-image:
        linear-gradient(180deg, rgba(255, 255, 255, 0.22), rgba(0, 0, 0, 0.14)),
        linear-gradient(160deg, transparent 0 48%, rgba(119, 93, 42, 0.72) 48% 60%, transparent 60%),
        linear-gradient(180deg, #ead9ab 0%, #d1b26f 46%, #775d2a 100%);
}

.archivecha-file-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 18px 0 8px;
}

.archivecha-file-header__line {
    flex: 1;
    height: 1px;
    background: #d8e3f0;
}

.archivecha-file-header__text {
    color: #17365d;
    font-weight: 600;
    white-space: nowrap;
}

.archivecha-file-actions {
    display: flex;
    justify-content: center;
    gap: 8px;
}

.archivecha-dialog__footer {
    text-align: right;
}

@media (max-width: 1280px) {
    .archivecha-filter-form__submit {
        margin-left: 0;
    }
}

@media (max-width: 900px) {

    .archivecha-filter-form ::v-deep .el-input,
    .archivecha-filter-form ::v-deep .el-select {
        width: 180px;
    }
}
</style>