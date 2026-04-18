<template>
    <div class="restoration-apply-page">
        <el-card class="restoration-filter-card" shadow="never">
            <el-form :inline="true" :model="filters" class="restoration-filter-form" @submit.native.prevent>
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

                <el-form-item class="restoration-filter-form__submit">
                    <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <el-card class="restoration-table-card" shadow="never">
            <div class="restoration-table-card__toolbar">
                <div class="restoration-table-card__summary">
                    当前总共 {{ filteredRows.length }} 条记录，可直接新增、查看并维护藏品修复申请信息。
                </div>
                <div class="restoration-table-card__actions">
                    <el-button plain @click="handleInboundApply">入库申请</el-button>
                    <el-button type="primary" icon="el-icon-plus" @click="openCreateDialog">出库申请</el-button>
                </div>
            </div>

            <div class="restoration-table-wrap">
                <el-table ref="listTable" :data="pagedRows" class="restoration-table"
                    style="height: calc(100vh - 352px)" empty-text="暂无藏品修复申请" highlight-current-row
                    @current-change="handleCurrentRowChange" @row-click="handleRowClick">
                    <el-table-column label="序号" align="center" fixed="left" type="index">
                    </el-table-column>

                    <el-table-column prop="number" label="单号" min-width="160" show-overflow-tooltip />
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
                    <el-table-column prop="code" label="藏品编号" width="100" align="center" />
                    <el-table-column prop="currentNode" label="当前节点" min-width="180" show-overflow-tooltip />
                    <el-table-column prop="manager" label="库房管理员" width="100" show-overflow-tooltip />

                    <el-table-column label="状态" width="110" align="center">
                        <template slot-scope="scope">
                            <el-tag :type="statusTagType(scope.row.status)" effect="plain">
                                {{ scope.row.status || "--" }}
                            </el-tag>
                        </template>
                    </el-table-column>

                    <el-table-column label="操作" width="160" align="center" fixed="right">
                        <template slot-scope="scope">
                            <div class="restoration-table-actions">
                                <el-button size="mini" type="primary" @click="openViewDialog(scope.row)">查看</el-button>
                                <el-button size="mini" type="danger" plain @click="removeRow(scope.row)">删除</el-button>
                            </div>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <div class="restoration-pagination">
                <el-pagination :current-page="pagination.page" :page-size="pagination.pageSize"
                    :page-sizes="[20, 50, 100]" :total="filteredRows.length" background
                    layout="total, sizes, prev, pager, next, jumper" @current-change="handlePageChange"
                    @size-change="handleSizeChange" />
            </div>
        </el-card>

        <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="1100px" top="5vh"
            :close-on-click-modal="false" class="apply-dialog" @closed="resetDialogState">
            <div class="dialog-content">
                <el-steps :active="dialogMode === 'view' ? 1 : 0" class="dialog-steps" align-center
                    finish-status="success">
                    <el-step title="组建修复档案" />
                    <el-step title="审批流程" />
                    <el-step title="通知库房管理员" />
                </el-steps>

                <el-form :model="dialogForm" label-width="100px" size="small" class="detail-form">
                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="项目名称">
                                <el-input v-model.trim="dialogForm.projectName" :disabled="isDialogReadonly"
                                    placeholder="请输入项目名称" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="单据单号">
                                <el-input v-model="dialogForm.number" disabled placeholder="电脑自动生成" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="项目申请人">
                                <el-input v-model.trim="dialogForm.applicant" :disabled="isDialogReadonly"
                                    placeholder="请输入项目申请人" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="出入库">
                                <el-select v-model="dialogForm.direction" style="width: 100%" disabled>
                                    <el-option v-for="item in directionOptions" :key="item" :label="item"
                                        :value="item" />
                                </el-select>
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="藏品名称">
                                <el-input :value="dialogForm.name" disabled placeholder="根据藏品编号自动带出" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="藏品编号">
                                <el-input :value="dialogForm.code" placeholder="请选择藏品编号" readonly
                                    suffix-icon="el-icon-search" class="clickable-input"
                                    @click.native="handleCollectionInputClick" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="类别一级">
                                <el-input :value="dialogForm.category1" disabled placeholder="根据藏品编号自动带出" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="类别二级">
                                <el-input :value="dialogForm.category2" disabled placeholder="根据藏品编号自动带出" />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="类别三级">
                                <el-input :value="dialogForm.category3" disabled placeholder="根据藏品编号自动带出" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="质地">
                                <el-input :value="dialogForm.material" disabled placeholder="根据藏品编号自动带出" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="尺寸">
                                <el-input :value="dialogForm.size" disabled placeholder="根据藏品编号自动带出" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="形态形制">
                                <el-input :value="dialogForm.form" disabled placeholder="根据藏品编号自动带出" />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="24">
                        <el-col :span="24">
                            <el-form-item label="修复原因">
                                <el-input v-model.trim="dialogForm.reason" :disabled="isDialogReadonly"
                                    placeholder="请输入修复原因" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="24">
                            <el-form-item label="修复方案">
                                <el-input v-model.trim="dialogForm.plan" :disabled="isDialogReadonly"
                                    placeholder="请输入修复方案" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="24">
                            <el-form-item label="备注">
                                <el-input v-model.trim="dialogForm.remark" :disabled="isDialogReadonly"
                                    placeholder="请输入备注" />
                            </el-form-item>
                        </el-col>
                    </el-row>
                </el-form>

                <div class="sub-table-section">
                    <div class="sub-table-toolbar">
                        <el-button size="mini" plain icon="el-icon-plus" :disabled="isDialogReadonly"
                            class="sub-table-toolbar__primary">
                            上传藏品现状全图/局部图
                        </el-button>
                        <el-button size="mini" plain :disabled="isDialogReadonly"
                            class="sub-table-toolbar__danger">删除</el-button>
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
                        <el-button size="mini" type="primary" plain icon="el-icon-upload2"
                            :disabled="isDialogReadonly">上传附件</el-button>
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
                <el-button size="small" @click="dialogVisible = false">{{ isDialogReadonly ? "关闭" : "取消" }}</el-button>
                <el-button v-if="!isDialogReadonly" type="primary" size="small" @click="handleNextStep">下一步</el-button>
            </div>
        </el-dialog>

        <el-dialog title="藏品" :visible.sync="collectionDialogVisible" width="1200px" top="4vh" append-to-body
            :close-on-click-modal="false" class="collection-dialog">
            <div class="collection-dialog-content">
                <div class="search-bar">
                    <el-input v-model.trim="collectionSearchQuery" placeholder="藏品登记号 / 名称" size="small"
                        style="width: 240px">
                        <el-button slot="append" icon="el-icon-search"></el-button>
                    </el-input>
                </div>
                <el-table :data="filteredCollections" border size="small" height="500px" highlight-current-row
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
                        :page-sizes="[20, 50, 100]" :total="filteredCollections.length" background />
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
const statusOptions = ["新增", "待审批", "审批中", "已完成", "已归档"];
const directionOptions = ["出库", "入库"];
const managerOptions = ["张颖儿", "吴佳齐", "姚可人", "赵辰"];

