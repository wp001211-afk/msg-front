<template>
    <div class="compact-list-page collection-list-page" style="padding: 20px;">
        <a-card class="page-card collection-list-card" :bordered="false">
            <div class="collection-list-toolbar">
                <div class="collection-list-toolbar__actions">
                    <a-button type="primary" class="ocean-action" @click="openCreateModal">新增</a-button>
                    <!-- <a-button class="soft-action" @click="saveSelectedList">保存清单</a-button> -->
                    <a-button type="primary" plain class="soft-action" @click="copySelectedList(false)">复制</a-button>
                    <a-button type="primary" plain class="soft-action" @click="copySelectedList(true)">复制副本</a-button>
                </div>

                <a-input-search v-model="listKeyword" class="collection-list-toolbar__search" placeholder="请输入清单名称关键词" @search="handleListSearch" />
            </div>
            <el-table :data="projects" :row-key="recordKey" style="width: 100%; min-height: calc(100vh - 242px)">
                <el-table-column label="序号" width="80" align="center" type="index">
                </el-table-column>
                <el-table-column label="清单名" prop="name" min-width="220" />
                <el-table-column label="创建时间" prop="createdAt" />
                <el-table-column label="产品数" prop="collectionCount" />
                <el-table-column label="操作" align="center" fixed="right" width="300">
                    <template slot-scope="scope">
                        <a-button type="text" class="soft-action" @click="openDetailModal(scope.row)"
                            style="margin-right: 20px;">查看明细</a-button>
                        <a-button type="text" class="soft-action" @click="openEditModal(scope.row)"
                            style="margin-right: 20px;">修改</a-button>
                        <a-button type="text" style="color: red;" class="soft-action"
                            @click="deleteSelectedList(scope.row)">删除</a-button>
                    </template>
                </el-table-column>
            </el-table>
            <div class="collection-result-footer">
                <el-pagination background layout="total, sizes, prev, pager, next" @size-change="pageSizeChange"
                    @current-change="currentPageChange" :page-sizes="pageSizes" :page-size="pageSize"
                    :current-page.sync="currentPage" :total="pageCount" class="margin-top-10">
                </el-pagination>
            </div>
        </a-card>

        <el-dialog :visible="detailVisible" :title="detailModalTitle" width="1580px" :footer="null" destroy-on-close
            @cancel="closeDetailModal" :showClose="false">
            <div class="collection-detail-modal">
                <div class="collection-detail-modal__toolbar">
                    <div class="collection-detail-modal__title">
                        <span>清单名</span>
                        <a-input v-model="detailDraftName" :disabled="detailMode === 'view'" />
                    </div>

                    <div class="collection-detail-modal__actions">
                        <a-button type="primary" class="ocean-action" icon="plus" @click="openPickerModal">添加</a-button>
                        <a-button type="danger" plain class="soft-action" icon="delete"
                            @click="deleteSelectedDetailRows">删除</a-button>
                        <a-button type="primary" plain class="soft-action" icon="printer" @click="printDetail">打印 /
                            导出为PDF</a-button>
                        <!-- <a-button type="primary" plain class="soft-action" icon="download" @click="exportWord">导出WORD</a-button> -->
                    </div>
                </div>

                <a-table :columns="detailColumns" :data-source="activeDetailRows" :pagination="false"
                    :row-selection="detailRowSelection" :row-key="recordKey" :scroll="{ x: 1680, y: 480 }"
                    style="min-height: 300px;">
                    <template slot="indexCell" slot-scope="text, record, index">
                        {{ index + 1 }}
                    </template>

                    <template slot="nameLinkCell" slot-scope="text">
                        <a class="collection-link">{{ text }}</a>
                    </template>

                    <template slot="imageCell" slot-scope="text, record">
                        <div class="collection-thumb" :class="`collection-thumb--${record.thumbTone || 'plain'}`"></div>
                    </template>
                </a-table>

                <div class="collection-detail-modal__footer">
                    <a-button class="soft-action" @click="closeDetailModal">取消</a-button>
                    <a-button type="primary" class="ocean-action" @click="saveDetailList">保存清单</a-button>
                </div>
            </div>
        </el-dialog>

        <el-dialog :visible="pickerVisible" title="藏品" width="1600px" :footer="null" destroy-on-close
            @cancel="closePickerModal" :showClose="false">
            <div class="collection-picker-modal">
                <div class="collection-picker-filter">
                    <div v-for="field in pickerFilterFields" :key="field.key" class="collection-picker-filter__item">
                        <div class="collection-picker-filter__label">{{ field.label }}</div>
                        <div class="collection-picker-filter__control">
                            <a-input v-if="field.type === 'input'" v-model="pickerFilters[field.key]"
                                :placeholder="field.placeholder" />

                            <a-select v-else-if="field.type === 'select'" v-model="pickerFilters[field.key]" allow-clear
                                :placeholder="field.placeholder" style="width: 100%">
                                <a-select-option v-for="option in field.options" :key="option" :value="option">{{ option
                                }}</a-select-option>
                            </a-select>

                            <div v-else class="collection-picker-range">
                                <a-input v-model="pickerFilters[`${field.key}Start`]"
                                    :placeholder="field.placeholders[0]" />
                                <span class="collection-picker-range__divider">~</span>
                                <a-input v-model="pickerFilters[`${field.key}End`]"
                                    :placeholder="field.placeholders[1]" />
                            </div>
                        </div>
                    </div>
                </div>

                <div class="collection-picker-filter__actions">
                    <a-button class="soft-action" @click="resetPickerFilters">重置</a-button>
                    <a-button type="primary" class="ocean-action" icon="search"
                        @click="handlePickerSearch">查询</a-button>
                </div>

                <a-table :columns="pickerColumns" :data-source="filteredPickerRows" :pagination="pickerPagination"
                    :row-selection="pickerRowSelection" :row-key="recordKey" :scroll="{ x: 1880, y: 470 }">
                    <template slot="indexCell" slot-scope="text, record, index">
                        {{ index + 1 + (pickerCurrentPage - 1) * pickerPageSize }}
                    </template>

                    <template slot="imageCell" slot-scope="text, record">
                        <div class="collection-thumb collection-thumb--sm"
                            :class="`collection-thumb--${record.thumbTone || 'plain'}`"></div>
                    </template>

                    <template slot="statusCell" slot-scope="text">
                        <span class="collection-status"
                            :class="`collection-status--${text === '在库' ? 'success' : 'warning'}`">{{ text }}</span>
                    </template>
                </a-table>

                <div class="collection-picker-modal__footer">
                    <a-button class="soft-action" @click="closePickerModal">取消</a-button>
                    <a-button type="primary" class="ocean-action" @click="confirmPickerSelection">确定</a-button>
                </div>
            </div>
        </el-dialog>
    </div>
