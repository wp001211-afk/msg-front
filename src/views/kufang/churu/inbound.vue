<template>
    <div class="inbound-page">
        <el-card class="inbound-filter-card" shadow="never">
            <el-form :inline="true" :model="filters" class="inbound-filter-form" @submit.native.prevent>
                <el-form-item label="单号">
                    <el-input v-model.trim="filters.number" clearable placeholder="单号 / 关键字"
                        @keyup.enter.native="handleSearch" />
                </el-form-item>

                <el-form-item label="类型">
                    <el-select v-model="filters.type" clearable placeholder="类型">
                        <el-option v-for="item in typeOptions" :key="item" :label="item" :value="item" />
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

                <el-form-item class="inbound-filter-form__submit">
                    <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <el-card class="inbound-table-card" shadow="never">
            <div class="inbound-table-card__toolbar">
                <div class="inbound-table-card__summary">
                    当前总共 {{ filteredRows.length }} 条记录，可直接新增、查看并维护藏品入库信息。
                </div>
                <el-button type="primary" icon="el-icon-plus" @click="openCreateDialog">新增</el-button>
            </div>

            <div class="inbound-table-wrap">
                <el-table :data="pagedRows" class="inbound-table" style="height: calc(100vh - 352px)"
                    empty-text="暂无藏品入库记录">
                    <el-table-column label="序号" type="index" width="70" align="center" fixed="left" />
                    <el-table-column prop="number" label="入库单号" min-width="160" show-overflow-tooltip />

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
                    <el-table-column prop="reason" label="入库原因" min-width="220" show-overflow-tooltip />
                    <el-table-column prop="manager" label="库房管理员" width="120" align="center" />
                    <el-table-column prop="inDate" label="入库时间" width="120" align="center" />

                    <el-table-column label="状态" width="110" align="center">
                        <template slot-scope="scope">
                            <el-tag :type="statusTagType(scope.row.status)" effect="plain">
                                {{ scope.row.status || "--" }}
                            </el-tag>
                        </template>
                    </el-table-column>

                    <el-table-column label="操作" width="160" align="center" fixed="right">
                        <template slot-scope="scope">
                            <div class="inbound-table-actions">
                                <el-button size="mini" type="primary" @click="openViewDialog(scope.row)">查看</el-button>
                                <el-button size="mini" type="danger" plain
                                    @click="handleDelete(scope.row)">删除</el-button>
                            </div>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <div class="inbound-pagination">
                <el-pagination :current-page="pagination.page" :page-size="pagination.pageSize" :page-sizes="pageSizes"
                    :total="filteredRows.length" background layout="total, sizes, prev, pager, next, jumper"
                    @current-change="handlePageChange" @size-change="handleSizeChange" />
            </div>
        </el-card>

        <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="1300px" top="4vh"
            :close-on-click-modal="false" class="apply-dialog parent-dialog">
            <div class="dialog-content">
                <div class="dialog-top-actions">
                    <el-button type="primary" plain size="small" @click="callDialogVisible = true">调用入库</el-button>
                    <el-button type="primary" plain size="small"
                        @click="restorationDialogVisible = true">修复入库</el-button>
                </div>

                <el-form :model="dialogForm" label-width="100px" size="small" class="detail-form">
                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="入库单号">
                                <el-input v-model="dialogForm.number" disabled placeholder="系统自动生成" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="类型">
                                <el-input v-model="dialogForm.type" disabled placeholder="请先选择关联业务" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="移交单位">
                                <el-input v-model.trim="dialogForm.transferOrg" placeholder="请输入移交单位" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="移交人">
                                <el-input v-model.trim="dialogForm.transferPerson" placeholder="请输入移交人" />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="接收部门">
                                <el-input v-model.trim="dialogForm.receiveDept" placeholder="请输入接收部门" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="接收单位">
                                <el-input v-model.trim="dialogForm.receiveOrg" placeholder="请输入接收单位" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="接收人">
                                <el-input v-model.trim="dialogForm.receivePerson" placeholder="请输入接收人" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="入库时间">
                                <el-date-picker v-model="dialogForm.inDate" type="date" value-format="yyyy-MM-dd"
                                    placeholder="请选择入库时间" style="width: 100%" />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="24">
                        <el-col :span="18">
                            <el-form-item label="入库原因">
                                <el-input v-model.trim="dialogForm.reason" placeholder="请输入入库原因" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="库房管理员">
                                <el-input v-model.trim="dialogForm.manager" placeholder="请输入库房管理员" />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-form-item label="备注">
                        <el-input v-model.trim="dialogForm.remark" placeholder="请输入备注" />
                    </el-form-item>
                </el-form>

                <div class="sub-table-header-block">入库单明细</div>
                <el-table :data="dialogDetails" size="small" class="detail-table" empty-text="暂无数据" max-height="250">
                    <el-table-column type="selection" width="45" align="center" />
                    <el-table-column type="index" label="序" width="50" align="center" />
                    <el-table-column prop="name" label="藏品名称" min-width="150" />
                    <el-table-column prop="year" label="创作年代" width="100" />
                    <el-table-column prop="size" label="尺寸" min-width="160" />
                    <el-table-column prop="quantity" label="实际数量" width="80" align="center" />
                    <el-table-column prop="code" label="藏品登记号" width="110" />
                    <el-table-column prop="form" label="形态形制" width="100" />
                    <el-table-column label="图片" width="80" align="center">
                        <template slot="header">
                            图片 <el-checkbox checked disabled />
                        </template>
                        <template slot-scope="{ row }">
                            <div v-if="row.hasImg" class="mock-img-box"></div>
                        </template>
                    </el-table-column>
                    <el-table-column prop="statusNote" label="现状备注" min-width="120" />
                    <el-table-column prop="storageArea" label="库存区域" min-width="100" />
                </el-table>

                <div class="sub-table-toolbar upload-toolbar">
                    <el-button size="mini" type="primary" plain icon="el-icon-printer">打印藏品入库交接表</el-button>
                    <el-button size="mini" type="primary" plain icon="el-icon-upload2">上传藏品入库交接表</el-button>
                </div>
                <el-table :data="dialogTransferFiles" size="small" empty-text="暂无数据">
                    <el-table-column type="index" label="序" width="50" align="center" />
                    <el-table-column prop="type" label="类型说明" width="120" />
                    <el-table-column prop="name" label="文件名称" min-width="220" />
                    <el-table-column prop="ext" label="后缀名" width="80" align="center" />
                    <el-table-column prop="size" label="大小" width="80" align="center" />
                    <el-table-column prop="note" label="备注" min-width="120" />
                    <el-table-column label="操作" width="80" align="center" />
                </el-table>

                <div class="sub-table-toolbar upload-toolbar mt-16">
                    <el-button size="mini" type="primary" plain icon="el-icon-printer">打印藏品现状描述表</el-button>
                    <el-button size="mini" type="primary" plain icon="el-icon-upload2">上传藏品现状描述表</el-button>
                </div>
                <el-table :data="dialogConditionFiles" size="small" empty-text="暂无数据">
                    <el-table-column type="index" label="序" width="50" align="center" />
                    <el-table-column prop="type" label="类型说明" width="120" />
                    <el-table-column prop="name" label="文件名称" min-width="220" />
                    <el-table-column prop="ext" label="后缀名" width="80" align="center" />
                    <el-table-column prop="size" label="大小" width="80" align="center" />
                    <el-table-column prop="note" label="备注" min-width="120" />
                    <el-table-column label="操作" width="80" align="center" />
                </el-table>
            </div>

            <div slot="footer" class="dialog-footer">
                <el-button size="small" @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" size="small" @click="handleSave">保存</el-button>
            </div>
        </el-dialog>

        <el-dialog title="藏品调用单" :visible.sync="callDialogVisible" width="1200px" append-to-body class="nested-dialog">
            <div class="nested-dialog-filters">
                <el-input v-model.trim="callFilters.number" placeholder="请输入关键字" size="small" style="width: 150px">
                    <template slot="prepend">单号</template>
                </el-input>
                <div class="filter-group">
                    <span class="filter-label">馆内/外</span>
                    <el-select v-model="callFilters.inOut" placeholder="请选择" size="small" style="width: 120px"
                        clearable>
                        <el-option label="馆内" value="馆内" />
                        <el-option label="馆外" value="馆外" />
                    </el-select>
                </div>
                <el-input v-model.trim="callFilters.person" placeholder="请输入关键字" size="small" style="width: 150px">
                    <template slot="prepend">调用人</template>
                </el-input>
                <el-button type="primary" size="small" plain @click="handleCallSearch">查询</el-button>
            </div>

            <el-table ref="callMasterTable" v-loading="callListLoading" :data="filteredCallMaster" size="small"
                highlight-current-row style="margin-bottom: 10px"
                @current-change="val => (callMasterSelected = val)">
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="number" label="单号" width="150" />
                <el-table-column prop="inOut" label="馆内/外" width="80" />
                <el-table-column prop="org" label="调用单位" width="120" />
                <el-table-column prop="person" label="调用人" width="90" />
                <el-table-column prop="dept" label="调用部门" width="100" />
                <el-table-column prop="operator" label="经办人" width="90" />
                <el-table-column prop="reason" label="调用原因" min-width="140" show-overflow-tooltip />
                <el-table-column prop="date" label="调用时间" width="110" />
                <el-table-column prop="inDate" label="预计入库时间" width="120" />
            </el-table>

            <div class="splitter-title"><i class="el-icon-document"></i> 清单详情</div>
            <el-table v-loading="callDetailLoading" :data="mockCallDetails" size="small"
                empty-text="请先点击上方调用单行查看清单详情"
                @selection-change="val => (callDetailsSelected = val)">
                <el-table-column type="selection" width="45" align="center" />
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
                    <template slot="header">
                        图片 <el-checkbox checked disabled />
                    </template>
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

        <el-dialog title="藏品修复单" :visible.sync="restorationDialogVisible" width="1200px" append-to-body
            class="nested-dialog">
            <div class="nested-dialog-filters">
                <el-input v-model.trim="restorationFilters.number" placeholder="请输入关键字" size="small"
                    style="width: 160px">
                    <template slot="prepend">单号</template>
                </el-input>
                <div class="filter-group">
                    <span class="filter-label">库管员</span>
                    <el-select v-model="restorationFilters.manager" size="small" style="width: 120px" clearable>
                        <el-option label="本人" value="本人" />
                        <el-option label="张黛儿" value="张黛儿" />
                        <el-option label="吴佳宁" value="吴佳宁" />
                    </el-select>
                </div>
                <el-button type="primary" size="small" plain>查询</el-button>
            </div>

            <el-table :data="filteredRestorationMaster" size="small" highlight-current-row style="margin-bottom: 10px"
                @current-change="val => (restMasterSelected = val)">
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="projectName" label="项目名称" min-width="140" />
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
            <el-table :data="restorationDetailRows" size="small" empty-text="暂无数据">
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="position" label="图片位置" min-width="150" align="center" />
                <el-table-column prop="code" label="图片编号" min-width="150" align="center" />
                <el-table-column label="图片" min-width="150" align="center">
                    <template>
                        <div class="mock-img-box mock-img-box--blue"></div>
                    </template>
                </el-table-column>
            </el-table>

            <div slot="footer">
                <el-button size="small" @click="restorationDialogVisible = false">取消</el-button>
                <el-button type="primary" size="small" @click="confirmRestoration">确定</el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script>
