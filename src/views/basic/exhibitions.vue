<template>
    <div class="exhibitions-page">
        <div shadow="never" class="exhibitions-filter-card" style="padding-top: 10px;">
            <el-form :model="filters" class="exhibitions-filter-form" label-width="78px" @submit.native.prevent>
                <el-row :gutter="16" type="flex" align="middle" class="exhibitions-filter-row">
                    <el-col :xl="5" :lg="5" :md="12" :sm="12" :xs="24">
                        <el-form-item label="展览名称">
                            <el-input v-model.trim="filters.name" placeholder="展览名称" class="full-width" />
                        </el-form-item>
                    </el-col>

                    <el-col :xl="4" :lg="4" :md="12" :sm="12" :xs="24">
                        <el-form-item label="展览类型">
                            <el-select v-model="filters.type" clearable placeholder="展览类型" class="full-width">
                                <el-option v-for="item in exhibitionTypes" :key="item" :label="item" :value="item" />
                            </el-select>
                        </el-form-item>
                    </el-col>

                    <el-col :xl="4" :lg="4" :md="12" :sm="12" :xs="24">
                        <el-form-item label="开始时间">
                            <el-date-picker v-model="filters.startDate" type="date" value-format="yyyy-MM-dd"
                                placeholder="开始时间" class="full-width" />
                        </el-form-item>
                    </el-col>

                    <el-col :xl="4" :lg="4" :md="12" :sm="12" :xs="24">
                        <el-form-item label="结束时间">
                            <el-date-picker v-model="filters.endDate" type="date" value-format="yyyy-MM-dd"
                                placeholder="结束时间" class="full-width" />
                        </el-form-item>
                    </el-col>

                    <el-col :xl="4" :lg="4" :md="12" :sm="12" :xs="24" class="exhibitions-filter-actions-col" style="margin-right: 10px;">
                        <div class="exhibition-filter-actions">
                            <el-button type="primary" class="amber-action" @click="handleSearch">查询</el-button>
                            <el-button @click="resetFilters">重置</el-button>
                            <el-button type="primary" class="ocean-action" icon="el-icon-plus"
                                @click="openDialog()">新增</el-button>
                        </div>
                    </el-col>
                </el-row>
            </el-form>
        </div>

        <el-card shadow="never" class="exhibitions-table-card">
            <div class="exhibitions-table-wrap">
                <el-table :data="records" row-key="id" class="exhibitions-table" style="height: calc(100vh - 308px)"
                    empty-text="非常抱歉~没有符合条件的数据">
                    <el-table-column label="序号" width="84" align="center">
                        <template slot-scope="scope">
                            {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
                        </template>
                    </el-table-column>

                    <el-table-column prop="name" label="展览名称" min-width="180" show-overflow-tooltip />
                    <el-table-column prop="type" label="展览类型" min-width="140" show-overflow-tooltip />
                    <el-table-column prop="hallName" label="所在展厅" min-width="160" show-overflow-tooltip />

                    <el-table-column label="监测数据" min-width="180">
                        <template slot-scope="scope">
                            <span class="monitor-text">{{ scope.row.monitorData }}</span>
                        </template>
                    </el-table-column>

                    <el-table-column label="展览起止时间" min-width="220">
                        <template slot-scope="scope">
                            {{ formatPeriod(scope.row) }}
                        </template>
                    </el-table-column>

                    <el-table-column prop="subject" label="展览主题" min-width="180" show-overflow-tooltip />

                    <el-table-column label="操作" width="140" align="center">
                        <template slot-scope="scope">
                            <div class="table-actions">
                                <el-button type="text" class="action-link" @click="openDialog(scope.row)">编辑</el-button>
                                <el-button type="text" class="action-link action-link--danger"
                                    @click="removeRecord(scope.row.id)">删除</el-button>
                            </div>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <div class="exhibitions-pagination">
                <el-pagination :current-page="currentPage" :page-size="pageSize" :page-sizes="pageSizes"
                    :total="pageCount" background layout="total, prev, pager, next, sizes"
                    @current-change="handleCurrentChange" @size-change="handleSizeChange" />
            </div>
        </el-card>

        <el-dialog :visible.sync="dialogVisible" :title="editingId ? '编辑' : '新增'" width="1460px" top="18px"
            :close-on-click-modal="false" class="exhibitions-edit-modal" @closed="handleDialogClosed">
            <div class="exhibitions-form">
                <div class="exhibitions-form__body">
                    <el-form ref="exhibitionsForm" :model="form" :rules="formRules" label-width="138px"
                        class="exhibitions-detail-form">
                        <el-row :gutter="28">
                            <el-col :span="24">
                                <el-form-item label="展览名称" prop="name">
                                    <el-input v-model.trim="form.name" placeholder="此处为必填" />
                                </el-form-item>
                            </el-col>

                            <el-col :xl="8" :lg="8" :md="24">
                                <el-form-item label="展览类型" prop="type">
                                    <el-select v-model="form.type" placeholder="请选择展览类型" class="full-width">
                                        <el-option v-for="item in exhibitionTypes" :key="item" :label="item"
                                            :value="item" />
                                    </el-select>
                                </el-form-item>
                            </el-col>

                            <el-col :xl="16" :lg="16" :md="24">
                                <el-form-item label="展览起止时间" prop="startDate">
                                    <div class="range-pickers">
                                        <el-date-picker v-model="form.startDate" type="date" value-format="yyyy-MM-dd"
                                            placeholder="选择开始日期" class="range-pickers__field" />
                                        <span class="range-divider">—</span>
                                        <el-date-picker v-model="form.endDate" type="date" value-format="yyyy-MM-dd"
                                            :disabled="form.longTerm" placeholder="选择结束日期"
                                            class="range-pickers__field" />
                                        <el-checkbox v-model="form.longTerm">长期</el-checkbox>
                                    </div>
                                </el-form-item>
                            </el-col>

                            <el-col :span="24">
                                <el-form-item label="展览主题">
                                    <el-input v-model.trim="form.subject" />
                                </el-form-item>
                            </el-col>

                            <el-col :span="24">
                                <el-form-item label="展览简介">
                                    <el-input v-model.trim="form.summary" type="textarea" :rows="3" />
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="展览组织机构">
                                    <el-input v-model.trim="form.organizer" />
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="接展单位">
                                    <el-input v-model.trim="form.exhibitor" />
                                </el-form-item>
                            </el-col>

                            <el-col :span="24">
                                <el-form-item label="展览举办地点">
                                    <el-input v-model.trim="form.location" />
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="批准机构">
                                    <el-input v-model.trim="form.approvalOrg" />
                                </el-form-item>
                            </el-col>

                            <el-col :xl="12" :lg="12" :md="24">
                                <el-form-item label="批文号">
                                    <el-input v-model.trim="form.approvalNo" />
                                </el-form-item>
                            </el-col>

                            <el-col :span="24">
                                <el-form-item label="展览所在展厅" prop="hallId">
                                    <el-select v-model="form.hallId" placeholder="请选择展厅" class="full-width"
                                        @change="handleHallChange">
                                        <el-option v-for="hall in hallOptions" :key="hall.id" :label="hall.hallName"
                                            :value="hall.id" />
                                    </el-select>
                                </el-form-item>
                            </el-col>
                        </el-row>
                    </el-form>

                    <div class="detail-block">
                        <div class="detail-block__label">展柜列表:</div>
                        <el-table :data="currentHallCabinets" border size="small" row-key="id"
                            class="exhibitions-detail-table" :empty-text="form.hallId ? '暂无展柜信息' : '请选择展厅'">
                            <el-table-column prop="cabinetCode" label="展柜编号" min-width="160" show-overflow-tooltip />
                            <el-table-column prop="cabinetType" label="展柜类型" min-width="160" show-overflow-tooltip />
                            <el-table-column prop="collectionInfo" label="藏品信息" min-width="220" show-overflow-tooltip />
                            <el-table-column label="操作" width="100" align="center">
                                <template slot-scope="scope">
                                    <el-button type="text" class="action-link"
                                        @click="focusCabinet(scope.row)">定位</el-button>
                                </template>
                            </el-table-column>
                        </el-table>
                    </div>

                    <div class="detail-block">
                        <div class="detail-block__header">
                            <div class="detail-block__label">展览藏品:</div>
                            <div class="detail-block__actions">
                                <span v-if="currentSelectedInventoryName" class="detail-source">来源清单：{{ currentSelectedInventoryName }}</span>
                                <el-button size="small" @click="openListDialog">从清单选择</el-button>
                                <el-button type="text" class="download-link"
                                    @click="downloadCollections">下载当前展览藏品信息</el-button>
                            </div>
                        </div>
                        <el-table :data="displayCollectionRows" border size="small" row-key="id"
                            class="exhibitions-detail-table" :empty-text="displayCollectionEmptyText">
                            <el-table-column prop="hallName" label="展厅名称" min-width="120" show-overflow-tooltip />
                            <el-table-column prop="cabinetCode" label="展柜编号" min-width="120" show-overflow-tooltip />
                            <el-table-column prop="ownership" label="藏品归属" min-width="120" show-overflow-tooltip />
                            <el-table-column prop="collectionCode" label="藏品编号" min-width="160" show-overflow-tooltip />
                            <el-table-column prop="collectionName" label="藏品名称" min-width="180" show-overflow-tooltip />
                        </el-table>
                    </div>
                </div>

                <div class="exhibitions-form__footer">
                    <el-button type="primary" class="amber-action" @click="saveRecord">保存</el-button>
                    <el-button @click="closeDialog">取消</el-button>
                </div>
            </div>
        </el-dialog>

        <el-dialog
            title="藏品清单及明细"
            :visible.sync="listDialogVisible"
            width="1500px"
            top="4vh"
            :close-on-click-modal="false"
            append-to-body
            class="collection-list-dialog"
        >
            <div class="dialog-block">
                <div class="dialog-block__title">藏品清单</div>
                <el-table
                    ref="listTable"
                    v-loading="listLoading"
                    :data="listPageRows"
                    highlight-current-row
                    height="235"
                    border
                    row-key="id"
                    @current-change="handleCurrentListChange"
                >
                    <el-table-column type="index" label="序号" width="60" />
                    <el-table-column prop="name" label="清单名称" min-width="320" />
                    <el-table-column prop="createdAt" label="创建时间" width="180" />
                    <el-table-column prop="count" label="藏品数" width="120" />
                </el-table>
                <div class="dialog-pagination">
                    <span class="dialog-pagination__total">共 {{ collectionLists.length }} 条</span>
                    <el-pagination
                        small
                        layout="prev, pager, next, sizes"
                        :current-page="listPage"
                        :page-size="listPageSize"
                        :page-sizes="[2, 5, 10, 20, 100]"
                        :total="collectionLists.length"
                        @current-change="handleListPageChange"
                        @size-change="handleListSizeChange"
                    />
                </div>
            </div>

            <div class="dialog-block dialog-block--detail">
                <div class="dialog-block__title">清单详情</div>
                <el-table v-loading="detailLoading" :data="currentListDetails" height="365" border>
                    <el-table-column type="index" label="序号" width="56" />
                    <el-table-column prop="name" label="藏品名称" min-width="220" />
                    <el-table-column prop="categoryLevel1" label="类别一级" width="110" />
                    <el-table-column prop="categoryLevel2" label="类别二级" width="130" />
                    <el-table-column prop="categoryLevel3" label="类别三级" width="100" />
                    <el-table-column prop="creationYear" label="创作年代" width="110" />
                    <el-table-column prop="material" label="质地" width="90" />
                    <el-table-column prop="size" label="尺寸" min-width="300" />
                    <el-table-column prop="actualCount" label="实际数量" width="96" />
                    <el-table-column prop="registerNo" label="藏品登记号" width="120" />
                    <el-table-column prop="author" label="作者" width="110" />
                    <el-table-column prop="form" label="形态形制" width="100" />
                    <el-table-column prop="storageStatus" label="库存状态" width="100" />
                </el-table>
            </div>

            <span slot="footer" class="dialog-footer">
                <el-button @click="listDialogVisible = false">取消</el-button>
                <el-button type="primary" @click="confirmListSelection">确定</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
import {
    inventoryList,
    inventoryDetail,
    exhibitionHallList,
    exhibitionHallDetail,
    exhibitionInfoList,
    exhibitionInfoDetail,
    exhibitionInfoSave,
    exhibitionInfoUpdate,
    exhibitionInfoDelete
} from "@/api/yewu/sumapi";

const exhibitionTypes = ["基本陈列", "专题展览", "临时展览", "交流展览"];

const createEmptyForm = () => ({
    name: "",
    type: "",
    startDate: "",
    endDate: "",
    longTerm: false,
    subject: "",
    summary: "",
    organizer: "",
    exhibitor: "",
    location: "",
    approvalOrg: "",
    approvalNo: "",
    hallId: "",
    selectedInventoryId: null,
    selectedInventoryName: ""
});

function normalizeDateValue(value) {
    if (!value) {
        return "";
    }
    if (typeof value === "string") {
        return value.slice(0, 10);
    }
    return value;
}

function normalizeInventoryRows(rows) {
    return (rows || []).map((item) => {
        let count = item.collectionCount;
        if (count === undefined || count === null || count === "") {
            count = item.count;
        }
        if ((count === undefined || count === null || count === "") && Array.isArray(item.itemList)) {
            count = item.itemList.length;
        }
        return {
            ...item,
            id: item.id || item.key,
            name: item.name || item.inventoryName || item.title || "",
            createdAt: item.createdAt || item.createTime || item.createDate || "",
            count: count === undefined || count === null || count === "" ? 0 : count
        };
    });
}

function normalizeDetailRows(source) {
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
            id: detail.id || item.collectionDetailId || item.id,
            name: detail.name || detail.collectionName || "",
            categoryLevel1: detail.categoryLevel1 || detail.category1 || "",
            categoryLevel2: detail.categoryLevel2 || detail.category2 || "",
            categoryLevel3: detail.categoryLevel3 || detail.category3 || "",
            collectionCode: detail.collectionCode || detail.displayCode || detail.display_code || detail.registerNo || detail.code || "",
            displayCode: detail.displayCode || detail.display_code || detail.collectionCode || detail.registerNo || detail.code || ""
        };
    });
}