</template>

<script>
import { inventoryList, inventorySave, inventoryUpdate, inventoryDetail, inventoryDelete, collectionList } from '@/api/yewu/sumapi'
const withSlots = (columns) =>
    columns.map((column) => {
        if (!column.slot) {
            return column;
        }

        return {
            ...column,
            scopedSlots: {
                customRender: column.slot
            }
        };
    });

const categoryOptions = ["绘画", "书法篆刻", "雕塑", "工艺美术", "创意图片", "摄影"];
const sourceOptions = ["征集", "捐赠", "项目采购", "对外展览", "内部调拨"];
const statusOptions = ["在库", "借展中", "修复中"];
const valueLevelOptions = ["未定级", "三级", "二级", "一级"];
const openOptions = ["开放", "限制开放"];

const listColumns = withSlots([
    { title: "序号", key: "index", width: 80, slot: "indexCell" },
    { title: "清单名", dataIndex: "name", width: 420 },
    { title: "创建时间", dataIndex: "createdAt", width: 220 },
    { title: "产品数", dataIndex: "count", width: 140 }
]);

const detailColumns = withSlots([
    { title: "序号", key: "index", width: 50, slot: "indexCell", fixed: "left" },
    { title: "藏品名称", dataIndex: "name", width: 150, slot: "nameLinkCell" },
    { title: "类目一", dataIndex: "category1", width: 110 },
    { title: "分类二", dataIndex: "category2", width: 130 },
    { title: "质地", dataIndex: "material", width: 90 },
    { title: "尺寸(cm)", dataIndex: "size", width: 260 },
    { title: "实存数量", dataIndex: "actualCount", width: 90 },
    { title: "藏品登记号", dataIndex: "registerNo", width: 120 },
    { title: "作者", dataIndex: "author", width: 100 },
    { title: "图片", dataIndex: "thumbLabel", width: 120, slot: "imageCell" }
]);

