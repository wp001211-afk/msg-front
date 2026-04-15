<template>
    <div class="storage-page">

        <el-card shadow="never" class="list-card">
            <div class="toolbar">
                <div class="toolbar-left">
                    <el-button size="small" @click="handleAction('create')">新增</el-button>
                    <el-button size="small" @click="handleAction('view')">查看</el-button>
                    <el-button size="small" @click="handleAction('edit')">修改</el-button>
                    <el-button size="small" @click="handleAction('delete')">删除</el-button>
                </div>
                <div class="toolbar-right">
                    <el-form :inline="true" :model="filters" size="small" class="inline-filter-form">
                        <el-form-item label="类型">
                            <el-select v-model="filters.type" placeholder="请选择" style="width: 150px" clearable>
                                <el-option label="调用" value="调用" />
                                <el-option label="修复" value="修复" />
                            </el-select>
                        </el-form-item>
                        <el-form-item>
                            <el-button type="primary" @click="onSearch">查询</el-button>
                        </el-form-item>
                    </el-form>
                </div>
            </div>

            <el-table :data="pagedRows"  size="small" class="storage-table"
                @selection-change="handleSelectionChange" height="calc(100vh - 240px)">
                <el-table-column type="selection" width="45" align="center" fixed="left" />
                <el-table-column type="index" label="序" width="50" align="center" fixed="left" />
                <el-table-column prop="number" label="出库单号" min-width="170" fixed="left" />
                <el-table-column prop="type" label="类型" width="70" align="center" />
                <el-table-column prop="transferOrg" label="移交单位" min-width="120" />
                <el-table-column prop="transferPerson" label="移交人" width="100" />
                <el-table-column prop="receiveDept" label="接收部门" min-width="120" />
                <el-table-column prop="receiveOrg" label="接收单位" min-width="120" />
                <el-table-column prop="receivePerson" label="接收人" width="100" />
                <el-table-column prop="reason" label="出库原因" min-width="260" show-overflow-tooltip />
                <el-table-column prop="outDate" label="出库时间" width="100" align="center" />
                <el-table-column prop="inDate" label="预计入库时间" width="110" align="center" />
                <el-table-column prop="remark" label="调用/修复" min-width="200" show-overflow-tooltip />
                <el-table-column prop="status" label="状态" width="80" align="center" fixed="right" />
            </el-table>

            <div class="pagination-bar">
                <el-pagination background layout="sizes, total, prev, pager, next, jumper"
                    :current-page="pagination.page" :page-size="pagination.pageSize" :page-sizes="[20, 50, 100]"
                    :total="filteredRows.length" @size-change="handleSizeChange" @current-change="handlePageChange" />
            </div>
        </el-card>

        <!-- 主表单弹框: 出库申请 -->
        <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="1300px" top="4vh"
            :close-on-click-modal="false" class="apply-dialog parent-dialog">
            <div class="dialog-content">
                <div class="dialog-top-actions" v-if="dialogMode !== 'view'">
                    <el-button type="primary" plain size="small" @click="callDialogVisible = true">调用出库</el-button>
                    <el-button type="primary" plain size="small"
                        @click="restorationDialogVisible = true">修复出库</el-button>
                </div>

                <el-form :model="dialogForm" label-width="100px" size="small" class="detail-form">
                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="出库单号">
                                <el-input v-model="dialogForm.number" placeholder="系统自动生成" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="移交单位">
                                <el-input v-model="dialogForm.transferOrg" placeholder="请输入移交单位" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="移交人">
                                <el-input v-model="dialogForm.transferPerson" placeholder="请输入移交人" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="接收部门">
                                <el-input v-model="dialogForm.receiveDept" placeholder="请输入接收部门" />
                            </el-form-item>
                        </el-col>
                    </el-row>
                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="接收人">
                                <el-input v-model="dialogForm.receivePerson" placeholder="请输入接收人" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="出库时间">
                                <el-date-picker v-model="dialogForm.outDate" type="date" placeholder="请选择出库时间"
                                    style="width: 100%" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="预计入库时间">
                                <el-date-picker v-model="dialogForm.inDate" type="date" placeholder="请选择预计入库时间"
                                    style="width: 100%" />
                            </el-form-item>
                        </el-col>
                    </el-row>
                    <el-row :gutter="24">
                        <el-col :span="24">
                            <el-form-item label="出库原因">
                                <el-input v-model="dialogForm.reason" placeholder="请输入出库原因" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="24">
                            <el-form-item label="备注">
                                <el-input v-model="dialogForm.remark" placeholder="请输入备注" />
                            </el-form-item>
                        </el-col>
                    </el-row>
                </el-form>

                <div class="sub-table-header-block">出库单明细</div>
                <el-table :data="dialogDetails"  size="small" class="detail-table" empty-text="暂无数据"
                    max-height="250">
                    <el-table-column type="selection" width="45" align="center" />
                    <el-table-column type="index" label="序" width="50" align="center" />
                    <el-table-column prop="name" label="藏品名称" min-width="150" />
                    <el-table-column prop="year" label="创作年代" width="100" />
                    <el-table-column prop="size" label="尺寸" min-width="120" />
                    <el-table-column prop="quantity" label="实际数量" width="80" align="center" />
                    <el-table-column prop="code" label="藏品登记号" width="100" />
                    <el-table-column prop="form" label="形态形制" width="90" />
                    <el-table-column label="图片" width="80" align="center">
                        <template slot="header">图片 <el-checkbox checked disabled /></template>
                        <template slot-scope="{ row }">
                            <div v-if="row.hasImg" class="mock-img-box"></div>
                        </template>
                    </el-table-column>
                    <el-table-column prop="statusNote" label="现状备注" min-width="100" />
                    <el-table-column prop="storageArea" label="库存区域" min-width="100" />
                </el-table>

                <div class="sub-table-toolbar upload-toolbar">
                    <el-button size="mini" type="primary" plain icon="el-icon-printer">打印藏品出库交接表</el-button>
                    <el-button size="mini" type="primary" plain icon="el-icon-upload2">上传藏品出库交接表</el-button>
                </div>
                <el-table :data="[]"  size="small" empty-text="暂无数据">
                    <el-table-column type="index" label="序" width="50" align="center" />
                    <el-table-column prop="type" label="类型说明" width="120" />
                    <el-table-column prop="name" label="文件名称" min-width="200" />
                    <el-table-column prop="ext" label="后缀名" width="80" align="center" />
                    <el-table-column prop="size" label="大小" width="80" align="center" />
                    <el-table-column prop="note" label="备注" min-width="100" />
                    <el-table-column label="操作" width="80" align="center" />
                </el-table>

                <div class="sub-table-toolbar upload-toolbar mt-16">
                    <el-button size="mini" type="primary" plain icon="el-icon-printer">打印重要藏品交接现状描述表</el-button>
                    <el-button size="mini" type="primary" plain icon="el-icon-upload2">上传重要藏品交接现状描述表</el-button>
                </div>
                <el-table :data="[]"  size="small" empty-text="暂无数据">
                    <el-table-column type="index" label="序" width="50" align="center" />
                    <el-table-column prop="type" label="类型说明" width="120" />
                    <el-table-column prop="name" label="文件名称" min-width="200" />
                    <el-table-column prop="ext" label="后缀名" width="80" align="center" />
                    <el-table-column prop="size" label="大小" width="80" align="center" />
                    <el-table-column prop="note" label="备注" min-width="100" />
                    <el-table-column label="操作" width="80" align="center" />
                </el-table>
            </div>

            <div slot="footer" class="dialog-footer">
                <el-button size="small" @click="dialogVisible = false">取消</el-button>
                <el-button v-if="dialogMode !== 'view'" type="primary" size="small" @click="handleSave">保存</el-button>
            </div>
        </el-dialog>

        <!-- 弹框: 藏品调用单 -->
        <el-dialog title="藏品调用单" :visible.sync="callDialogVisible" width="1200px" append-to-body class="nested-dialog">
            <div class="nested-dialog-filters">
                <el-input placeholder="请输入关键字" size="small" style="width: 150px">
                    <template slot="prepend">单号</template>
                </el-input>
                <div class="filter-group">
                    <span class="filter-label">馆内外调用</span>
                    <el-select value="" placeholder="请选择" size="small" style="width: 120px"></el-select>
                </div>
                <el-input placeholder="请输入关键字" size="small" style="width: 150px">
                    <template slot="prepend">调用人</template>
                </el-input>
                <el-button type="primary" size="small" plain>查询</el-button>
            </div>
            <el-table :data="mockCallMaster"  size="small" highlight-current-row style="margin-bottom:10px"
                @current-change="val => callMasterSelected = val">
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="number" label="单号" width="150" />
                <el-table-column prop="inOut" label="馆内外" width="70" />
                <el-table-column prop="org" label="调用单位" width="100" />
                <el-table-column prop="person" label="调用人" width="80" />
                <el-table-column prop="dept" label="调用部门" width="100" />
                <el-table-column prop="operator" label="经办人" width="80" />
                <el-table-column prop="reason" label="调用原因" min-width="120" show-overflow-tooltip />
                <el-table-column prop="date" label="调用时间" width="100" />
                <el-table-column prop="inDate" label="预计入库时间" width="100" />
            </el-table>

            <div class="splitter-title"><i class="el-icon-document"></i> 清单详情</div>
            <el-table :data="mockCallDetails"  size="small" empty-text="暂无数据">
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="name" label="藏品名称" min-width="120" />
                <el-table-column prop="category1" label="类别一级" width="90" />
                <el-table-column prop="category2" label="类别二级" width="90" />
                <el-table-column prop="category3" label="类别三级" width="90" />
                <el-table-column prop="year" label="创作年代" width="90" />
                <el-table-column prop="material" label="质地" width="70" />
                <el-table-column prop="size" label="尺寸" min-width="120" />
                <el-table-column prop="quantity" label="实际数量" width="80" />
                <el-table-column prop="code" label="藏品登记号" width="100" />
                <el-table-column prop="author" label="作者" width="80" />
                <el-table-column prop="form" label="形态形制" width="90" />
                <el-table-column label="图片" width="80" align="center">
                    <template slot="header">图片 <el-checkbox checked disabled /></template>
                    <template>
                        <div class="mock-img-box mock-img-box--blue"></div>
                    </template>
                </el-table-column>
            </el-table>
            <div slot="footer">
                <el-button size="small" @click="callDialogVisible = false">取消</el-button>
                <el-button type="primary" size="small" @click="confirmCall">确定</el-button>
            </div>
        </el-dialog>

        <!-- 弹框: 藏品修复单 -->
        <el-dialog title="藏品修复单" :visible.sync="restorationDialogVisible" width="1200px" append-to-body
            class="nested-dialog">
            <div class="nested-dialog-filters">
                <el-input placeholder="请输入关键字" size="small" style="width: 160px">
                    <template slot="prepend">单号</template>
                </el-input>
                <div class="filter-group">
                    <span class="filter-label">库管员</span>
                    <el-select value="本人" size="small" style="width: 120px"></el-select>
                </div>
                <el-button type="primary" size="small" plain>查询</el-button>
            </div>
            <el-table :data="mockRestorationMaster"  size="small" highlight-current-row style="margin-bottom:10px"
                @current-change="val => restMasterSelected = val">
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="projectName" label="项目名称" min-width="120" />
                <el-table-column prop="projectCode" label="项目编号" width="120" />
                <el-table-column prop="applicant" label="项目申请人" width="100" />
                <el-table-column prop="name" label="藏品名称" min-width="120" />
                <el-table-column prop="code" label="藏品编号" width="100" />
                <el-table-column prop="category1" label="类别一级" width="90" />
                <el-table-column prop="category2" label="类别二级" width="90" />
                <el-table-column prop="category3" label="类别三级" width="90" />
                <el-table-column prop="material" label="质地" width="70" />
                <el-table-column prop="size" label="尺寸" min-width="120" />
                <el-table-column prop="form" label="形态形制" width="90" />
                <el-table-column prop="reason" label="修复原因" min-width="120" show-overflow-tooltip />
            </el-table>

            <div class="splitter-title"><i class="el-icon-picture-outline"></i> 藏品详情</div>
            <el-table :data="[{}]"  size="small" empty-text="暂无数据">
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column label="图片位置" min-width="150" align="center" />
                <el-table-column label="图片编号" min-width="150" align="center" />
                <el-table-column label="图片" min-width="150" align="center" />
            </el-table>
            <div slot="footer">
                <el-button size="small" @click="restorationDialogVisible = false">取消</el-button>
                <el-button type="primary" size="small" @click="confirmRestoration">确定</el-button>
            </div>
        </el-dialog>

    </div>