import { collectionCallDetail, collectionCallList, inventoryDetail } from "@/api/yewu/sumapi";

function createDialogForm() {
    return {
        id: null,
        number: "",
        type: "",
        transferOrg: "",
        transferPerson: "",
        receiveDept: "",
        receiveOrg: "",
        receivePerson: "",
        manager: "",
        inDate: "",
        reason: "",
        remark: "",
        status: "新增"
    };
}

function createBaseRows() {
    return [
        {
            id: 1,
            number: "ZJMSGRK20260309002",
            type: "调用",
            transferOrg: "刘海粟美术馆",
            transferPerson: "陆亦瑾",
            receiveDept: "典藏部",
            receiveOrg: "浙江美术馆",
            receivePerson: "张黛儿",
            manager: "张黛儿",
            inDate: "2026-05-10",
            reason: "刘海粟与颜文樑艺术大展调用归还",
            remark: "藏品 4 件",
            status: "已完成",
            details: [
                {
                    name: "中国画《杭城认祖图》",
                    year: "清",
                    size: "32 x 200",
                    quantity: 1,
                    code: "2663",
                    form: "托片",
                    hasImg: true,
                    statusNote: "整体状态稳定",
                    storageArea: "A1 区"
                }
            ],
            transferFiles: [
                {
                    type: "交接表",
                    name: "刘海粟美术馆归还交接单.pdf",
                    ext: "pdf",
                    size: "1.2MB",
                    note: "已盖章"
                }
            ],
            conditionFiles: [
                {
                    type: "现状描述",
                    name: "杭城认祖图归还现状表.docx",
                    ext: "docx",
                    size: "268KB",
                    note: "含签字页"
                }
            ]
        },
        {
            id: 2,
            number: "ZJMSGRK20260309001",
            type: "调用",
            transferOrg: "浙江文学院",
            transferPerson: "任书路",
            receiveDept: "典藏部",
            receiveOrg: "浙江美术馆",
            receivePerson: "张黛儿",
            manager: "吴佳宁",
            inDate: "2026-04-16",
            reason: "永恒的黄金时代文学展调用归还",
            remark: "藏品 6 件",
            status: "已完成",
            details: [
                {
                    name: "中国画《爱秋》",
                    year: "现代",
                    size: "175 x 141",
                    quantity: 1,
                    code: "5493",
                    form: "镜片",
                    hasImg: true,
                    statusNote: "画芯平整",
                    storageArea: "B2 区"
                }
            ]
        },
        {
            id: 3,
            number: "ZJMSGRK20260206001",
            type: "修复",
            transferOrg: "馆内修复工作室",
            transferPerson: "李明",
            receiveDept: "典藏部",
            receiveOrg: "浙江美术馆",
            receivePerson: "吴佳宁",
            manager: "吴佳宁",
            inDate: "2026-03-03",
            reason: "纸本文物修复完成后入库",
            remark: "修复项目 1 件",
            status: "审批中",
            details: [
                {
                    name: "清代书法卷轴",
                    year: "清",
                    size: "100 x 50",
                    quantity: 1,
                    code: "S-5510",
                    form: "立轴",
                    hasImg: true,
                    statusNote: "修复完成",
                    storageArea: "修复暂存区"
                }
            ]
        },
        {
            id: 4,
            number: "ZJMSGRK20260126001",
            type: "调用",
            transferOrg: "浙江美术馆展览部",
            transferPerson: "任书路",
            receiveDept: "典藏部",
            receiveOrg: "浙江美术馆",
            receivePerson: "张黛儿",
            manager: "张黛儿",
            inDate: "2026-07-31",
            reason: "透明之境展览撤展入库",
            remark: "",
            status: "新增",
            details: []
        }
    ];
}