const pickerColumns = withSlots([
    { title: "序号", key: "index", width: 70, slot: "indexCell", fixed: "left" },
    { title: "藏品总登记号", dataIndex: "displayCode", width: 140 },
    { title: "藏品名称", dataIndex: "name", width: 200 },
    { title: "类目一", dataIndex: "categoryLevel1", width: 110 },
    { title: "分类二", dataIndex: "categoryLevel2", width: 130 },
    { title: "类目三", dataIndex: "categoryLevel3", width: 110 },
    { title: "创作年代", dataIndex: "creationYear", width: 110 },
    { title: "质地", dataIndex: "material", width: 90 },
    { title: "尺寸", dataIndex: "size", width: 230 },
    { title: "实存数量", dataIndex: "actualCount", width: 90 },
    { title: "来源", dataIndex: "source", width: 100 },
    { title: "藏品来源", dataIndex: "collectionSource", width: 180 },
    { title: "入库日期", dataIndex: "storageDate", width: 110 },
    { title: "藏品登记号", dataIndex: "registerNo", width: 110 },
    { title: "作者", dataIndex: "author", width: 100 },
    { title: "收藏技法", dataIndex: "technique", width: 110 },
    { title: "形态分类", dataIndex: "form", width: 100 },
    { title: "题材", dataIndex: "subject", width: 120 },
    { title: "价值等级", dataIndex: "valueLevel", width: 100 },
    { title: "平台开放", dataIndex: "platformOpen", width: 100 },
    { title: "社会开放", dataIndex: "socialOpen", width: 100 },
    { title: "图片", dataIndex: "thumbLabel", width: 100, slot: "imageCell" },
    { title: "库存状态", dataIndex: "storageStatus", width: 100, slot: "statusCell" },
    { title: "存储单位(部门)", dataIndex: "storageOrg", width: 140 }
]);

const pickerFilterFields = [
    { key: "collectionName", label: "藏品名称", type: "input", placeholder: "输入相关键词" },
    { key: "category", label: "藏品分类", type: "select", placeholder: "请选择", options: categoryOptions },
    { key: "creationYear", label: "创作年代", type: "range", placeholders: ["yyyymm", "yyyymm"] },
    { key: "source", label: "来源", type: "select", placeholder: "请选择", options: sourceOptions },
    { key: "collectionSource", label: "藏品来源", type: "input", placeholder: "输入相关键词" },
    { key: "storageDate", label: "入库日期", type: "range", placeholders: ["yyyymm", "yyyymm"] },
    { key: "registerNo", label: "藏品登记号", type: "input", placeholder: "输入相关键词" },
    { key: "author", label: "作者", type: "input", placeholder: "输入相关键词" },
    { key: "form", label: "形态分类", type: "input", placeholder: "输入相关键词" },
    { key: "subject", label: "题材", type: "input", placeholder: "输入相关键词" },
    { key: "platformOpen", label: "平台开放", type: "select", placeholder: "请选择", options: openOptions },
    { key: "socialOpen", label: "社会开放", type: "select", placeholder: "请选择", options: openOptions },
    { key: "valueLevel", label: "价值等级", type: "select", placeholder: "请选择", options: valueLevelOptions },
    { key: "storageStatus", label: "库存状态", type: "select", placeholder: "请选择", options: statusOptions }
];

const collectionLibraryRows = [];

const collectionListSeed = [];

const buildDetailMap = () => ({
    "list-1": collectionLibraryRows.slice(1, 10).map((item) => ({ ...item })),
    "list-2": collectionLibraryRows.slice(0, 10).map((item) => ({ ...item })),
    "list-3": collectionLibraryRows.slice(1, 6).map((item) => ({ ...item })),
    "list-4": collectionLibraryRows.slice(0, 8).map((item) => ({ ...item })),
    "list-5": collectionLibraryRows.slice(2, 10).map((item) => ({ ...item })),
    "list-6": collectionLibraryRows.slice(0, 2).map((item) => ({ ...item })),
    "list-7": collectionLibraryRows.slice(0, 10).map((item) => ({ ...item })),
    "list-8": collectionLibraryRows.slice(3, 5).map((item) => ({ ...item })),
    "list-9": collectionLibraryRows.slice(0, 1).map((item) => ({ ...item }))
});

