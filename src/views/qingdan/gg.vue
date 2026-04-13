<template>
    <div class="compact-list-page collection-list-page" style="padding: 20px;">
        <el-card class="page-card collection-list-card" shadow="never">
            <div class="collection-list-toolbar">
                <div class="collection-list-toolbar__actions">
                    <el-button class="ocean-action" @click="openCreateModal">新增</el-button>
                    <el-button class="soft-action" @click="openEditModal">修改</el-button>
                    <el-button class="soft-action" @click="openDetailModal">查看明细</el-button>
                    <el-button class="soft-action" @click="copySelectedList(false)">复制</el-button>
                    <el-button class="soft-action" @click="copySelectedList(true)">复制副本</el-button>
                    <el-button class="soft-action" @click="deleteSelectedList">删除</el-button>
                </div>

                <el-input v-model="listKeyword" class="collection-list-toolbar__search" placeholder="请输入清单名关键字"
                    @keyup.enter.native="handleListSearch">
                    <el-button slot="append" icon="el-icon-search" @click="handleListSearch"></el-button>
                </el-input>
            </div>

            <el-table :data="pagedListRows" :row-key="recordKey" @selection-change="handleListSelectionChange"
                style="width: 100%">
                <el-table-column type="selection" width="55" align="center" />
                <el-table-column label="序" width="80" align="center">
                    <template slot-scope="scope">
                        {{ scope.$index + 1 + (listCurrentPage - 1) * listPageSize }}
                    </template>
                </el-table-column>
                <el-table-column label="清单名" prop="name" min-width="420" />
                <el-table-column label="创建时间" prop="createdAt" min-width="220" />
                <el-table-column label="藏品数" prop="count" min-width="140" />
            </el-table>

            <el-pagination class="collection-pagination" @size-change="handleListSizeChange"
                @current-change="handleListPageChange" :current-page="listCurrentPage" :page-sizes="[20, 50, 100]"
                :page-size="listPageSize" layout="total, sizes, prev, pager, next, jumper"
                :total="filteredListRows.length" />
        </el-card>

        <el-dialog :visible.sync="detailVisible" :title="detailModalTitle" width="1580px" destroy-on-close
            @close="closeDetailModal">
            <div class="collection-detail-modal">
                <div class="collection-detail-modal__toolbar">
                    <div class="collection-detail-modal__title">
                        <span>清单名</span>
                        <el-input v-model="detailDraftName" :disabled="detailMode === 'view'" />
                    </div>

                    <div class="collection-detail-modal__actions">
                        <el-button class="ocean-action" icon="el-icon-plus" @click="openPickerModal">新增</el-button>
                        <el-button class="soft-action" icon="el-icon-delete"
                            @click="deleteSelectedDetailRows">删除</el-button>
                        <el-button class="violet-action" icon="el-icon-document" @click="saveDetailList">保存清单</el-button>
                        <el-button class="soft-action" icon="el-icon-printer" @click="printDetail">打印 /
                            另存为PDF</el-button>
                        <el-button class="soft-action" icon="el-icon-download" @click="exportWord">导出WORD</el-button>
                    </div>
                </div>

                <el-table :data="activeDetailRows" :row-key="recordKey" @selection-change="handleDetailSelectionChange"
                    max-height="480" style="width: 100%">
                    <el-table-column type="selection" width="55" align="center" />
                    <el-table-column label="序" width="70" align="center" fixed="left">
                        <template slot-scope="scope">
                            {{ scope.$index + 1 }}
                        </template>
                    </el-table-column>
                    <el-table-column label="藏品名称" prop="name" width="220">
                        <template slot-scope="scope">
                            <a class="collection-link">{{ scope.row.name }}</a>
                        </template>
                    </el-table-column>
                    <el-table-column label="类别一级" prop="category1" width="110" />
                    <el-table-column label="类别二级" prop="category2" width="130" />
                    <el-table-column label="类别三级" prop="category3" width="110" />
                    <el-table-column label="创作年代" prop="creationYear" width="110" />
                    <el-table-column label="质地" prop="material" width="90" />
                    <el-table-column label="尺寸(cm)" prop="size" width="260" />
                    <el-table-column label="实际数量" prop="actualCount" width="90" />
                    <el-table-column label="藏品登记号" prop="registerNo" width="120" />
                    <el-table-column label="作者" prop="author" width="100" />
                    <el-table-column label="形态形制" prop="form" width="100" />
                    <el-table-column label="价值级别" prop="valueLevel" width="100" />
                    <el-table-column label="图片" width="120">
                        <template slot-scope="scope">
                            <div class="collection-thumb"
                                :class="`collection-thumb--${scope.row.thumbTone || 'plain'}`"></div>
                        </template>
                    </el-table-column>
                </el-table>

                <div class="collection-detail-modal__footer">
                    <el-button class="soft-action" @click="closeDetailModal">取消</el-button>
                    <el-button type="primary" class="ocean-action" @click="saveDetailList">确定</el-button>
                </div>
            </div>
        </el-dialog>

        <el-dialog :visible.sync="pickerVisible" title="藏品" width="1600px" destroy-on-close
            @close="closePickerModal">
            <div class="collection-picker-modal">
                <div class="collection-picker-filter">
                    <div v-for="field in pickerFilterFields" :key="field.key" class="collection-picker-filter__item">
                        <div class="collection-picker-filter__label">{{ field.label }}</div>
                        <div class="collection-picker-filter__control">
                            <el-input v-if="field.type === 'input'" v-model="pickerFilters[field.key]"
                                :placeholder="field.placeholder" />

                            <el-select v-else-if="field.type === 'select'" v-model="pickerFilters[field.key]"
                                clearable :placeholder="field.placeholder" style="width: 100%">
                                <el-option v-for="option in field.options" :key="option" :label="option"
                                    :value="option" />
                            </el-select>

                            <div v-else class="collection-picker-range">
                                <el-input v-model="pickerFilters[`${field.key}Start`]"
                                    :placeholder="field.placeholders[0]" />
                                <span class="collection-picker-range__divider">~</span>
                                <el-input v-model="pickerFilters[`${field.key}End`]"
                                    :placeholder="field.placeholders[1]" />
                            </div>
                        </div>
                    </div>
                </div>

                <div class="collection-picker-filter__actions">
                    <el-button class="soft-action" @click="resetPickerFilters">重置</el-button>
                    <el-button type="primary" class="ocean-action" icon="el-icon-search"
                        @click="handlePickerSearch">查询</el-button>
                </div>

                <el-table :data="pagedPickerRows" :row-key="recordKey"
                    @selection-change="handlePickerSelectionChange" max-height="470" style="width: 100%">
                    <el-table-column type="selection" width="55" align="center" />
                    <el-table-column label="序" width="70" align="center" fixed="left">
                        <template slot-scope="scope">
                            {{ scope.$index + 1 + (pickerCurrentPage - 1) * pickerPageSize }}
                        </template>
                    </el-table-column>
                    <el-table-column label="藏品名称" prop="name" width="200" />
                    <el-table-column label="类别一级" prop="category1" width="110" />
                    <el-table-column label="类别二级" prop="category2" width="130" />
                    <el-table-column label="类别三级" prop="category3" width="110" />
                    <el-table-column label="创作年代" prop="creationYear" width="110" />
                    <el-table-column label="质地" prop="material" width="90" />
                    <el-table-column label="尺寸" prop="size" width="230" />
                    <el-table-column label="实际数量" prop="actualCount" width="90" />
                    <el-table-column label="来源" prop="source" width="100" />
                    <el-table-column label="藏品来源" prop="collectionSource" width="180" />
                    <el-table-column label="入藏日期" prop="storageDate" width="110" />
                    <el-table-column label="藏品登记号" prop="registerNo" width="110" />
                    <el-table-column label="作者" prop="author" width="100" />
                    <el-table-column label="形态形制" prop="form" width="100" />
                    <el-table-column label="主题" prop="subject" width="120" />
                    <el-table-column label="价值级别" prop="valueLevel" width="100" />
                    <el-table-column label="图片" width="100">
                        <template slot-scope="scope">
                            <div class="collection-thumb collection-thumb--sm"
                                :class="`collection-thumb--${scope.row.thumbTone || 'plain'}`"></div>
                        </template>
                    </el-table-column>
                    <el-table-column label="库存状态" width="100">
                        <template slot-scope="scope">
                            <span class="collection-status"
                                :class="`collection-status--${scope.row.storageStatus === '在库' ? 'success' : 'warning'}`">{{
                                    scope.row.storageStatus }}</span>
                        </template>
                    </el-table-column>
                    <el-table-column label="库存单位(机构)" prop="storageOrg" width="140" />
                </el-table>

                <el-pagination class="collection-pagination" @size-change="handlePickerSizeChange"
                    @current-change="handlePickerPageChange" :current-page="pickerCurrentPage"
                    :page-sizes="[20, 50, 100]" :page-size="pickerPageSize"
                    layout="total, sizes, prev, pager, next, jumper" :total="filteredPickerRows.length" />

                <div class="collection-picker-modal__footer">
                    <el-button class="soft-action" @click="closePickerModal">取消</el-button>
                    <el-button type="primary" class="ocean-action" @click="confirmPickerSelection">确定</el-button>
                </div>
            </div>
        </el-dialog>
    </div>