</template>

<script>
export default {
    name: "StorageOutbound",
    data() {
        return {
            filters: { type: "" },
            pagination: { page: 1, pageSize: 20 },
            rows: [
                { id: 1, number: "ZJMSGCK20260309002", type: "调用", transferOrg: "浙江美术馆", transferPerson: "张黛儿", receiveDept: "", receiveOrg: "刘海粟美术馆", receivePerson: "张黛儿", reason: "刘海粟与颜文樑艺术大展调用", outDate: "2026-03-11", inDate: "2026-05-10", remark: "藏品4件", status: "已完成" },
                { id: 2, number: "ZJMSGCK20260309001", type: "调用", transferOrg: "浙江美术馆", transferPerson: "张黛儿", receiveDept: "", receiveOrg: "浙江文学院", receivePerson: "张黛儿", reason: "永恒的黄金时代...", outDate: "2026-01-12", inDate: "2026-04-16", remark: "6件", status: "已完成" },
                { id: 3, number: "ZJMSGCK20260206001", type: "调用", transferOrg: "浙江美术馆", transferPerson: "张黛儿", receiveDept: "", receiveOrg: "杭州国画院", receivePerson: "张黛儿", reason: "满堂春色...", outDate: "2026-02-08", inDate: "2026-03-03", remark: "1件", status: "已完成" },
                { id: 4, number: "ZJMSGCK20260126001", type: "调用", transferOrg: "浙江美术馆", transferPerson: "张黛儿", receiveDept: "展览部", receiveOrg: "浙江美术馆", receivePerson: "任书路", reason: "潮明之境展调用", outDate: "", inDate: "2026-07-31", remark: "", status: "新增" }
            ],
            selectedRows: [],

            // Create Dialog
            dialogVisible: false,
            dialogMode: "create",
            dialogTitle: "出库申请",
            dialogForm: {
                number: "",
                transferOrg: "",
                transferPerson: "",
                receiveDept: "",
                receivePerson: "",
                outDate: "",
                inDate: "",
                reason: "",
                remark: ""
            },
            dialogDetails: [], // Outbound detail list

            // Call Dialog
            callDialogVisible: false,
            callMasterSelected: null,
            mockCallMaster: [
                { number: "DY20260515001", inOut: "馆外", org: "国家博物院", person: "张黛儿", dept: "公教部", operator: "系统员", reason: "外部联合展览", date: "2026-05-10", inDate: "2026-07-01" }
            ],
            mockCallDetails: [
                { name: "中国画尺八杭州认祖图", category1: "绘画", category2: "国画", category3: "人物", year: "清", material: "纸本", size: "32x200", quantity: 1, code: "1", author: "金松", form: "托片", hasImg: true },
                { name: "中国画爽秋", category1: "绘画", category2: "国画", category3: "人物", year: "现代", material: "纸本", size: "175x141", quantity: 1, code: "3", author: "叶必武", form: "镜片", hasImg: true }
            ],

            // Restoration Dialog
            restorationDialogVisible: false,
            restMasterSelected: null,
            mockRestorationMaster: [
                { projectName: "纸本基础修复2期", projectCode: "XF-2026-003", applicant: "李明", name: "清代书法卷轴", code: "S-5510", category1: "书法", category2: "明清卷轴", category3: "", material: "纸本", size: "100x50", form: "立轴", reason: "受潮发霉" }
            ]
        };
    },
    computed: {
        filteredRows() {
            return this.rows.filter(row => {
                return !this.filters.type || row.type === this.filters.type;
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
        handleAction(action) {
            if (action === 'delete') {
                if (this.selectedRows.length === 0) {
                    this.$message.warning("请至少选择一条记录进行删除");
                    return;
                }
                this.$confirm("将永久删除这些出库库表数据, 是否继续?", "提示", {
                    confirmButtonText: "确定",
                    cancelButtonText: "取消",
                    type: "warning"
                }).then(() => {
                    const ids = this.selectedRows.map(r => r.id);
                    this.rows = this.rows.filter(r => !ids.includes(r.id));
                    this.$message.success("删除成功");
                }).catch(() => { });
                return;
            }

            if (action === 'view' || action === 'edit') {
                if (this.selectedRows.length !== 1) {
                    this.$message.warning("请选择单条记录进行操作");
                    return;
                }
                this.dialogMode = action;
                this.dialogTitle = action === 'view' ? '查看出库申请' : '修改出库申请';
                const record = this.selectedRows[0];
                this.dialogForm = Object.assign({
                    number: "", transferOrg: "", transferPerson: "", receiveDept: "", receivePerson: "", outDate: "", inDate: "", reason: "", remark: ""
                }, record);

                // Mock detailed data to populate the sub-table upon view/edit
                this.dialogDetails = [
                    { name: "模拟加载关联藏品", year: "清", size: "32x200", quantity: 1, code: "MOCK01", form: "托片", hasImg: true, statusNote: "", storageArea: "A1区" }
                ];
                this.dialogVisible = true;
                return;
            }

            if (action === 'create') {
                this.dialogMode = 'create';
                this.dialogTitle = "出库申请";
                this.dialogForm = {
                    number: `AUTO${String(Date.now()).slice(-6)}`,
                    transferOrg: "", transferPerson: "", receiveDept: "", receivePerson: "", outDate: "", inDate: "", reason: "", remark: ""
                };
                this.dialogDetails = [];
                this.dialogVisible = true;
            }
        },
        handleSave() {
            this.dialogVisible = false;
            this.$message.success("保存成功");
        },
        confirmCall() {
            // 确定后把清单详情的数据内容反显在第二张图片的出入库明细下面的藏品列表
            if (this.mockCallDetails.length > 0) {
                this.dialogDetails = this.mockCallDetails.map(item => ({
                    ...item,
                    statusNote: "",
                    storageArea: ""
                }));
                this.$message.success("调用单内容已关联");
            }
            this.callDialogVisible = false;
        },
        confirmRestoration() {
            // 确定后把藏品列表的数据内容反显在第二张图片的出入库明细下面的藏品列表 (Master Selected)
            if (!this.restMasterSelected) {
                // If nothing selected, just mock it mapping the whole top table
                this.dialogDetails = this.mockRestorationMaster.map(item => ({
                    name: item.name,
                    year: "未知",
                    size: item.size,
                    quantity: 1,
                    code: item.code,
                    form: item.form,
                    hasImg: true,
                    statusNote: "",
                    storageArea: ""
                }));
            } else {
                const item = this.restMasterSelected;
                this.dialogDetails = [{
                    name: item.name,
                    year: "未知",
                    size: item.size,
                    quantity: 1,
                    code: item.code,
                    form: item.form,
                    hasImg: true,
                    statusNote: "",
                    storageArea: ""
                }];
            }
            this.$message.success("修复单内容已关联");
            this.restorationDialogVisible = false;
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
    padding: 10px 0;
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

/* Parent Dialog */
.parent-dialog ::v-deep .el-dialog__body {
    padding: 16px 24px;
    max-height: 75vh;
    overflow-y: auto;
}

.dialog-top-actions {
    margin-bottom: 20px;
    display: flex;
    gap: 12px;
}

.detail-form ::v-deep .el-form-item {
    margin-bottom: 14px;
}

.sub-table-header-block {
    margin: 16px 0 10px 0;
    padding: 8px 12px;
    background: #f7f9fc;
    border: 1px solid #e6ebf5;
    border-bottom: none;
    font-weight: 600;
    color: #333;
}

.detail-table ::v-deep th {
    background: #fdfdfe;
}

.upload-toolbar {
    margin-top: 10px;
    margin-bottom: 6px;
    display: flex;
    gap: 8px;
}

.mt-16 {
    margin-top: 16px;
}

.mock-img-box {
    width: 40px;
    height: 28px;
    background: #f0f2f5;
    border: 1px solid #d9d9d9;
    border-radius: 2px;
    margin: 0 auto;
}

.mock-img-box--blue {
    background: #e6f7ff;
    border-color: #91d5ff;
}

/* Nested Dialog */
.nested-dialog-filters {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
}

.filter-group {
    display: flex;
    align-items: center;
}

.filter-label {
    font-size: 13px;
    color: #606266;
    margin-right: 8px;
}

.splitter-title {
    margin: 16px 0 10px 0;
    font-weight: 600;
    color: #333;
    display: flex;
    align-items: center;
    gap: 6px;
    justify-content: center;
    border-top: 1px solid #eee;
    padding-top: 16px;
}
</style>