const mockCollectionData = [
    {
        name: "金城中国画《认祖图》",
        category1: "绘画",
        category2: "中国画含水墨画",
        category3: "人物",
        material: "纸本",
        size: "画心：长 32 厘米；宽 200 厘米",
        quantity: 1,
        code: "1",
        author: "金城",
        form: "托片",
        thumbTone: "gold"
    },
    {
        name: "叶浅予中国画《秋》",
        category1: "绘画",
        category2: "中国画含水墨画",
        category3: "人物",
        material: "纸本",
        size: "画心：长 175 厘米；宽 141 厘米",
        quantity: 1,
        code: "3",
        author: "叶浅予",
        form: "镜片",
        thumbTone: "forest"
    },
    {
        name: "邓先先中国画《春》",
        category1: "绘画",
        category2: "中国画含水墨画",
        category3: "人物",
        material: "纸本",
        size: "画心：长 37 厘米；宽 32 厘米",
        quantity: 1,
        code: "4(4_1)",
        author: "邓先先",
        form: "托片",
        thumbTone: "jade"
    },
    {
        name: "周青中国画《山林》",
        category1: "绘画",
        category2: "中国画含水墨画",
        category3: "花鸟",
        material: "纸本",
        size: "画心：长 199 厘米；宽 66 厘米",
        quantity: 1,
        code: "6",
        author: "周青",
        form: "镜片",
        thumbTone: "ink"
    }
];

function buildCurrentNode(status, direction) {
    if (status === "新增") {
        return direction === "入库" ? "等待补充入库申请材料" : "等待提交修复档案";
    }
    if (status === "待审批") {
        return "等待馆部审批修复申请";
    }
    if (status === "审批中") {
        return "等待审批流程确认";
    }
    if (status === "已完成") {
        return direction === "出库" ? "等待生成入库申请" : "等待通知库房完成回库";
    }
    if (status === "已归档") {
        return "已完成归档";
    }
    return "待处理";
}