const emptyPickerFilters = () => ({
    collectionName: "",
    category: undefined,
    creationYearStart: "",
    creationYearEnd: "",
    source: undefined,
    collectionSource: "",
    storageDateStart: "",
    storageDateEnd: "",
    registerNo: "",
    author: "",
    form: "",
    subject: "",
    platformOpen: undefined,
    socialOpen: undefined,
    valueLevel: undefined,
    storageStatus: undefined
});

const normalizePickerRows = (rows = []) =>
    rows.map((item) => ({
        ...item,
        name: item.name || item.collectionName,
        displayCode: item.displayCode || item.display_code || item.registerNo || item.code,
        categoryLevel1: item.categoryLevel1 || item.category1,
        categoryLevel2: item.categoryLevel2 || item.category2,
        categoryLevel3: item.categoryLevel3 || item.category3
    }));

export default {
    name: "CollectionList",
    data() {
        return {
            listColumns,
            detailColumns,
            pickerColumns,
            pickerFilterFields,
            listRows: collectionListSeed.map((item) => ({ ...item })),
            detailRowsMap: buildDetailMap(),
            listKeyword: "",
            selectedListRowKeys: [],
            detailVisible: false,
            activeListKey: "",
            detailDraftKey: "",
            detailDraftName: "",
            detailDraftRows: [],
            detailMode: "view",
            selectedDetailRowKeys: [],
            pickerVisible: false,
            pickerFilters: emptyPickerFilters(),
            selectedPickerRowKeys: [],
            pickerLibraryRows: [],
            listCurrentPage: 1,
            listPageSize: 20,
            pickerCurrentPage: 1,
            pickerPageSize: 20,
            pickerTotal: 0,
            projects: [],
            // ==================== 分页 ====================
            pageSize: 20,
            pageSizes: [20, 50, 100, 500],
            currentPage: 1,
            pageCount: 0,

        };
    },
    computed: {
        filteredListRows() {
            const keyword = this.listKeyword.trim().toLowerCase();
            if (!keyword) {
                return this.listRows;
            }
            return this.listRows.filter((item) => String(item.name).toLowerCase().includes(keyword));
        },
        listPagination() {
            return {
                current: this.listCurrentPage,
                pageSize: this.listPageSize,
                total: this.filteredListRows.length,
                showSizeChanger: true,
                showQuickJumper: true,
                pageSizeOptions: ["20", "50", "100"],
                showTotal: (total) => `共${total}条`,
                onChange: (page, pageSize) => {
                    this.listCurrentPage = page;
                    this.listPageSize = pageSize;
                },
                onShowSizeChange: (page, pageSize) => {
                    this.listCurrentPage = 1;
                    this.listPageSize = pageSize;
                }
            };
        },
        listRowSelection() {
            return {
                selectedRowKeys: this.selectedListRowKeys,
                onChange: (keys) => {
                    this.selectedListRowKeys = keys;
                }
            };
        },
        activeListName() {
            const row = this.listRows.find((item) => item.key === this.activeListKey);
            return row ? row.name : "";
        },
        activeDetailRows() {
            let dayi=[]

            if( this.detailDraftRows.itemList){
                this.detailDraftRows.itemList.forEach(item=>{
                dayi.push(item.collectionDetail)
                
                this.detailDraftRows=dayi
            })
            }
   
            return dayi;
        },
        detailModalTitle() {
            if (this.detailMode === "create") {
                return "新建清单";
            }
            if (this.detailMode === "edit") {
                return "修改清单";
            }
            return "清单明细";
        },
        detailRowSelection() {
            return {
                selectedRowKeys: this.selectedDetailRowKeys,
                onChange: (keys) => {
                    this.selectedDetailRowKeys = keys;
                }
            };
        },
        filteredPickerRows() {
            return this.pickerLibraryRows;
        },
        pickerPagination() {
            return {
                current: this.pickerCurrentPage,
                pageSize: this.pickerPageSize,
                total: this.pickerTotal,
                showSizeChanger: true,
                showQuickJumper: true,
                pageSizeOptions: ["20", "50", "100"],
                showTotal: (total) => `共${total}条`,
                onChange: (page, pageSize) => {
                    this.pickerCurrentPage = page;
                    this.pickerPageSize = pageSize;
                    this.pickerQuery();
                },
                onShowSizeChange: (page, pageSize) => {
                    this.pickerCurrentPage = 1;
                    this.pickerPageSize = pageSize;
                    this.pickerQuery();
                }
            };
        },
        pickerRowSelection() {
            return {
                selectedRowKeys: this.selectedPickerRowKeys,
                onChange: (keys) => {
                    this.selectedPickerRowKeys = keys;
                }
            };
        }
    },


    mounted() {
        this.listQuery();
    },
    methods: {
        // ==================== 分页 ====================
        pageSizeChange(val) {
            this.pageSize = val;
            this.currentPage = 1;
            this.listQuery();
        },
        currentPageChange(val) {
            this.currentPage = val;
            this.listQuery();
        },
        listQuery() {
            let data = {
                pageNum: this.currentPage,
                pageSize: this.pageSize,

            }
            inventoryList(data).then(res => {
                this.projects = res.rows
                this.pageCount = res.total
            })

        },
        pickerQuery() {
            const data = {
                pageNum: this.pickerCurrentPage,
                pageSize: this.pickerPageSize,
                ...this.pickerFilters
            };
            collectionList(data).then(res => {
                const rows = normalizePickerRows(res.rows || []);
                this.pickerLibraryRows = rows;
                this.pickerTotal = res.total || rows.length;
            }).catch(() => {
                const fallbackRows = normalizePickerRows(collectionLibraryRows.map((item) => ({ ...item })));
                this.pickerLibraryRows = fallbackRows;
                this.pickerTotal = fallbackRows.length;
            });
        },
        recordKey(record) {
            return record.id || record.recordKey || record.key || record.name;
        },
        handleListSearch() {
            this.listCurrentPage = 1;
        },
        getSelectedListRows() {
            return this.listRows.filter((item) => this.selectedListRowKeys.includes(item.key));
        },
        createListKey() {
            return `list-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
        },
        hydrateDetailDraft(row, mode = "view") {
            this.detailMode = mode;
            this.activeListKey = row ? (row.id || row.key) : "";
            this.detailDraftKey = row ? (row.id || row.key) : this.createListKey();
            this.detailDraftName = row ? row.name : "";
            this.selectedDetailRowKeys = [];

            if (row && (row.id || row.key)) {
                this.detailDraftRows = [];
                inventoryDetail({ id: row.id || row.key }).then(res => {
                    this.detailDraftRows = res.data || [];
                    
                    this.detailVisible = true;
                }).catch(() => {
                    this.detailDraftRows = (this.detailRowsMap[row.key] || []).map((item) => ({ ...item }));
                    this.detailVisible = true;
                });
            } else {
                this.detailDraftRows = [];
                this.detailVisible = true;
            }
        },
        openCreateModal() {
            this.hydrateDetailDraft(null, "create");
        },
        openEditModal(row) {
            if (row && (row.id || row.key)) {
                this.hydrateDetailDraft(row, "edit");
                return;
            }
            const selected = this.getSelectedListRows();
            if (selected.length !== 1) {
                this.$message.warning("请选择一个清单数据进行修改");
                return;
            }
            this.hydrateDetailDraft(selected[0], "edit");
        },
        openDetailModal(row) {
            if (row && (row.id || row.key)) {
                this.hydrateDetailDraft(row, "view");
                return;
            }
            const selected = this.getSelectedListRows();
            if (selected.length !== 1) {
                this.$message.warning("请选择一个清单数据查看明细");
                return;
            }
            this.hydrateDetailDraft(selected[0], "view");
        },
        closeDetailModal() {
            this.detailVisible = false;
            this.selectedDetailRowKeys = [];
            this.pickerVisible = false;
            this.detailDraftName = "";
            this.detailDraftRows = [];
            this.detailDraftKey = "";
            this.detailMode = "view";
        },
        copySelectedList(asDuplicate) {
            const selected = this.getSelectedListRows();
            if (!selected.length) {
                this.$message.warning("请先勾选要复制的清单");
                return;
            }

            const createdRows = selected.map((item) => {
                const nextKey = `list-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
                const name = asDuplicate ? `${item.name}.副本` : `${item.name}-复制`;
                const duplicated = {
                    ...item,
                    key: nextKey,
                    name,
                    createdAt: new Date().toISOString().slice(0, 10)
                };
                const detailRows = (this.detailRowsMap[item.key] || []).map((row) => ({ ...row }));
                this.$set(this.detailRowsMap, nextKey, detailRows);
                return duplicated;
            });

            this.listRows = createdRows.concat(this.listRows);
            this.selectedListRowKeys = createdRows.map((item) => item.key);
            this.$message.success(asDuplicate ? "清单副本已创建" : "清单已复制");
        },
        deleteSelectedList(row) {
            let ids = [];
            if (row && (row.id || row.key)) {
                ids = [row.id || row.key];
            } else {
                if (!this.selectedListRowKeys.length) {
                    this.$message.warning("请先勾选要删除的清单");
                    return;
                }
                ids = this.selectedListRowKeys;
            }

            this.$confirm('是否确认删除选中的清单?', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                return inventoryDelete({ id: row.id });
            }).then(() => {
                this.listQuery();
                const removeKeys = new Set(ids);
                this.listRows = this.listRows.filter((item) => !removeKeys.has(item.key));
                ids.forEach((key) => {
                    this.$delete(this.detailRowsMap, key);
                });
                if (!row) {
                    this.selectedListRowKeys = [];
                }
                this.$message.success("删除成功");
            }).catch(() => { });
        },
        saveSelectedList() {
            const selected = this.getSelectedListRows();
            if (!selected.length) {
                this.$message.warning("请先勾选要保存的清单");
                return;
            }

            const selectedSet = new Set(selected.map((item) => item.key));
            this.listRows = this.listRows.map((item) =>
                selectedSet.has(item.key)
                    ? {
                        ...item,
                        count: (this.detailRowsMap[item.key] || []).length
                    }
                    : item
            );
            this.$message.success(`已保存 ${selected.length} 条清单`);
        },
        printDetail() {
            this.$message.success("打印 / 导出为PDF功能已触发");
        },
        exportWord() {
            this.$message.success("Word导出功能已触发");
        },
        openPickerModal() {
            this.selectedPickerRowKeys = [];
            this.pickerCurrentPage = 1;
            this.pickerVisible = true;
            this.pickerQuery();
        },
        closePickerModal() {
            this.pickerVisible = false;
            this.selectedPickerRowKeys = [];
        },
        deleteSelectedDetailRows() {
            if (!this.selectedDetailRowKeys.length) {
                this.$message.warning("请先勾选要删除的产品");
                return;
            }

            const removeKeys = new Set(this.selectedDetailRowKeys);
            const nextRows = this.activeDetailRows.filter((item) => !removeKeys.has(this.recordKey(item)));
            this.detailDraftRows = nextRows;
            this.selectedDetailRowKeys = [];
            this.$message.success("清单明细已更新");
        },
        resetPickerFilters() {
            this.pickerFilters = emptyPickerFilters();
            this.pickerCurrentPage = 1;
            this.selectedPickerRowKeys = [];
            this.pickerQuery();
        },
        handlePickerSearch() {
            this.pickerCurrentPage = 1;
            this.pickerQuery();
        },
        normalizeRangeValue(value) {
            return String(value || "").replace(/[^\d]/g, "");
        },
        matchesPickerField(item, field) {
            if (field.type === "range") {
                const start = this.normalizeRangeValue(this.pickerFilters[`${field.key}Start`]);
                const end = this.normalizeRangeValue(this.pickerFilters[`${field.key}End`]);
                if (!start && !end) {
                    return true;
                }

                const current = this.normalizeRangeValue(item[field.key]);
                return current && (!start || current >= start) && (!end || current <= end);
            }

            const value = this.pickerFilters[field.key];
            if (value === undefined || value === null || value === "") {
                return true;
            }

            const current = item[field.key] || "";
            if (field.type === "select") {
                return String(current) === String(value);
            }
            return String(current).toLowerCase().includes(String(value).toLowerCase());
        },
        confirmPickerSelection() {
            if (!this.selectedPickerRowKeys.length) {
                this.$message.warning("请先勾选要添加的产品");
                return;
            }

            const selectedRows = this.pickerLibraryRows.filter((item) => this.selectedPickerRowKeys.includes(this.recordKey(item)));
            const exists = new Set(this.activeDetailRows.map((item) => this.recordKey(item)));
            const nextRows = this.activeDetailRows.concat(selectedRows.filter((item) => !exists.has(this.recordKey(item))).map((item) => ({ ...item })));
            this.detailDraftRows = nextRows;
            this.closePickerModal();
            this.$message.success("产品已添加到清单");
        },
        saveDetailList() {
            const name = this.detailDraftName.trim();
            if (!name) {
                this.$message.warning("请输入清单名");
                return;
            }
            // const detailRows = this.detailDraftRows.map((item) => ({ ...item }));
            // const count = detailRows.length;
            // const itemList = detailRows.map(item => item.id || item.key);
            let itemList = []
            console.log( this.detailDraftRows)
            this.detailDraftRows.forEach(item => {
                itemList.push({
                    collectionDetailId: item.id,
                    collectionDetail: item
                })
            })
            let data = {
                name: name,
                itemList: itemList,
                count: itemList.length
            };

            if (this.detailMode === "create") {
                inventorySave(data).then(response => {
                    this.$message.success("清单保存成功");
                    this.listQuery();
                    this.closeDetailModal();
                }).catch(() => {
                    const newRow = {
                        key: this.detailDraftKey,
                        name,
                        createdAt: new Date().toISOString().slice(0, 10),
                        count
                    };
                    this.listRows = [newRow].concat(this.listRows);
                    this.$set(this.detailRowsMap, this.detailDraftKey, detailRows);
                    this.selectedListRowKeys = [this.detailDraftKey];
                    this.$message.success("清单已保存(Mock)");
                    this.closeDetailModal();
                });
            } else {
                data.id = this.activeListKey;
                inventoryUpdate(data).then(response => {
                    this.$message.success("清单更新成功");
                    this.listQuery();
                    this.closeDetailModal();
                }).catch(() => {
                    this.listRows = this.listRows.map((item) =>
                        item.key === this.activeListKey
                            ? {
                                ...item,
                                name,
                                count
                            }
                            : item
                    );
                    this.$set(this.detailRowsMap, this.activeListKey, detailRows);
                    this.selectedListRowKeys = [this.activeListKey];
                    this.$message.success("清单已保存(Mock)");
                    this.closeDetailModal();
                });
            }
        },
        syncListCount(listKey, count) {
            this.listRows = this.listRows.map((item) => (item.key === listKey ? { ...item, count } : item));
        }
    }
};
</script>