export default {
    name: "ExhibitionManagement",
    data() {
        return {
            exhibitionTypes,
            hallOptions: [],
            filters: {
                name: "",
                type: "",
                startDate: "",
                endDate: ""
            },
            records: [],
            dialogVisible: false,
            editingId: "",
            form: createEmptyForm(),
            currentHallCabinets: [],
            currentHallCollections: [],
            selectedInventoryCollections: [],
            listDialogVisible: false,
            listLoading: false,
            detailLoading: false,
            listPage: 1,
            listPageSize: 2,
            currentDialogListId: "",
            currentListDetails: [],
            collectionLists: [],
            pageSize: 10,
            pageSizes: [10, 20, 50],
            currentPage: 1,
            pageCount: 0,
            formRules: {
                name: [{ required: true, message: "请填写展览名称。", trigger: "blur" }],
                type: [{ required: true, message: "请选择展览类型。", trigger: "change" }],
                startDate: [{ required: true, message: "请选择展览开始时间。", trigger: "change" }],
                hallId: [{ required: true, message: "请选择展览所在展厅。", trigger: "change" }]
            }
        };
    },
    watch: {
        "form.longTerm"(value) {
            if (value) {
                this.form.endDate = "";
            }
        }
    },
    computed: {
        listPageRows() {
            const start = (this.listPage - 1) * this.listPageSize;
            return this.collectionLists.slice(start, start + this.listPageSize);
        },
        currentSelectedInventoryName() {
            if (this.form.selectedInventoryName) {
                return this.form.selectedInventoryName;
            }
            const matched = this.collectionLists.find((item) => String(item.id) === String(this.form.selectedInventoryId));
            return matched ? matched.name : "";
        },
        displayCollectionRows() {
            return this.form.selectedInventoryId ? this.selectedInventoryCollections : this.currentHallCollections;
        },
        displayCollectionEmptyText() {
            return this.form.selectedInventoryId ? "暂无清单藏品" : "暂无藏品列表";
        }
    },
    mounted() {
        this.loadHallOptions();
        this.listQuery();
    },
    methods: {
        formatDate(value) {
            return normalizeDateValue(value);
        },
        formatPeriod(record) {
            if (record.longTerm) {
                return `${this.formatDate(record.startDate)} 起长期`;
            }
            return `${this.formatDate(record.startDate)} 至 ${this.formatDate(record.endDate)}`;
        },
        listQuery() {
            const data = {
                pageNum: this.currentPage,
                pageSize: this.pageSize,
                name: this.filters.name || "",
                type: this.filters.type || undefined,
                startDate: this.filters.startDate || undefined,
                endDate: this.filters.endDate || undefined
            };
            exhibitionInfoList(data).then((res) => {
                this.records = res.rows || [];
                this.pageCount = res.total || 0;
            });
        },
        loadHallOptions() {
            exhibitionHallList({ pageNum: 1, pageSize: 1000 }).then((res) => {
                this.hallOptions = res.rows || [];
            });
        },
        handleSearch() {
            this.currentPage = 1;
            this.listQuery();
        },
        resetFilters() {
            this.filters = {
                name: "",
                type: "",
                startDate: "",
                endDate: ""
            };
            this.currentPage = 1;
            this.listQuery();
        },
        handleCurrentChange(page) {
            this.currentPage = page;
            this.listQuery();
        },
        handleSizeChange(size) {
            this.pageSize = size;
            this.currentPage = 1;
            this.listQuery();
        },
        async ensureCollectionLists() {
            if (this.collectionLists.length) {
                return;
            }
            this.listLoading = true;
            try {
                const res = await inventoryList({ pageNum: 1, pageSize: 9999 });
                this.collectionLists = normalizeInventoryRows((res && res.rows) || []);
                if (!this.currentDialogListId && this.collectionLists.length) {
                    this.currentDialogListId = this.collectionLists[0].id;
                }
            } catch (error) {
                this.collectionLists = [];
                this.$message.error("藏品清单加载失败");
            } finally {
                this.listLoading = false;
            }
        },
        loadHallContext(hallId) {
            if (!hallId) {
                this.currentHallCabinets = [];
                this.currentHallCollections = [];
                return Promise.resolve();
            }
            return exhibitionHallDetail({ id: hallId }).then((res) => {
                const detail = res.data || {};
                this.currentHallCabinets = detail.cabinetList || [];
                this.currentHallCollections = detail.collectionList || [];
            });
        },
        async loadInventoryDetailRows(listId) {
            if (!listId) {
                this.currentListDetails = [];
                return [];
            }
            this.detailLoading = true;
            try {
                const res = await inventoryDetail({ id: listId });
                const rows = normalizeDetailRows((res && res.data) || res || {});
                this.currentListDetails = rows.map((item) => ({ ...item }));
                return rows;
            } catch (error) {
                this.currentListDetails = [];
                this.$message.error("清单详情加载失败");
                return [];
            } finally {
                this.detailLoading = false;
            }
        },
        mapInventoryToExhibitionCollectionRow(row) {
            const hall = this.hallOptions.find((item) => String(item.id) === String(this.form.hallId));
            return {
                id: row.id,
                hallName: row.hallName || row.storageCabinetName || (hall ? hall.hallName : ""),
                cabinetCode: row.cabinetCode || row.exhibitionCabinetName || "",
                ownership: row.ownership || row.storageOrg || "",
                collectionCode: row.collectionCode || row.displayCode || row.registerNo || "",
                collectionName: row.collectionName || row.name || ""
            };
        },
        async applySelectedList(listId) {
            const rows = await this.loadInventoryDetailRows(listId);
            this.selectedInventoryCollections = rows.map((item) => this.mapInventoryToExhibitionCollectionRow(item));
            const matched = this.collectionLists.find((item) => String(item.id) === String(listId));
            if (matched) {
                this.form.selectedInventoryName = matched.name || "";
            }
        },
        syncCurrentListRow() {
            const row = this.listPageRows.find((item) => String(item.id) === String(this.currentDialogListId));
            if (this.$refs.listTable && row) {
                this.$refs.listTable.setCurrentRow(row);
            }
        },
        async openListDialog() {
            await this.ensureCollectionLists();
            if (this.form.selectedInventoryId) {
                this.currentDialogListId = this.form.selectedInventoryId;
            } else if (!this.currentDialogListId && this.collectionLists.length) {
                this.currentDialogListId = this.collectionLists[0].id;
            }
            if (!this.currentDialogListId) {
                this.$message.warning("暂无可选清单");
                return;
            }
            const currentIndex = this.collectionLists.findIndex((item) => String(item.id) === String(this.currentDialogListId));
            if (currentIndex >= 0) {
                this.listPage = Math.floor(currentIndex / this.listPageSize) + 1;
            }
            this.listDialogVisible = true;
            this.$nextTick(() => {
                this.syncCurrentListRow();
            });
        },
        handleCurrentListChange(row) {
            if (!row || !row.id) {
                return;
            }
            this.currentDialogListId = row.id;
            this.loadInventoryDetailRows(row.id);
        },
        handleListPageChange(page) {
            this.listPage = page;
            this.$nextTick(() => {
                this.syncCurrentListRow();
            });
        },
        handleListSizeChange(size) {
            this.listPageSize = size;
            const currentIndex = this.collectionLists.findIndex((item) => String(item.id) === String(this.currentDialogListId));
            this.listPage = currentIndex >= 0 ? Math.floor(currentIndex / this.listPageSize) + 1 : 1;
            this.$nextTick(() => {
                this.syncCurrentListRow();
            });
        },
        async confirmListSelection() {
            if (!this.currentDialogListId) {
                this.$message.warning("请先选择一条清单");
                return;
            }
            this.form.selectedInventoryId = this.currentDialogListId;
            await this.applySelectedList(this.currentDialogListId);
            this.listDialogVisible = false;
        },
        async openDialog(record) {
            if (record && record.id) {
                try {
                    await this.ensureCollectionLists();
                    const res = await exhibitionInfoDetail({ id: record.id });
                    const detail = res.data || {};
                    this.editingId = detail.id || record.id;
                    this.form = {
                        ...createEmptyForm(),
                        name: detail.name || "",
                        type: detail.type || "",
                        startDate: normalizeDateValue(detail.startDate),
                        endDate: normalizeDateValue(detail.endDate),
                        longTerm: !!detail.longTerm,
                        subject: detail.subject || "",
                        summary: detail.summary || "",
                        organizer: detail.organizer || "",
                        exhibitor: detail.exhibitor || "",
                        location: detail.location || "",
                        approvalOrg: detail.approvalOrg || "",
                        approvalNo: detail.approvalNo || "",
                        hallId: detail.hallId || "",
                        selectedInventoryId: detail.selectedInventoryId || null,
                        selectedInventoryName: detail.selectedInventoryName || ""
                    };
                    this.currentHallCabinets = detail.cabinetList || [];
                    this.currentHallCollections = detail.collectionList || [];
                    this.selectedInventoryCollections = [];
                    if (this.form.selectedInventoryId) {
                        await this.applySelectedList(this.form.selectedInventoryId);
                    }
                    this.dialogVisible = true;
                    this.$nextTick(() => {
                        if (this.$refs.exhibitionsForm) {
                            this.$refs.exhibitionsForm.clearValidate();
                        }
                    });
                } catch (error) {
                    this.$message.error("获取展览详情失败");
                }
                return;
            }
            this.editingId = "";
            this.form = createEmptyForm();
            this.currentHallCabinets = [];
            this.currentHallCollections = [];
            this.selectedInventoryCollections = [];
            this.currentListDetails = [];
            this.currentDialogListId = "";
            this.dialogVisible = true;
            this.$nextTick(() => {
                if (this.$refs.exhibitionsForm) {
                    this.$refs.exhibitionsForm.clearValidate();
                }
            });
        },
        closeDialog() {
            this.dialogVisible = false;
        },
        handleDialogClosed() {
            this.editingId = "";
            this.form = createEmptyForm();
            this.currentHallCabinets = [];
            this.currentHallCollections = [];
            this.selectedInventoryCollections = [];
            this.currentListDetails = [];
            this.currentDialogListId = "";
            this.listDialogVisible = false;
            if (this.$refs.exhibitionsForm) {
                this.$refs.exhibitionsForm.clearValidate();
            }
        },
        handleHallChange(value) {
            this.loadHallContext(value);
        },
        focusCabinet(record) {
            this.$message.info(`已定位至展柜 ${record.cabinetCode}`);
        },
        downloadCollections() {
            this.$message.success("当前展览藏品信息已准备下载。");
        },
        validateForm() {
            return new Promise((resolve) => {
                if (!this.$refs.exhibitionsForm) {
                    resolve(true);
                    return;
                }
                this.$refs.exhibitionsForm.validate((valid) => {
                    resolve(valid);
                });
            });
        },
        async saveRecord() {
            const valid = await this.validateForm();
            if (!valid) {
                this.$message.warning("请完善展览名称、展览类型、起始时间和所在展厅。");
                return;
            }
            if (!this.form.longTerm && !this.form.endDate) {
                this.$message.warning("请选择展览结束时间，或勾选长期。");
                return;
            }

            const payload = {
                name: this.form.name,
                type: this.form.type,
                hallId: this.form.hallId,
                subject: this.form.subject,
                startDate: this.form.startDate,
                endDate: this.form.longTerm ? null : this.form.endDate,
                longTerm: this.form.longTerm,
                summary: this.form.summary,
                organizer: this.form.organizer,
                exhibitor: this.form.exhibitor,
                location: this.form.location,
                approvalOrg: this.form.approvalOrg,
                approvalNo: this.form.approvalNo,
                selectedInventoryId: this.form.selectedInventoryId,
                selectedInventoryName: this.currentSelectedInventoryName || this.form.selectedInventoryName || ""
            };

            const request = this.editingId
                ? exhibitionInfoUpdate({ ...payload, id: this.editingId })
                : exhibitionInfoSave(payload);

            request.then(() => {
                this.$message.success(this.editingId ? "展览信息已更新。" : "展览信息已新增。");
                this.dialogVisible = false;
                this.listQuery();
            });
        },
        removeRecord(id) {
            this.$confirm("确定要删除该展览吗？", "提示", {
                type: "warning"
            })
                .then(() => exhibitionInfoDelete({ id }))
                .then(() => {
                    this.$message.success("展览记录已删除。");
                    this.listQuery();
                })
                .catch(() => { });
        }
    }
};
</script>