function buildImageRows(code) {
    if (!code) {
        return [];
    }
    return [
        {
            position: "全图",
            code: code + "-A"
        }
    ];
}

function buildAttachmentRows(direction) {
    return [
        {
            name: direction === "入库" ? "入库交接说明.docx" : "修复申请说明.docx",
            ext: "docx",
            size: "128KB"
        }
    ];
}

function createDialogForm(direction, number) {
    return {
        projectName: "",
        number: number || "",
        applicant: "测试人员1",
        direction: direction || "出库",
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
    };
}

function createBaseRows() {
    return [
        {
            key: "cr-1",
            number: "ZJMSGXF20250415001",
            projectName: "纸本人物修复项目",
            applicant: "测试人员1",
            direction: "出库",
            name: "池沙鸿中国画《浙南古山道》",
            code: "2",
            category1: "绘画",
            category2: "中国画含水墨画",
            category3: "人物",
            material: "纸本",
            size: "画心：长 191 厘米；宽 180 厘米",
            status: "待审批",
            manager: "张颖儿",
            inboundLinked: false
        },
        {
            key: "cr-2",
            number: "ZJMSGXF20250412002",
            projectName: "卷轴稳定性修复",
            applicant: "黄松涛",
            direction: "入库",
            name: "流动美术馆馆藏书法作品",
            code: "4",
            category1: "书法",
            category2: "纸本",
            category3: "轴",
            material: "纸本",
            size: "纵 148 厘米；横 52 厘米",
            status: "审批中",
            manager: "吴佳齐",
            inboundLinked: true
        },
        {
            key: "cr-3",
            number: "ZJMSGXF20250408003",
            projectName: "绢本设色加固修复",
            applicant: "陈峰",
            direction: "出库",
            name: "人物图册页",
            code: "7",
            category1: "绘画",
            category2: "中国画含水墨画",
            category3: "人物",
            material: "绢本",
            size: "画心：长 88 厘米；宽 42 厘米",
            status: "已完成",
            manager: "姚可人",
            inboundLinked: false
        },
        {
            key: "cr-4",
            number: "ZJMSGXF20250328001",
            projectName: "立轴回库整理项目",
            applicant: "赵辰",
            direction: "入库",
            name: "山水立轴",
            code: "12",
            category1: "绘画",
            category2: "中国画含水墨画",
            category3: "山水",
            material: "绢本",
            size: "画心：长 166 厘米；宽 64 厘米",
            status: "已归档",
            manager: "赵辰",
            inboundLinked: true
        }
    ].map((item, index) => ({
        ...item,
        manager: item.manager || managerOptions[index % managerOptions.length],
        currentNode: buildCurrentNode(item.status, item.direction),
        imagesData: buildImageRows(item.code),
        attachmentsData: buildAttachmentRows(item.direction)
    }));
}