function normalizeCallListRows(rows) {
    return (rows || []).map((item) => {
        const requestType = item.requestType || "inside";
        return {
            ...item,
            id: item.id || item.key || item.recordNo,
            recordNo: item.recordNo || item.number || "",
            number: item.recordNo || item.number || "",
            requestType,
            inOut: requestType === "outside" ? "馆外" : "馆内",
            org: item.callingUnit || item.org || "",
            person: item.caller || item.person || "",
            dept: item.department || item.dept || "",
            operator: item.handler || item.operator || "",
            reason: item.reason || "",
            date: item.callTime || item.date || "",
            inDate: item.expectedInTime || item.inDate || "",
            inventoryName: item.selectedInventoryName || item.inventoryName || "",
            selectedInventoryId: item.selectedInventoryId || ""
        };
    });
}

function normalizeInventoryDetailRows(source) {
    let rows = [];
    if (Array.isArray(source)) {
        rows = source;
    } else if (source && Array.isArray(source.itemList)) {
        rows = source.itemList;
    }

    return rows.map((item) => {
        const detail = item.collectionDetail || item.item || item;
        return {
            ...detail,
            key: detail.key || detail.id || item.collectionDetailId || item.id,
            id: detail.id || item.collectionDetailId || item.id,
            name: detail.name || detail.collectionName || "",
            category1: detail.category1 || detail.categoryLevel1 || "",
            category2: detail.category2 || detail.categoryLevel2 || "",
            category3: detail.category3 || detail.categoryLevel3 || "",
            year: detail.creationYear || detail.year || "",
            material: detail.material || "",
            size: detail.size || "",
            quantity:
                detail.actualCount ||
                detail.quantity ||
                detail.count ||
                item.actualCount ||
                item.quantity ||
                item.count ||
                1,
            code:
                detail.registerNo ||
                detail.collectionCode ||
                detail.displayCode ||
                detail.display_code ||
                detail.code ||
                "",
            author: detail.author || "",
            form: detail.form || "",
            storageStatus: detail.storageStatus || "",
            storageArea: detail.storageArea || detail.storageOrg || ""
        };
    });
}