<style scoped>
.exhibitions-page {
    min-height: 100%;
    padding: 20px 16px;
    background: #edf3fb;
}

.exhibitions-filter-card,
.exhibitions-table-card {
    margin-bottom: 12px;
    border: 1px solid #d9e1ec;
    border-radius: 10px;
    background: #ffffff;
}

.exhibitions-filter-card :deep(.el-card__body),
.exhibitions-table-card :deep(.el-card__body) {
    padding: 12px 14px;
}

.exhibitions-filter-form :deep(.el-form-item) {
    margin-bottom: 0;
}

.exhibitions-filter-form :deep(.el-form-item__label) {
    color: #17365d;
    font-weight: 600;
}

.exhibitions-filter-row {
    flex-wrap: nowrap;
    align-items: center;
}

.exhibitions-filter-actions-col {
    margin-left: auto;
}

.exhibitions-filter-actions {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 12px;
    height: 40px;
}

.full-width {
    width: 100%;
}

.amber-action {
    background: #f0a84a;
    border-color: #f0a84a;
    color: #fff;
}

.exhibition-filter-actions {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 8px;
    height: 40px;
}

.amber-action:hover,
.amber-action:focus {
    background: #da8e1d;
    border-color: #da8e1d;
    color: #fff;
}

.ocean-action {
    background: #4c9dff;
    border-color: #4c9dff;
    color: #fff;
}