export default {
    name: "StorageRestorationApply",
    data() {
        return {
            filters: {
                direction: "",
                status: "",
                number: "",
                applicant: ""
            },
            directionOptions,
            statusOptions,
            pagination: {
                page: 1,
                pageSize: 20
            },
            rows: createBaseRows(),
            currentRow: null,
            dialogVisible: false,
            dialogMode: "create",
            dialogSourceRowKey: "",
            dialogForm: createDialogForm("出库", ""),
            imagesData: [],
            attachmentsData: [],
            collectionDialogVisible: false,
            collectionSearchQuery: "",
            mockCollections: mockCollectionData,
            tempSelectedCollection: null
        };
    },
    computed: {
        filteredRows() {
            return this.rows.filter((row) => {
                const keyword = this.filters.number;
                const matchDirection = !this.filters.direction || row.direction === this.filters.direction;
                const matchStatus = !this.filters.status || row.status === this.filters.status;
                const matchApplicant = !this.filters.applicant || String(row.applicant || "").includes(this.filters.applicant);
                const matchKeyword = !keyword || [row.number, row.projectName, row.name, row.code].some((item) => String(item || "").includes(keyword));
                return matchDirection && matchStatus && matchApplicant && matchKeyword;
            });
        },
        pagedRows() {
            const start = (this.pagination.page - 1) * this.pagination.pageSize;
            return this.filteredRows.slice(start, start + this.pagination.pageSize);
        },
        dialogTitle() {
            if (this.dialogMode === "view") {
                return "查看修复申请";
            }
            if (this.dialogMode === "inbound") {
                return "入库申请";
            }
            return "出库申请";
        },
        isDialogReadonly() {
            return this.dialogMode === "view";
        },
        filteredCollections() {
            const keyword = this.collectionSearchQuery;
            if (!keyword) {
                return this.mockCollections;
            }
            return this.mockCollections.filter((item) => [item.name, item.code, item.author].some((field) => String(field || "").includes(keyword)));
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
        handleCurrentRowChange(row) {
            this.currentRow = row || null;
        },
        handleRowClick(row) {
            this.currentRow = row;
            if (this.$refs.listTable) {
                this.$refs.listTable.setCurrentRow(row);
            }
        },
        directionTagType(direction) {
            return direction === "入库" ? "success" : "primary";
        },
        statusTagType(status) {
            return {
                新增: "info",
                待审批: "warning",
                审批中: "",
                已完成: "success",
                已归档: "success"
            }[status] || "info";
        },
        buildNumber(direction) {
            const prefix = direction === "入库" ? "RK" : "CK";
            const serial = String(this.rows.length + 1).padStart(4, "0");
            return "ZJMSGXF" + prefix + "2026" + serial;
        },
        openCreateDialog() {
            this.dialogMode = "create";
            this.dialogSourceRowKey = "";
            this.dialogForm = createDialogForm("出库", this.buildNumber("出库"));
            this.imagesData = [];
            this.attachmentsData = [];
            this.dialogVisible = true;
        },
        handleInboundApply() {
            if (!this.currentRow) {
                this.$message.warning("请先点击一条已完成的出库记录后再生成入库申请");
                return;
            }
            if (this.currentRow.status !== "已完成" || this.currentRow.direction !== "出库") {
                this.$message.warning("仅支持从已完成的出库记录生成入库申请");
                return;
            }
            if (this.currentRow.inboundLinked) {
                this.$message.warning("当前记录已生成过入库申请");
                return;
            }
            this.dialogMode = "inbound";
            this.dialogSourceRowKey = this.currentRow.key;
            this.dialogForm = {
                ...createDialogForm("入库", this.buildNumber("入库")),
                projectName: this.currentRow.projectName,
                applicant: this.currentRow.applicant,
                name: this.currentRow.name,
                code: this.currentRow.code,
                category1: this.currentRow.category1,
                category2: this.currentRow.category2,
                category3: this.currentRow.category3,
                material: this.currentRow.material,
                size: this.currentRow.size,
                form: this.currentRow.form,
                reason: this.currentRow.reason || "",
                plan: this.currentRow.plan || "",
                remark: "由已完成的出库申请自动发起入库流程"
            };
            this.imagesData = (this.currentRow.imagesData || []).map((item) => ({ ...item }));
            this.attachmentsData = buildAttachmentRows("入库");
            this.dialogVisible = true;
        },
        openViewDialog(row) {
            this.currentRow = row;
            this.dialogMode = "view";
            this.dialogSourceRowKey = row.key;
            this.dialogForm = {
                projectName: row.projectName,
                number: row.number,
                applicant: row.applicant,
                direction: row.direction,
                name: row.name,
                code: row.code,
                category1: row.category1,
                category2: row.category2,
                category3: row.category3,
                material: row.material,
                size: row.size,
                form: row.form || "",
                reason: row.reason || "",
                plan: row.plan || "",
                remark: row.remark || ""
            };
            this.imagesData = (row.imagesData || []).map((item) => ({ ...item }));
            this.attachmentsData = (row.attachmentsData || []).map((item) => ({ ...item }));
            this.dialogVisible = true;
        },
        handleNextStep() {
            if (!this.dialogForm.projectName) {
                this.$message.warning("请先填写项目名称");
                return;
            }
            if (!this.dialogForm.code) {
                this.$message.warning("请先选择藏品");
                return;
            }
            if (!this.dialogForm.reason) {
                this.$message.warning("请先填写修复原因");
                return;
            }

            const nextStatus = "待审批";
            const record = {
                key: this.dialogSourceRowKey || "cr-" + Date.now(),
                number: this.dialogForm.number,
                projectName: this.dialogForm.projectName,
                applicant: this.dialogForm.applicant,
                direction: this.dialogForm.direction,
                name: this.dialogForm.name,
                code: this.dialogForm.code,
                category1: this.dialogForm.category1,
                category2: this.dialogForm.category2,
                category3: this.dialogForm.category3,
                material: this.dialogForm.material,
                size: this.dialogForm.size,
                form: this.dialogForm.form,
                reason: this.dialogForm.reason,
                plan: this.dialogForm.plan,
                remark: this.dialogForm.remark,
                status: nextStatus,
                manager: this.currentRow && this.currentRow.manager ? this.currentRow.manager : managerOptions[0],
                currentNode: buildCurrentNode(nextStatus, this.dialogForm.direction),
                inboundLinked: this.dialogForm.direction === "入库",
                imagesData: this.imagesData.map((item) => ({ ...item })),
                attachmentsData: this.attachmentsData.map((item) => ({ ...item }))
            };

            this.rows = [record].concat(this.rows.filter((item) => item.key !== record.key));

            if (this.dialogMode === "inbound" && this.dialogSourceRowKey) {
                this.rows = this.rows.map((item) => item.key === this.dialogSourceRowKey
                    ? {
                        ...item,
                        inboundLinked: true,
                        currentNode: "已生成入库申请，等待后续回库"
                    }
                    : item);
            }

            this.$message.success(this.dialogMode === "inbound" ? "入库申请已生成并进入审批流程" : "修复申请已提交，已进入审批流程");
            this.dialogVisible = false;
            this.pagination.page = 1;
        },
        async removeRow(row) {
            try {
                await this.$confirm("确定删除该条修复申请吗？", "提示", {
                    type: "warning"
                });
                this.rows = this.rows.filter((item) => item.key !== row.key);
                if (this.currentRow && this.currentRow.key === row.key) {
                    this.currentRow = null;
                    if (this.$refs.listTable) {
                        this.$refs.listTable.setCurrentRow();
                    }
                }
                this.$message.success("删除成功");
            } catch (error) { }
        },
        resetDialogState() {
            this.dialogMode = "create";
            this.dialogSourceRowKey = "";
            this.dialogForm = createDialogForm("出库", "");
            this.imagesData = [];
            this.attachmentsData = [];
        },
        handleCollectionInputClick() {
            if (this.isDialogReadonly) {
                return;
            }
            this.tempSelectedCollection = null;
            this.collectionSearchQuery = "";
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
            this.imagesData = buildImageRows(item.code);
            this.collectionDialogVisible = false;
        }
    }
};
</script>

<style scoped>
.restoration-apply-page {
    padding: 16px;
    min-height: 100%;
    background: #eef4fb;
}

.restoration-filter-card,
.restoration-table-card {
    border: 1px solid #dbe7f6;
    border-radius: 12px;
    box-shadow: none;
}

.restoration-filter-card {
    margin-bottom: 16px;
}

.restoration-table-card {
    /* min-height: calc(100vh - 208px); */
}

.restoration-filter-form {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 8px;
}

.restoration-filter-form ::v-deep .el-form-item {
    margin-bottom: 0;
    margin-right: 0;
}

.restoration-filter-form ::v-deep .el-form-item__label {
    padding-right: 10px;
    color: #16375b;
    font-weight: 700;
}

.restoration-filter-form ::v-deep .el-input,
.restoration-filter-form ::v-deep .el-select {
    width: 220px;
}

.restoration-filter-form__submit {
    margin-left: auto;
}

.restoration-table-card__toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 12px;
}