function mapCallInventoryToInboundDetail(row) {
    return {
        name: row.name || "",
        year: row.year || "",
        size: row.size || "",
        quantity: row.quantity || 1,
        code: row.code || "",
        form: row.form || "",
        hasImg: true,
        statusNote: row.storageStatus || "",
        storageArea: row.storageArea || ""
    };
}

function formatDialogDate(value) {
    if (!value) {
        return "";
    }
    return String(value).slice(0, 10);
}

export default {
    name: "StorageInbound",
    data() {
        return {
            typeOptions: ["调用", "修复"],
            statusOptions: ["新增", "审批中", "已完成", "已归档"],
            pageSizes: [20, 50, 100],
            filters: {
                number: "",
                type: "",
                status: "",
                receiveOrg: ""
            },
            pagination: {
                page: 1,
                pageSize: 20
            },
            rows: createBaseRows(),
            dialogVisible: false,
            dialogTitle: "入库申请",
            dialogForm: createDialogForm(),
            dialogDetails: [],
            dialogTransferFiles: [],
            dialogConditionFiles: [],
            callDialogVisible: false,
            callListLoading: false,
            callDetailLoading: false,
            callMasterSelected: null,
            callSelectedDetailData: null,
            callDetailsSelected: [],
            callFilters: {
                number: "",
                inOut: "",
                person: ""
            },
            mockCallMaster: [],
            mockCallDetails: [],
            callDetailCacheMap: {},
            callInventoryDetailCacheMap: {},
            restorationDialogVisible: false,
            restMasterSelected: null,
            restorationFilters: {
                number: "",
                manager: ""
            },
            mockRestorationMaster: [
                {
                    projectName: "纸本文物修复二期",
                    projectCode: "XF-2026-003",
                    applicant: "李明",
                    name: "清代书法卷轴",
                    code: "S-5510",
                    category1: "书法",
                    category2: "明清卷轴",
                    category3: "",
                    material: "纸本",
                    size: "100 x 50",
                    form: "立轴",
                    reason: "受潮发霉",
                    inDate: "2026-03-03"
                }
            ]
        };
    },
    watch: {
        callDialogVisible(val) {
            if (val) {
                this.handleCallDialogOpen();
            } else {
                this.handleCallDialogClosed();
            }
        },
        callMasterSelected(row) {
            if (!this.callDialogVisible) {
                return;
            }
            this.handleCurrentCallChange(row);
        }
    },
    computed: {
        filteredRows() {
            return this.rows.filter((row) => {
                const keyword = this.filters.number;
                const matchType = !this.filters.type || row.type === this.filters.type;
                const matchStatus = !this.filters.status || row.status === this.filters.status;
                const matchReceiveOrg =
                    !this.filters.receiveOrg || String(row.receiveOrg || "").includes(this.filters.receiveOrg);
                const matchKeyword =
                    !keyword ||
                    [row.number, row.transferOrg, row.receiveOrg, row.reason].some((item) =>
                        String(item || "").includes(keyword)
                    );
                return matchType && matchStatus && matchReceiveOrg && matchKeyword;
            });
        },
        pagedRows() {
            const start = (this.pagination.page - 1) * this.pagination.pageSize;
            return this.filteredRows.slice(start, start + this.pagination.pageSize);
        },
        filteredCallMaster() {
            return this.mockCallMaster.filter((row) => {
                const matchNumber =
                    !this.callFilters.number ||
                    [row.number, row.org, row.reason, row.inventoryName].some((item) =>
                        String(item || "").includes(this.callFilters.number)
                    );
                const matchInOut = !this.callFilters.inOut || row.inOut === this.callFilters.inOut;
                const matchPerson =
                    !this.callFilters.person ||
                    [row.person, row.operator].some((item) => String(item || "").includes(this.callFilters.person));
                return matchNumber && matchInOut && matchPerson;
            });
        },
        filteredRestorationMaster() {
            return this.mockRestorationMaster.filter((row) => {
                const matchNumber =
                    !this.restorationFilters.number ||
                    [row.projectCode, row.projectName, row.code].some((item) =>
                        String(item || "").includes(this.restorationFilters.number)
                    );
                const matchManager =
                    !this.restorationFilters.manager ||
                    this.restorationFilters.manager === "本人" ||
                    ["张黛儿", "吴佳宁"].includes(this.restorationFilters.manager);
                return matchNumber && matchManager;
            });
        },
        restorationDetailRows() {
            const source = this.restMasterSelected || this.mockRestorationMaster[0];
            if (!source) {
                return [];
            }
            return [
                {
                    position: "正面",
                    code: source.code + "-001"
                },
                {
                    position: "局部",
                    code: source.code + "-002"
                }
            ];
        }
    },
    methods: {
        createDialogForm,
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
        typeTagType(type) {
            return {
                调用: "primary",
                修复: "warning"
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
        buildDialogDetails(record) {
            if (record && Array.isArray(record.details) && record.details.length) {
                return record.details.map((item) => ({ ...item }));
            }
            return [
                {
                    name: "模拟加载关联藏品",
                    year: "未知",
                    size: "32 x 200",
                    quantity: 1,
                    code: "MOCK01",
                    form: "托片",
                    hasImg: true,
                    statusNote: "",
                    storageArea: "A1 区"
                }
            ];
        },
        buildAutoNumber() {
            return "ZJMSGRK2026" + String(Date.now()).slice(-6);
        },
        openCreateDialog() {
            this.dialogTitle = "入库申请";
            this.dialogForm = {
                ...this.createDialogForm(),
                // number: this.buildAutoNumber()
                number: ""
            };
            this.dialogDetails = [];
            this.dialogTransferFiles = [];
            this.dialogConditionFiles = [];
            this.callMasterSelected = null;
            this.callSelectedDetailData = null;
            this.callDetailsSelected = [];
            this.mockCallDetails = [];
            this.restMasterSelected = null;
            this.dialogVisible = true;
        },
        openViewDialog(record) {
            this.dialogTitle = "查看/修改入库申请";
            this.dialogForm = Object.assign(this.createDialogForm(), record);
            this.dialogDetails = this.buildDialogDetails(record);
            this.dialogTransferFiles = Array.isArray(record.transferFiles)
                ? record.transferFiles.map((item) => ({ ...item }))
                : [];
            this.dialogConditionFiles = Array.isArray(record.conditionFiles)
                ? record.conditionFiles.map((item) => ({ ...item }))
                : [];
            this.callMasterSelected = null;
            this.callSelectedDetailData = null;
            this.callDetailsSelected = [];
            this.mockCallDetails = [];
            this.restMasterSelected = null;
            this.dialogVisible = true;
        },
        async handleDelete(record) {
            try {
                await this.$confirm("确定删除该条入库记录吗？", "提示", {
                    confirmButtonText: "确定",
                    cancelButtonText: "取消",
                    type: "warning"
                });
                this.rows = this.rows.filter((item) => item.id !== record.id);
                this.$message.success("删除成功");
            } catch (error) { }
        },
        handleSave() {
            const payload = {
                ...this.dialogForm,
                id: this.dialogForm.id || Date.now(),
                type: this.dialogForm.type || "调用",
                status: this.dialogForm.status || "新增",
                details: this.dialogDetails.map((item) => ({ ...item })),
                transferFiles: this.dialogTransferFiles.map((item) => ({ ...item })),
                conditionFiles: this.dialogConditionFiles.map((item) => ({ ...item }))
            };

            const exists = this.rows.some((item) => item.id === payload.id);
            if (exists) {
                this.rows = this.rows.map((item) => (item.id === payload.id ? payload : item));
            } else {
                this.rows = [payload].concat(this.rows);
            }
            this.dialogVisible = false;
            this.$message.success("保存成功");
        },
        getCallRecordKey(row) {
            return String((row && (row.id || row.recordNo || row.number)) || "");
        },
        async fetchCallMasterList() {
            this.callListLoading = true;
            try {
                const res = await collectionCallList({
                    pageNum: 1,
                    pageSize: 9999
                });
                this.mockCallMaster = normalizeCallListRows((res && res.rows) || []);
            } catch (error) {
                this.mockCallMaster = [];
                this.$message.error("调用归档列表加载失败");
            } finally {
                this.callListLoading = false;
            }
        },
        async handleCallDialogOpen() {
            this.callFilters = {
                number: "",
                inOut: "",
                person: ""
            };
            this.callMasterSelected = null;
            this.callSelectedDetailData = null;
            this.callDetailsSelected = [];
            this.mockCallDetails = [];
            this.callDetailCacheMap = {};
            this.callInventoryDetailCacheMap = {};
            await this.fetchCallMasterList();
        },
        handleCallDialogClosed() {
            this.callMasterSelected = null;
            this.callSelectedDetailData = null;
            this.callDetailsSelected = [];
            this.mockCallDetails = [];
            this.callDetailLoading = false;
            if (this.$refs.callMasterTable) {
                this.$refs.callMasterTable.setCurrentRow();
            }
        },
        handleCallSearch() {
            const selectedKey = this.getCallRecordKey(this.callMasterSelected);
            const exists = this.filteredCallMaster.some((item) => this.getCallRecordKey(item) === selectedKey);
            if (!exists) {
                this.callMasterSelected = null;
                this.callSelectedDetailData = null;
                this.callDetailsSelected = [];
                this.mockCallDetails = [];
                if (this.$refs.callMasterTable) {
                    this.$refs.callMasterTable.setCurrentRow();
                }
            }
        },
        async loadCallInventoryDetailRows(listId) {
            if (!listId) {
                return [];
            }

            const cacheKey = String(listId);
            if (this.callInventoryDetailCacheMap[cacheKey]) {
                return this.callInventoryDetailCacheMap[cacheKey].map((item) => ({ ...item }));
            }

            const res = await inventoryDetail({ id: listId });
            const rows = normalizeInventoryDetailRows((res && res.data) || res || {});
            this.$set(this.callInventoryDetailCacheMap, cacheKey, rows);
            return rows.map((item) => ({ ...item }));
        },
        async handleCurrentCallChange(row) {
            if (!row) {
                this.callSelectedDetailData = null;
                this.callDetailsSelected = [];
                this.mockCallDetails = [];
                return;
            }

            const cacheKey = this.getCallRecordKey(row);
            const cached = this.callDetailCacheMap[cacheKey];
            if (cached) {
                this.callSelectedDetailData = { ...cached.formData };
                this.mockCallDetails = cached.detailRows.map((item) => ({ ...item }));
                this.callDetailsSelected = [];
                return;
            }

            this.callDetailLoading = true;
            try {
                const res = await collectionCallDetail({
                    id: row.id || undefined,
                    recordNo: row.recordNo || row.number || undefined
                });
                const data = (res && res.data) || {};
                const selectedInventoryId = data.selectedInventoryId || row.selectedInventoryId || "";
                const detailRows = selectedInventoryId ? await this.loadCallInventoryDetailRows(selectedInventoryId) : [];
                this.$set(this.callDetailCacheMap, cacheKey, {
                    formData: { ...data },
                    detailRows: detailRows.map((item) => ({ ...item }))
                });
                this.callSelectedDetailData = { ...data };
                this.mockCallDetails = detailRows.map((item) => ({ ...item }));
                this.callDetailsSelected = [];
            } catch (error) {
                this.callSelectedDetailData = null;
                this.callDetailsSelected = [];
                this.mockCallDetails = [];
                this.$message.error("调用详情加载失败");
            } finally {
                this.callDetailLoading = false;
            }
        },
        async confirmCall() {
            const master = this.callMasterSelected || this.filteredCallMaster[0];
            if (!master) {
                this.$message.warning("请选择一条调用单");
                return;
            }

            if (!this.callSelectedDetailData || !this.mockCallDetails.length) {
                await this.handleCurrentCallChange(master);
            }

            if (!this.mockCallDetails.length) {
                this.$message.warning("当前调用单未获取到调用清单详情");
                return;
            }

            const detailData = this.callSelectedDetailData || {};
            const selectedDetails = this.callDetailsSelected.length ? this.callDetailsSelected : this.mockCallDetails;

            this.dialogForm.type = "调用";
            this.dialogForm.transferOrg = detailData.callingUnit || master.org || "";
            this.dialogForm.transferPerson = detailData.caller || master.person || "";
            this.dialogForm.receiveDept = this.dialogForm.receiveDept || master.dept || "典藏部";
            this.dialogForm.receiveOrg = "浙江美术馆";
            this.dialogForm.receivePerson = detailData.handler || master.operator || this.dialogForm.receivePerson || "";
            this.dialogForm.manager = detailData.handler || master.operator || this.dialogForm.manager || "";
            this.dialogForm.inDate = formatDialogDate(detailData.expectedInTime || master.inDate);
            this.dialogForm.reason = detailData.reason || master.reason || "";
            this.dialogForm.remark = detailData.remarks || this.dialogForm.remark || "";
            this.dialogDetails = selectedDetails.map(mapCallInventoryToInboundDetail);
            this.$message.success("调用单内容已关联");
            this.callDialogVisible = false;
        },
        confirmRestoration() {
            const item = this.restMasterSelected || this.filteredRestorationMaster[0];
            if (!item) {
                this.$message.warning("请选择一条修复单");
                return;
            }

            this.dialogForm.type = "修复";
            this.dialogForm.transferOrg = "馆内修复工作室";
            this.dialogForm.transferPerson = item.applicant;
            this.dialogForm.receiveDept = "典藏部";
            this.dialogForm.receiveOrg = "浙江美术馆";
            this.dialogForm.receivePerson = "吴佳宁";
            this.dialogForm.manager = "吴佳宁";
            this.dialogForm.inDate = item.inDate;
            this.dialogForm.reason = item.reason;
            this.dialogDetails = [
                {
                    name: item.name,
                    year: "未知",
                    size: item.size,
                    quantity: 1,
                    code: item.code,
                    form: item.form,
                    hasImg: true,
                    statusNote: "修复完成",
                    storageArea: "修复暂存区"
                }
            ];
            this.$message.success("修复单内容已关联");
            this.restorationDialogVisible = false;
        }
    }
};
</script>

<style scoped>
.inbound-page {
    padding: 16px;
    background: #eef4fb;
    min-height: 100%;
}

.inbound-filter-card,
.inbound-table-card {
    border: 1px solid #dbe7f6;
    border-radius: 12px;
    box-shadow: none;
}

.inbound-filter-card {
    margin-bottom: 16px;
}

.inbound-filter-form {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 8px;
}

.inbound-filter-form ::v-deep .el-form-item {
    margin-right: 0;
    margin-bottom: 0;
}

.inbound-filter-form ::v-deep .el-form-item__label {
    padding-right: 10px;
    color: #16375b;
    font-weight: 700;
}

.inbound-filter-form ::v-deep .el-input,
.inbound-filter-form ::v-deep .el-select {
    width: 220px;
}

.inbound-filter-form__submit {
    margin-left: auto;
}

.inbound-table-card__toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 12px;
}

.inbound-table-card__summary {
    flex: 1;
    min-width: 320px;
    color: #445976;
    line-height: 1.7;
}

.inbound-table-wrap {
    overflow-x: auto;
}

.inbound-table ::v-deep .el-table__header-wrapper th {
    background: #f8fbff;
    color: #15365d;
    font-weight: 700;
}

.inbound-table ::v-deep td,
.inbound-table ::v-deep th {
    padding: 10px 0;
}

.inbound-table-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

.inbound-pagination {
    display: flex;
    justify-content: flex-end;
    padding-top: 16px;
}

.parent-dialog ::v-deep .el-dialog {
    border-radius: 12px;
}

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

.dialog-footer {
    text-align: right;
}

.nested-dialog-filters {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
    flex-wrap: wrap;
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

@media (max-width: 1280px) {
    .inbound-filter-form__submit {
        margin-left: 0;
    }
}

@media (max-width: 900px) {
    .inbound-table-card__summary {
        min-width: 100%;
    }

    .inbound-table-actions {
        flex-direction: column;
    }
}
</style>