</template>

<script>
const pickerFilterFields = [
    { key: "scope", label: "范围", type: "select", placeholder: "点击选择", options: ["省级馆藏", "馆内典藏", "专题征集", "外借回库"] },
    { key: "name", label: "藏品名称", type: "input", placeholder: "请输入关键字" },
    { key: "category1", label: "藏品类别", type: "select", placeholder: "点击选择", options: ["绘画", "书法", "摄影", "文献"] },
    { key: "creationYear", label: "创作年代", type: "range", placeholders: ["yyyymm", "yyyymm"] },
    { key: "source", label: "来源", type: "select", placeholder: "请选择", options: ["购买", "捐赠", "项目征集", "家属捐赠"] },
    { key: "collectionSource", label: "藏品来源", type: "input", placeholder: "请输入关键字" },
    { key: "storageDate", label: "入藏日期", type: "range", placeholders: ["yyyymm", "yyyymm"] },
    { key: "registerNo", label: "藏品登记号", type: "input", placeholder: "请输入关键字" },
    { key: "author", label: "作者", type: "input", placeholder: "请输入关键字" },
    { key: "form", label: "形态形制", type: "input", placeholder: "请输入关键字" },
    { key: "subject", label: "主题", type: "input", placeholder: "请输入关键字" },
    { key: "valueLevel", label: "价值级别", type: "select", placeholder: "请选择", options: ["未定级", "一级", "二级", "一般"] },
    { key: "storageStatus", label: "库存状态", type: "select", placeholder: "请选择", options: ["在库", "申请中", "出库中"] }
];