.restoration-table-card__summary {
    flex: 1;
    min-width: 320px;
    color: #445976;
    line-height: 1.7;
}

.restoration-table-card__actions {
    display: flex;
    align-items: center;
    gap: 10px;
}

.restoration-table-wrap {
    overflow-x: auto;
}

.restoration-table {
    width: 100%;
}

.restoration-table ::v-deep .el-table__header-wrapper th {
    background: #f8fbff;
    color: #15365d;
    font-weight: 700;
}

.restoration-table ::v-deep td,
.restoration-table ::v-deep th {
    padding: 10px 0;
}

/* .restoration-table ::v-deep .current-row > td {
    background: #ccd5e6 !important;
  } */

.restoration-table-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

.restoration-pagination {
    display: flex;
    justify-content: flex-end;
    padding-top: 16px;
}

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

.sub-table-section ::v-deep th,
.collection-table ::v-deep th {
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
    background: #fff;
    padding: 0 12px;
}

.collection-table ::v-deep .el-table__row {
    cursor: pointer;
}

.collection-table ::v-deep .current-row td {
    background: #e6f0ff !important;
}

.pagination-bar {
    display: flex;
    justify-content: flex-end;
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

@media (max-width: 1280px) {
    .restoration-filter-form__submit {
        margin-left: 0;
    }
}

@media (max-width: 900px) {
    .restoration-table-card__summary {
        min-width: 100%;
    }

    .restoration-table-card__actions {
        width: 100%;
        justify-content: flex-end;
    }

    .restoration-table-actions {
        flex-direction: column;
    }
}
</style>