<style scoped>
.collection-list-card {
    border-radius: 10px;
}

.collection-list-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 12px;
}

.collection-list-toolbar__actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
}

.collection-list-toolbar__search {
    width: 320px;
}

.collection-detail-modal__toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 12px;
}

.collection-detail-modal__title {
    display: grid;
    grid-template-columns: auto 380px;
    align-items: center;
    gap: 12px;
}

.collection-detail-modal__title span {
    color: #17365d;
    font-weight: 700;
}

.collection-detail-modal__actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: flex-end;
}

.collection-detail-modal__footer,
.collection-picker-modal__footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 16px;
}

.collection-picker-filter {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 12px 16px;
    margin-bottom: 12px;
}

.collection-picker-filter__item {
    display: grid;
    grid-template-columns: 84px minmax(0, 1fr);
    align-items: center;
    gap: 10px;
}

.collection-picker-filter__label {
    color: #17365d;
    font-weight: 700;
    text-align: right;
}

.collection-picker-range {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    gap: 8px;
}

.collection-picker-range__divider {
    color: #7c8ea6;
}

.collection-picker-filter__actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-bottom: 12px;
}

.collection-thumb {
    width: 88px;
    height: 62px;
    border-radius: 6px;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.35);
}

.collection-thumb--sm {
    width: 84px;
    height: 60px;
}

.collection-thumb--gold {
    background: linear-gradient(135deg, #d3c089 0%, #f4ead0 100%);
}

.collection-thumb--ink {
    background: linear-gradient(135deg, #616d7c 0%, #aab4be 100%);
}

.collection-thumb--forest {
    background: linear-gradient(135deg, #6d8368 0%, #b7c8a7 100%);
}

.collection-thumb--rose {
    background: linear-gradient(135deg, #cfb49f 0%, #f1e3cf 100%);
}

.collection-thumb--plain {
    background: linear-gradient(135deg, #9aa6b4 0%, #d8e0e8 100%);
}

.collection-link {
    color: var(--brand-color);
    font-weight: 600;
}

.collection-status {
    display: inline-flex;
    align-items: center;
    padding: 2px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
}

.collection-status--success {
    color: #237804;
    background: #f6ffed;
}

.collection-status--warning {
    color: #d46b08;
    background: #fff7e6;
}
</style>