const collectionLibraryRows = [
    {
        key: "cl-item-1",
        scope: "省级馆藏",
        name: "金松中国画尺八杭州认祖图",
        category1: "绘画",
        category2: "中国画含水墨画",
        category3: "人物",
        creationYear: "2004XXXX",
        material: "纸本",
        size: "画心：长，32厘米；宽，200厘米",
        actualCount: 1,
        source: "购买",
        collectionSource: "十届全国美展展览购",
        storageDate: "20041101",
        registerNo: "1",
        author: "金松",
        technique: "白描",
        form: "托片",
        subject: "尺八杭州认祖",
        valueLevel: "未定级",
        storageStatus: "在库",
        storageOrg: "浙江美术馆",
        thumbTone: "gold",
        thumbLabel: "图"
    },
    {
        key: "cl-item-2",
        scope: "省级馆藏",
        name: "池沙鸿中国画浙南古山道",
        category1: "绘画",
        category2: "中国画含水墨画",
        category3: "人物",
        creationYear: "2004XXXX",
        material: "纸本",
        size: "画心：长，191厘米；宽，180厘米 外边：长，200厘米；宽，189厘米",
        actualCount: 1,
        source: "购买",
        collectionSource: "国美展展览购买",
        storageDate: "20041101",
        registerNo: "2",
        author: "池沙鸿",
        technique: "写意",
        form: "镜片",
        subject: "浙南古山道……",
        valueLevel: "未定级",
        storageStatus: "申请中",
        storageOrg: "浙江美术馆",
        thumbTone: "ink",
        thumbLabel: "图"
    },
    {
        key: "cl-item-3",
        scope: "省级馆藏",
        name: "叶必武中国画爽秋",
        category1: "绘画",
        category2: "中国画含水墨画",
        category3: "人物",
        creationYear: "XXXXXXXX",
        material: "纸本",
        size: "画心：长，175厘米；宽，141厘米 外边：长，205厘米；宽，156厘米",
        actualCount: 1,
        source: "购买",
        collectionSource: "国美展展览购买",
        storageDate: "20041101",
        registerNo: "3",
        author: "叶必武",
        technique: "设色",
        form: "镜片",
        subject: "群鸭",
        valueLevel: "未定级",
        storageStatus: "在库",
        storageOrg: "浙江美术馆",
        thumbTone: "forest",
        thumbLabel: "图"
    },
    {
        key: "cl-item-4",
        scope: "馆内典藏",
        name: "邓先仙中国画春",
        category1: "绘画",
        category2: "中国画含水墨画",
        category3: "人物",
        creationYear: "2004XXXX",
        material: "纸本",
        size: "画心：长，37厘米；宽，32厘米",
        actualCount: 1,
        source: "购买",
        collectionSource: "国美展展览购买",
        storageDate: "20041101",
        registerNo: "4(4_1)",
        author: "邓先仙",
        technique: "设色",
        form: "托片",
        subject: "人物花卉",
        valueLevel: "未定级",
        storageStatus: "在库",
        storageOrg: "浙江美术馆",
        thumbTone: "rose",
        thumbLabel: "图"
    },
    {
        key: "cl-item-5",
        scope: "馆内典藏",
        name: "邓先仙中国画夏",
        category1: "绘画",
        category2: "中国画含水墨画",
        category3: "人物",
        creationYear: "2004XXXX",
        material: "纸本",
        size: "画心：长，37厘米；宽，32厘米",
        actualCount: 1,
        source: "购买",
        collectionSource: "国美展展览购买",
        storageDate: "20041101",
        registerNo: "4(4_2)",
        author: "邓先仙",
        technique: "设色",
        form: "托片",
        subject: "人物花卉",
        valueLevel: "未定级",
        storageStatus: "申请中",
        storageOrg: "浙江美术馆",
        thumbTone: "gold",
        thumbLabel: "图"
    },
    {
        key: "cl-item-6",
        scope: "馆内典藏",
        name: "吴冠中油画半圈",
        category1: "绘画",
        category2: "油画含丙烯画",
        category3: "风景",
        creationYear: "1998XXXX",
        material: "布面",
        size: "画心：长，50厘米；宽，60厘米 外框：长，76厘米；宽，86厘米；厚，8厘米",
        actualCount: 1,
        source: "国美展展览购买",
        collectionSource: "馆藏专题征集",
        storageDate: "19981108",
        registerNo: "2606",
        author: "吴冠中",
        technique: "设色",
        form: "镜框",
        subject: "半圈",
        valueLevel: "一级",
        storageStatus: "在库",
        storageOrg: "浙江美术馆",
        thumbTone: "forest",
        thumbLabel: "图"
    },
    {
        key: "cl-item-7",
        scope: "馆内典藏",
        name: "吴冠中油画春",
        category1: "绘画",
        category2: "油画含丙烯画",
        category3: "风景",
        creationYear: "1999XXXX",
        material: "布面",
        size: "画心：长，73厘米；宽，91厘米 外框：长，99厘米；宽，117厘米；厚，7.5厘米",
        actualCount: 1,
        source: "国美展展览购买",
        collectionSource: "馆藏专题征集",
        storageDate: "19990516",
        registerNo: "2607",
        author: "吴冠中",
        technique: "设色",
        form: "镜框",
        subject: "人物花卉",
        valueLevel: "一级",
        storageStatus: "在库",
        storageOrg: "浙江美术馆",
        thumbTone: "gold",
        thumbLabel: "图"
    },
    {
        key: "cl-item-8",
        scope: "馆内典藏",
        name: "吴冠中油画岸",
        category1: "绘画",
        category2: "油画含丙烯画",
        category3: "风景",
        creationYear: "2002XXXX",
        material: "布面",
        size: "画心：长，70厘米；宽，60厘米 外框：长，96厘米；宽，86厘米；厚，7厘米",
        actualCount: 1,
        source: "国美展展览购买",
        collectionSource: "馆藏专题征集",
        storageDate: "20020418",
        registerNo: "2608",
        author: "吴冠中",
        technique: "设色",
        form: "镜框",
        subject: "岸",
        valueLevel: "一级",
        storageStatus: "在库",
        storageOrg: "浙江美术馆",
        thumbTone: "rose",
        thumbLabel: "图"
    },
    {
        key: "cl-item-9",
        scope: "馆内典藏",
        name: "吴冠中油画江南旧梦",
        category1: "绘画",
        category2: "油画含丙烯画",
        category3: "风景",
        creationYear: "2008XXXX",
        material: "布面",
        size: "画心：长，70厘米；宽，90厘米 外框：长，96厘米；宽，116厘米；厚，8厘米",
        actualCount: 1,
        source: "国美展展览购买",
        collectionSource: "馆藏专题征集",
        storageDate: "20080305",
        registerNo: "2609",
        author: "吴冠中",
        technique: "设色",
        form: "镜框",
        subject: "江南旧梦",
        valueLevel: "一级",
        storageStatus: "在库",
        storageOrg: "浙江美术馆",
        thumbTone: "ink",
        thumbLabel: "图"
    },
    {
        key: "cl-item-10",
        scope: "专题征集",
        name: "吴冠中油画岸边",
        category1: "绘画",
        category2: "油画含丙烯画",
        category3: "风景",
        creationYear: "2001XXXX",
        material: "布面",
        size: "画心：长，66厘米；宽，88厘米 外框：长，90厘米；宽，112厘米；厚，7厘米",
        actualCount: 1,
        source: "国美展展览购买",
        collectionSource: "馆藏专题征集",
        storageDate: "20010112",
        registerNo: "2610",
        author: "吴冠中",
        technique: "设色",
        form: "镜框",
        subject: "岸边",
        valueLevel: "一级",
        storageStatus: "在库",
        storageOrg: "浙江美术馆",
        thumbTone: "forest",
        thumbLabel: "图"
    }
];