.ocean-action:hover,
.ocean-action:focus {
    background: #2f87ff;
    border-color: #2f87ff;
    color: #fff;
}

.exhibitions-table-wrap {
    overflow-x: auto;
}

.exhibitions-table :deep(.el-table__header-wrapper th) {
    background: #f6f9fe;
    color: #395374;
    font-weight: 700;
}

.exhibitions-table :deep(.el-table td),
.exhibitions-table :deep(.el-table th) {
    padding: 10px 0;
}

.exhibitions-table :deep(.el-table::before) {
    background: #dfe7f2;
}

.monitor-text {
    color: #536b8c;
    line-height: 1.6;
    white-space: normal;
}

.table-actions {
    display: flex;
    justify-content: center;
    gap: 10px;
}

.action-link {
    color: #31445e;
}

.action-link--danger {
    color: #f56c6c;
}

.exhibitions-pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 14px;
}

.exhibitions-form {
    display: flex;
    flex-direction: column;
}

.exhibitions-form__body {
    flex: 1;
    overflow-y: auto;
    padding: 8px 8px 0;
}

.exhibitions-detail-form :deep(.el-form-item) {
    margin-bottom: 18px;
}

.exhibitions-detail-form :deep(.el-form-item__label) {
    color: #4f6078;
    white-space: nowrap;
}

.exhibitions-detail-form :deep(.el-input__inner),
.exhibitions-detail-form :deep(.el-select .el-input__inner),
.exhibitions-detail-form :deep(.el-date-editor.el-input),
.exhibitions-detail-form :deep(.el-date-editor .el-input__inner) {
    height: 36px;
    line-height: 36px;
}

.range-pickers {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 18px minmax(0, 1fr) auto;
    align-items: center;
    gap: 10px;
}

.range-pickers__field {
    width: 100%;
}

.range-divider {
    color: #91a0b5;
    text-align: center;
}

.detail-block {
    margin-top: 8px;
}

.detail-block+.detail-block {
    margin-top: 18px;
}

.detail-block__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-bottom: 10px;
}

.detail-block__actions {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
}

.detail-block__label {
    margin-bottom: 10px;
    color: #44566f;
    font-weight: 700;
}

.detail-source {
    color: #6f8198;
    font-size: 13px;
}

.download-link {
    padding: 0;
    color: #f3a43b;
}

.download-link:hover,
.download-link:focus {
    color: #d98c20;
}

.dialog-block {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.dialog-block--detail {
    margin-top: 16px;
}

.dialog-block__title {
    color: #44566f;
    font-weight: 700;
}

.dialog-pagination {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
}

.dialog-pagination__total {
    color: #6f8198;
    font-size: 13px;
}

.exhibitions-detail-table :deep(.el-table__header-wrapper th) {
    background: #fbf7f0;
    color: #5b4b39;
    font-weight: 700;
}

.exhibitions-detail-table :deep(.el-table::before) {
    background: #e7ecf3;
}

.exhibitions-form__footer {
    display: flex;
    justify-content: center;
    gap: 14px;
    padding-top: 12px;
}

.exhibitions-edit-modal :deep(.el-dialog) {
    border-radius: 12px;
    overflow: hidden;
}

.exhibitions-edit-modal :deep(.el-dialog__header) {
    padding: 18px 15px 14px;
    border-bottom: 1px solid #eef2f7;
}

.exhibitions-edit-modal :deep(.el-dialog__body) {
    padding: 18px 20px 20px;
}

.collection-list-dialog :deep(.el-dialog__body) {
    padding-top: 12px;
}
</style>