const collectionListSeed = [
    { key: "list-1", name: "吴冠中·副本", createdAt: "2025-10-17", count: 10 },
    { key: "list-2", name: "吴冠中", createdAt: "2025-10-17", count: 10 },
    { key: "list-3", name: "吴冠中", createdAt: "2025-10-16", count: 5 },
    { key: "list-4", name: "10.25.副本", createdAt: "2023-10-26", count: 35 },
    { key: "list-5", name: "10.25", createdAt: "2023-10-26", count: 35 },
    { key: "list-6", name: "书法.副本", createdAt: "2023-10-25", count: 2 },
    { key: "list-7", name: "10.25", createdAt: "2023-10-25", count: 300 },
    { key: "list-8", name: "书法", createdAt: "2023-10-23", count: 2 },
    { key: "list-9", name: "中国画", createdAt: "2023-10-23", count: 1 }
];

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
    scope: undefined,
    name: "",
    category1: undefined,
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
    valueLevel: undefined,
    storageStatus: undefined
});

export default {
    name: "CollectionList",
    data() {
        return {
            pickerFilterFields,
            listRows: collectionListSeed.map((item) => ({ ...item })),
            detailRowsMap: buildDetailMap(),
            listKeyword: "",
            selectedListRows: [],
            detailVisible: false,
            activeListKey: "",
            detailDraftKey: "",
            detailDraftName: "",
            detailDraftRows: [],
            detailMode: "view",
            selectedDetailRows: [],
            pickerVisible: false,
            pickerFilters: emptyPickerFilters(),
            selectedPickerRows: [],
            pickerLibraryRows: collectionLibraryRows.map((item) => ({ ...item })),
            listCurrentPage: 1,
            listPageSize: 20,
            pickerCurrentPage: 1,
            pickerPageSize: 20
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
        pagedListRows() {
            const start = (this.listCurrentPage - 1) * this.listPageSize;
            return this.filteredListRows.slice(start, start + this.listPageSize);
        },
        selectedListRowKeys() {
            return this.selectedListRows.map((item) => item.key);
        },
        activeDetailRows() {
            return this.detailDraftRows;
        },
        detailModalTitle() {
            if (this.detailMode === "create") {
                return "新增清单";
            }
            if (this.detailMode === "edit") {
                return "修改清单";
            }
            return "清单明细";
        },
        filteredPickerRows() {
            return this.pickerLibraryRows.filter((item) => this.pickerFilterFields.every((field) => this.matchesPickerField(item, field)));
        },
        pagedPickerRows() {
            const start = (this.pickerCurrentPage - 1) * this.pickerPageSize;
            return this.filteredPickerRows.slice(start, start + this.pickerPageSize);
        }
    },
    methods: {
        recordKey(record) {
            return record.key || record.name;
        },
        handleListSearch() {
            this.listCurrentPage = 1;
        },
        handleListSelectionChange(selection) {
            this.selectedListRows = selection;
        },
        handleDetailSelectionChange(selection) {
            this.selectedDetailRows = selection;
        },
        handlePickerSelectionChange(selection) {
            this.selectedPickerRows = selection;
        },
        handleListSizeChange(size) {
            this.listPageSize = size;
            this.listCurrentPage = 1;
        },
        handleListPageChange(page) {
            this.listCurrentPage = page;
        },
        handlePickerSizeChange(size) {
            this.pickerPageSize = size;
            this.pickerCurrentPage = 1;
        },
        handlePickerPageChange(page) {
            this.pickerCurrentPage = page;
        },
        getSelectedListRows() {
            return this.selectedListRows;
        },
        createListKey() {
            return `list-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
        },
        hydrateDetailDraft(row, mode = "view") {
            this.detailMode = mode;
            this.activeListKey = row ? row.key : "";
            this.detailDraftKey = row ? row.key : this.createListKey();
            this.detailDraftName = row ? row.name : "";
            this.detailDraftRows = row ? (this.detailRowsMap[row.key] || []).map((item) => ({ ...item })) : [];
            this.selectedDetailRows = [];
            this.detailVisible = true;
        },
        openCreateModal() {
            this.hydrateDetailDraft(null, "create");
        },
        openEditModal() {
            const selected = this.getSelectedListRows();
            if (selected.length !== 1) {
                this.$message.warning("请选择一条清单数据进行修改");
                return;
            }
            this.hydrateDetailDraft(selected[0], "edit");
        },
        openDetailModal() {
            const selected = this.getSelectedListRows();
            if (selected.length !== 1) {
                this.$message.warning("请选择一条清单数据查看明细");
                return;
            }
            this.hydrateDetailDraft(selected[0], "view");
        },
        closeDetailModal() {
            this.detailVisible = false;
            this.selectedDetailRows = [];
            this.pickerVisible = false;
            this.detailDraftName = "";
            this.detailDraftRows = [];
            this.detailDraftKey = "";
            this.detailMode = "view";
        },
        copySelectedList(asDuplicate) {
            const selected = this.getSelectedListRows();
            if (!selected.length) {
                this.$message.warning("请先勾选需要复制的清单");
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
            this.$message.success(asDuplicate ? "清单副本已生成" : "清单已复制");
        },
        deleteSelectedList() {
            if (!this.selectedListRowKeys.length) {
                this.$message.warning("请先勾选需要删除的清单");
                return;
            }

            const removeKeys = new Set(this.selectedListRowKeys);
            this.listRows = this.listRows.filter((item) => !removeKeys.has(item.key));
            this.selectedListRowKeys.forEach((key) => {
                this.$delete(this.detailRowsMap, key);
            });
            this.selectedListRows = [];
            this.$message.success("清单已删除");
        },
        saveSelectedList() {
            const selected = this.getSelectedListRows();
            if (!selected.length) {
                this.$message.warning("请先勾选需要保存的清单");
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
            this.$message.success("打印 / 另存为PDF任务已创建");
        },
        exportWord() {
            this.$message.success("Word导出任务已创建");
        },
        openPickerModal() {
            this.selectedPickerRows = [];
            this.pickerCurrentPage = 1;
            this.pickerVisible = true;
        },
        closePickerModal() {
            this.pickerVisible = false;
            this.selectedPickerRows = [];
        },
        deleteSelectedDetailRows() {
            if (!this.selectedDetailRows.length) {
                this.$message.warning("请先勾选需要删除的藏品");
                return;
            }

            const removeKeys = new Set(this.selectedDetailRows.map((item) => item.key));
            const nextRows = this.activeDetailRows.filter((item) => !removeKeys.has(item.key));
            this.detailDraftRows = nextRows;
            this.selectedDetailRows = [];
            this.$message.success("清单明细已更新");
        },
        resetPickerFilters() {
            this.pickerFilters = emptyPickerFilters();
            this.pickerCurrentPage = 1;
            this.selectedPickerRows = [];
        },
        handlePickerSearch() {
            this.pickerCurrentPage = 1;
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
            if (!this.selectedPickerRows.length) {
                this.$message.warning("请先勾选需要添加的藏品");
                return;
            }

            const exists = new Set(this.activeDetailRows.map((item) => item.key));
            const nextRows = this.activeDetailRows.concat(this.selectedPickerRows.filter((item) => !exists.has(item.key)).map((item) => ({ ...item })));
            this.detailDraftRows = nextRows;
            this.closePickerModal();
            this.$message.success("藏品已添加到清单");
        },
        saveDetailList() {
            const name = this.detailDraftName.trim();
            if (!name) {
                this.$message.warning("请输入清单名称");
                return;
            }

            const detailRows = this.detailDraftRows.map((item) => ({ ...item }));
            const count = detailRows.length;

            if (this.detailMode === "create") {
                const newRow = {
                    key: this.detailDraftKey,
                    name,
                    createdAt: new Date().toISOString().slice(0, 10),
                    count
                };
                this.listRows = [newRow].concat(this.listRows);
                this.$set(this.detailRowsMap, this.detailDraftKey, detailRows);
            } else {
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
            }

            this.$message.success("清单已保存");
            this.closeDetailModal();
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

.collection-pagination {
    margin-top: 16px;
    text-align: right;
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

@media (max-width: 1400px) {
    .collection-picker-filter {
        grid-template-columns: repeat(4, minmax(0, 1fr));
    }
}

@media (max-width: 1100px) {

    .collection-list-toolbar,
    .collection-detail-modal__toolbar {
        flex-direction: column;
        align-items: stretch;
    }

    .collection-list-toolbar__search {
        width: 100%;
    }

    .collection-detail-modal__title {
        grid-template-columns: minmax(0, 1fr);
    }

    .collection-picker-filter {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 768px) {
    .collection-picker-filter {
        grid-template-columns: minmax(0, 1fr);
    }

    .collection-picker-filter__item {
        grid-template-columns: minmax(0, 1fr);
    }

    .collection-picker-filter__label {
        text-align: left;
    }
}
</style>