<template>
    <div class="compact-list-page collection-search-page"  style="padding: 20px;">
        <el-card class="page-card query-card" :body-style="{ padding: '16px' }" shadow="never">
            <el-form :model="filters" label-width="82px" size="small">
                <!-- 第一行：始终显示 -->
                <el-row :gutter="20">
                    <el-col :span="6">
                        <el-form-item label="范围">
                            <el-select v-model="filters.scope" placeholder="点击选择" clearable style="width:100%">
                                <el-option v-for="item in scopeOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="6">
                        <el-form-item label="藏品名称">
                            <el-input v-model="filters.collectionName" placeholder="请输入关键字" clearable />
                        </el-form-item>
                    </el-col>
                    <el-col :span="6">
                        <el-form-item label="藏品类别">
                            <el-select v-model="filters.category" placeholder="点击选择" clearable style="width:100%">
                                <el-option v-for="item in categoryOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="6">
                        <el-form-item label="创作年代">
                            <div style="display:flex; align-items:center;">
                                <el-input v-model="filters.creationYearStart" placeholder="开始年月" clearable style="flex:1" />
                                <span style="margin:0 8px;color:#8ca0bb;">~</span>
                                <el-input v-model="filters.creationYearEnd" placeholder="结束年月" clearable style="flex:1" />
                            </div>
                        </el-form-item>
                    </el-col>
                </el-row>

                <!-- 第二行：根据模式显示 -->
                <el-row :gutter="20">
                    <el-col :span="6">
                        <el-form-item label="来源">
                            <el-select v-model="filters.source" placeholder="请选择" clearable style="width:100%">
                                <el-option v-for="item in sourceOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="6">
                        <el-form-item label="藏品来源">
                            <el-input v-model="filters.collectionSource" placeholder="请输入关键字" clearable />
                        </el-form-item>
                    </el-col>
                    
                    <template v-if="showExtendedFilters">
                        <el-col :span="6">
                            <el-form-item label="入藏日期">
                                <div style="display:flex; align-items:center;">
                                    <el-input v-model="filters.storageDateStart" placeholder="开始" clearable style="flex:1" />
                                    <span style="margin:0 8px;color:#8ca0bb;">~</span>
                                    <el-input v-model="filters.storageDateEnd" placeholder="结束" clearable style="flex:1" />
                                </div>
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="登记号">
                                <div style="display:flex; align-items:center;">
                                    <el-input v-model="filters.registerNo" placeholder="主登记号" clearable style="flex:1" />
                                    <span style="margin:0 8px;color:#8ca0bb;">/</span>
                                    <el-input v-model="filters.subRegisterNo" placeholder="子登记号" clearable style="flex:1" />
                                </div>
                            </el-form-item>
                        </el-col>
                    </template>
                </el-row>

                <!-- 第三行：展开模式 -->
                <template v-if="showExtendedFilters">
                    <el-row :gutter="20">
                        <el-col :span="6">
                            <el-form-item label="作者">
                                <el-input v-model="filters.author" placeholder="请输入关键字" clearable />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="形态形制">
                                <el-input v-model="filters.form" placeholder="请输入关键字" clearable />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="主题">
                                <el-input v-model="filters.subject" placeholder="请输入关键字" clearable />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="价值级别">
                                <el-select v-model="filters.valueLevel" placeholder="请选择" clearable style="width:100%">
                                    <el-option v-for="item in valueLevelOptions" :key="item" :label="item" :value="item" />
                                </el-select>
                            </el-form-item>
                        </el-col>
                    </el-row>
                </template>

                <!-- 最后一行：库存状态 + 文本说明 + 操作按钮 -->
                <el-row :gutter="20">
                    <el-col :span="6">
                        <el-form-item label="库存状态">
                            <el-select v-model="filters.storageStatus" placeholder="请选择" clearable style="width:100%">
                                <el-option v-for="item in statusOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="18">
                        <el-form-item label-width="0">
                            <div style="display:flex; justify-content:space-between; align-items:center; width:100%">
                                <div class="query-toolbar__summary" style="margin-left: 20px; font-size: 13px; color: #8ca0bb;">
                                    {{ showExtendedFilters ? "支持组合检索与模糊查询，筛选结果会实时联动下方列表。" : "已切换为精简检索，可点击“展开筛选”查看更多字段。" }}
                                </div>
                                <div class="query-actions" style="display:flex; gap:8px;">
                                    <el-button v-if="fromCallApply" size="small" type="primary" plain @click="goCall">
                                        返回调用申请
                                    </el-button>
                                    <el-button type="text" @click="showExtendedFilters = !showExtendedFilters">
                                        {{ showExtendedFilters ? "收起筛选" : "展开筛选" }}
                                    </el-button>
                                    <el-button size="small" @click="resetFilters">重置</el-button>
                                    <el-button type="primary" size="small" icon="el-icon-search" @click="handleSearch">搜索</el-button>
                                </div>
                            </div>
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
        </el-card>

        <a-card class="page-card table-fill-card collection-list-card" :bordered="false">
            <div class="collection-list-summary">
                <span>共检索到 {{ filteredCollections.length }} 条记录</span>
                <span>已选择 {{ selectedRowKeys.length }} 件藏品</span>
            </div>

            <div class="collection-result-list">
                <div v-for="item in pagedCollections" :key="item.recordKey" class="collection-result-item">
                    <div class="collection-result-item__check">
                        <a-checkbox :checked="selectedRowKeys.includes(item.recordKey)"
                            @change="toggleSelection(item.recordKey, $event.target.checked)" />
                    </div>

                    <div class="collection-result-item__thumb">
                        <div class="thumb-preview thumb-preview--panel" :class="'thumb-preview--' + item.thumbTone">
                            <span>{{ item.thumbLabel }}</span>
                        </div>
                        <div class="collection-result-item__thumb-note">暂未上传图片</div>
                    </div>

                    <div class="collection-result-item__content">
                        <div class="collection-result-item__head">
                            <div class="collection-result-title">
                                <a class="collection-code-link" @click="goDetail(item)">
                                    {{ item.displayCode }}
                                    <span class="collection-code-link__note">(藏品总登记号)</span>
                                </a>
                                <a class="collection-name-link" @click="goDetail(item)">{{ item.name }}</a>
                                <a class="collection-card-link" @click="goDetail(item)">链接藏品卡</a>
                            </div>

                            <div class="collection-result-tags">
                                <span class="collection-result-tag">{{ item.valueLevel }}</span>
                                <span class="collection-result-tag">{{ item.storageStatus }}</span>
                            </div>
                        </div>

                        <div class="collection-result-meta">
                            <div class="collection-result-meta__group">
                                <div class="collection-result-meta__line"><span>类别一级：</span><span>{{ item.categoryLevel1
                                        }}</span></div>
                                <div class="collection-result-meta__line"><span>类别二级：</span><span>{{ item.categoryLevel2
                                        }}</span></div>
                                <div class="collection-result-meta__line"><span>类别三级：</span><span>{{ item.categoryLevel3
                                        }}</span></div>
                                <div class="collection-result-meta__line"><span>创作年代：</span><span>{{ item.creationYear
                                        }}</span>
                                </div>
                                <div class="collection-result-meta__line"><span>质地：</span><span>{{ item.material
                                        }}</span></div>
                            </div>

                            <div class="collection-result-meta__group">
                                <div class="collection-result-meta__line"><span>尺寸：</span><span>{{ item.size }}</span>
                                </div>
                                <div class="collection-result-meta__line"><span>实际数量：</span><span>{{ item.actualCount
                                        }}</span>
                                </div>
                                <div class="collection-result-meta__line"><span>来源：</span><span>{{ item.source }}</span>
                                </div>
                                <div class="collection-result-meta__line"><span>藏品来源：</span><span>{{
                                        item.collectionSource
                                        }}</span></div>
                                <div class="collection-result-meta__line"><span>入藏日期：</span><span>{{ item.storageDate
                                        }}</span>
                                </div>
                            </div>

                            <div class="collection-result-meta__group">
                                <div class="collection-result-meta__line"><span>藏品登记号：</span><span>{{ item.registerNo
                                        }}</span>
                                </div>
                                <div class="collection-result-meta__line"><span>作者：</span><span>{{ item.author }}</span>
                                </div>
                                <div class="collection-result-meta__line"><span>工艺技法：</span><span>{{ item.technique
                                        }}</span>
                                </div>
                                <div class="collection-result-meta__line"><span>形态形制：</span><span>{{ item.form }}</span>
                                </div>
                                <div class="collection-result-meta__line"><span>主题：</span><span>{{ item.subject
                                        }}</span></div>
                                <div class="collection-result-meta__line"><span>库存单位(机构)：</span><span>{{ item.storageOrg
                                        }}</span></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="collection-result-footer">
                <div class="collection-result-footer__total">共{{ filteredCollections.length }}条</div>
                <a-pagination :current="currentPage" :page-size="pageSize" :total="filteredCollections.length"
                    :show-size-changer="true" :show-quick-jumper="true"
                    :page-size-options="['4', '10', '20', '50', '100']" @change="handlePageChange"
                    @showSizeChange="handlePageSizeChange" />
            </div>
        </a-card>
    </div>
</template>

<script>
import { collections } from "@/mock/data";

const CALL_APPLY_ROUTE = "/diaoyong/callpage";

const scopeOptions = ["省级馆藏", "馆内典藏", "专题征集", "外借回库"];
const categoryOptions = ["绘画", "书画", "摄影", "文献"];
const sourceOptions = ["购买", "捐赠", "项目征集", "家属捐赠"];
const statusOptions = ["在库", "申请中", "出库中"];
const valueLevelOptions = ["未定级", "一级", "二级", "一般"];

const tablePresets = [
    {
        displayCode: "001",
        name: "金松中国画尺八杭州认祖图",
        categoryLevel1: "绘画",
        categoryLevel2: "中国画含水墨画",
        categoryLevel3: "人物",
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
        thumbLabel: "瓷"
    },
    {
        displayCode: "002",
        name: "池沙鸿中国画浙南古山道",
        categoryLevel1: "绘画",
        categoryLevel2: "中国画含水墨画",
        categoryLevel3: "人物",
        creationYear: "2004XXXX",
        material: "纸本",
        size: "画心：长，191厘米；宽，180厘米 外边：长，200厘米；宽，189厘米",
        actualCount: 1,
        source: "购买",
        collectionSource: "十届全国美展展览购",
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
        thumbLabel: "瓶"
    },
    {
        displayCode: "003",
        name: "叶必武中国画爽秋",
        categoryLevel1: "绘画",
        categoryLevel2: "中国画含水墨画",
        categoryLevel3: "人物",
        creationYear: "XXXXXXXX",
        material: "纸本",
        size: "画心：长，175厘米；宽，141厘米 外边：长，205厘米；宽，156厘米",
        actualCount: 1,
        source: "购买",
        collectionSource: "十届全国美展展览购",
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
        thumbLabel: "器"
    },
    {
        displayCode: "004",
        name: "邓先仙中国画春",
        categoryLevel1: "绘画",
        categoryLevel2: "中国画含水墨画",
        categoryLevel3: "人物",
        creationYear: "2004XXXX",
        material: "纸本",
        size: "画心：长，37厘米；宽，32厘米",
        actualCount: 1,
        source: "购买",
        collectionSource: "十届全国美展展览购",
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
        thumbLabel: "艺"
    },
    {
        displayCode: "005",
        name: "邓先仙中国画夏",
        categoryLevel1: "绘画",
        categoryLevel2: "中国画含水墨画",
        categoryLevel3: "人物",
        creationYear: "2004XXXX",
        material: "纸本",
        size: "画心：长，37厘米；宽，32厘米",
        actualCount: 1,
        source: "购买",
        collectionSource: "十届全国美展展览购",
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
        thumbLabel: "器"
    },
    {
        displayCode: "006",
        name: "邓先仙中国画秋",
        categoryLevel1: "绘画",
        categoryLevel2: "中国画含水墨画",
        categoryLevel3: "人物",
        creationYear: "2004XXXX",
        material: "纸本",
        size: "画心：长，37厘米；宽，32厘米",
        actualCount: 1,
        source: "购买",
        collectionSource: "十届全国美展展览购",
        storageDate: "20041101",
        registerNo: "4(4_3)",
        author: "邓先仙",
        technique: "设色",
        form: "托片",
        subject: "人物花卉",
        valueLevel: "未定级",
        storageStatus: "申请中",
        storageOrg: "浙江美术馆",
        thumbTone: "ink",
        thumbLabel: "藏"
    },
    {
        displayCode: "007",
        name: "邓先仙中国画冬",
        categoryLevel1: "绘画",
        categoryLevel2: "中国画含水墨画",
        categoryLevel3: "人物",
        creationYear: "2004XXXX",
        material: "纸本",
        size: "画心：长，37厘米；宽，32厘米",
        actualCount: 1,
        source: "购买",
        collectionSource: "十届全国美展展览购",
        storageDate: "20041101",
        registerNo: "5",
        author: "邓先仙",
        technique: "设色",
        form: "托片",
        subject: "人物花卉",
        valueLevel: "未定级",
        storageStatus: "在库",
        storageOrg: "浙江美术馆",
        thumbTone: "forest",
        thumbLabel: "品"
    },
    {
        displayCode: "008",
        name: "金松中国画杭州认祖图稿",
        categoryLevel1: "绘画",
        categoryLevel2: "中国画含水墨画",
        categoryLevel3: "人物",
        creationYear: "2004XXXX",
        material: "纸本",
        size: "画心：长，40厘米；宽，200厘米",
        actualCount: 1,
        source: "国美展展览购买",
        collectionSource: "十届全国美展展览购",
        storageDate: "20041101",
        registerNo: "6",
        author: "金松",
        technique: "白描",
        form: "托片",
        subject: "杭州认祖图稿",
        valueLevel: "未定级",
        storageStatus: "在库",
        storageOrg: "浙江美术馆",
        thumbTone: "rose",
        thumbLabel: "器"
    }
];

function buildRows(sourceData) {
    return tablePresets.map((preset, index) => {
        const detail = sourceData[index % sourceData.length];
        return {
            ...detail,
            ...preset,
            recordKey: `${detail.id}-${index + 1}`,
            detailId: detail.id
        };
    });
}

export default {
    name: "CollectionSearch",
    data() {
        return {
            scopeOptions,
            categoryOptions,
            sourceOptions,
            statusOptions,
            valueLevelOptions,
            showExtendedFilters: true,
            currentPage: 1,
            pageSize: 4,
            filters: {
                scope: undefined,
                collectionName: "",
                category: undefined,
                creationYearStart: "",
                creationYearEnd: "",
                source: undefined,
                collectionSource: "",
                storageDateStart: "",
                storageDateEnd: "",
                registerNo: "",
                subRegisterNo: "",
                author: "",
                form: "",
                subject: "",
                valueLevel: undefined,
                storageStatus: undefined
            },
            selectedRowKeys: [],
            sourceData: buildRows(collections)
        };
    },
    computed: {
        fromCallApply() {
            return (this.$route.query || {}).from === "call";
        },
        returnCallQuery() {
            const query = {};
            const routeQuery = this.$route.query || {};
            if (routeQuery.draftId) {
                query.id = routeQuery.draftId;
            }
            if (routeQuery.record) {
                query.record = routeQuery.record;
            }
            return query;
        },
        filteredCollections() {
            return this.sourceData.filter((item) => {
                return (
                    this.includes(item.name, this.filters.collectionName) &&
                    this.includes(item.collectionSource, this.filters.collectionSource) &&
                    this.includes(item.registerNo, this.filters.registerNo) &&
                    this.includes(item.author, this.filters.author) &&
                    this.includes(item.form, this.filters.form) &&
                    this.includes(item.subject, this.filters.subject) &&
                    this.equals(item.scope, this.filters.scope) &&
                    this.equals(item.categoryLevel1, this.filters.category) &&
                    this.equals(item.source, this.filters.source) &&
                    this.equals(item.valueLevel, this.filters.valueLevel) &&
                    this.equals(item.storageStatus, this.filters.storageStatus) &&
                    this.matchRange(item.creationYear, this.filters.creationYearStart, this.filters.creationYearEnd) &&
                    this.matchRange(item.storageDate, this.filters.storageDateStart, this.filters.storageDateEnd)
                );
            });
        },
        pagedCollections() {
            const start = (this.currentPage - 1) * this.pageSize;
            return this.filteredCollections.slice(start, start + this.pageSize);
        }
    },
    watch: {
        filteredCollections(list) {
            const maxPage = Math.max(1, Math.ceil(list.length / this.pageSize));
            if (this.currentPage > maxPage) {
                this.currentPage = maxPage;
            }
        }
    },
    methods: {
        includes(source, keyword) {
            return !keyword || String(source || "").toLowerCase().indexOf(String(keyword).toLowerCase()) > -1;
        },
        equals(source, target) {
            return !target || source === target;
        },
        matchRange(source, start, end) {
            if (!start && !end) return true;
            const raw = String(source || "").replace(/[^0-9]/g, "");
            const begin = String(start || "").replace(/[^0-9]/g, "");
            const finish = String(end || "").replace(/[^0-9]/g, "");
            return (!begin || raw >= begin) && (!finish || raw <= finish);
        },
        handleSearch() {
            this.currentPage = 1;
        },
        handlePageChange(page, pageSize) {
            this.currentPage = page;
            this.pageSize = pageSize;
        },
        handlePageSizeChange(page, size) {
            this.currentPage = 1;
            this.pageSize = size;
        },
        toggleSelection(key, checked) {
            if (checked) {
                this.selectedRowKeys = Array.from(new Set([...this.selectedRowKeys, key]));
            } else {
                this.selectedRowKeys = this.selectedRowKeys.filter((item) => item !== key);
            }
        },
        resetFilters() {
            this.filters = {
                scope: undefined,
                collectionName: "",
                category: undefined,
                creationYearStart: "",
                creationYearEnd: "",
                source: undefined,
                collectionSource: "",
                storageDateStart: "",
                storageDateEnd: "",
                registerNo: "",
                subRegisterNo: "",
                author: "",
                form: "",
                subject: "",
                valueLevel: undefined,
                storageStatus: undefined
            };
            this.currentPage = 1;
            this.selectedRowKeys = [];
        },
        saveCallList() {
            this.$message.success(`已保存 ${this.selectedRowKeys.length} 件藏品到调用清单`);
        },
        goDetail(record) {
            this.$router.push({ path: "/collections/detail", query: { id: record.detailId } });
        },
        goCall() {
            this.$router.push({
                path: CALL_APPLY_ROUTE,
                query: this.returnCallQuery
            });
        }
    }
};
</script>

<style scoped>
.collection-search-page {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.query-card {
    background:
        radial-gradient(circle at top right, rgba(88, 156, 255, 0.08), transparent 26%),
        linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(249, 251, 255, 0.98) 100%);
}

.query-toolbar {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.query-toolbar__row {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px 28px;
    align-items: center;
}

.query-toolbar__row--actions {
    grid-template-columns: minmax(0, 1fr) minmax(260px, 1fr) auto;
}

.query-field {
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 12px;
}

.query-field__label {
    flex: 0 0 82px;
    color: #1f3555;
    font-size: 13px;
    font-weight: 700;
    text-align: right;
    line-height: 32px;
}

.query-field__control {
    flex: 1;
    min-width: 0;
}

.query-field__control :deep(.ant-select) {
    width: 100%;
}

.query-range {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 18px minmax(0, 1fr);
    gap: 8px;
    align-items: center;
}

.query-range__divider {
    color: #8ca0bb;
    font-size: 13px;
    text-align: center;
}

.query-toolbar__summary {
    color: var(--text-secondary);
    line-height: 1.6;
}

.query-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    justify-content: flex-end;
    white-space: nowrap;
}

.collection-list-card {
    display: flex;
    flex-direction: column;
}

.collection-list-summary {
    display: flex;
    align-items: center;
    gap: 16px;
    color: var(--text-secondary);
    font-size: 13px;
    margin-bottom: 10px;
}

.collection-result-list {
    display: flex;
    flex-direction: column;
}

.collection-result-item {
    display: grid;
    grid-template-columns: 30px 112px minmax(0, 1fr);
    gap: 18px;
    padding: 18px 4px;
    border-bottom: 1px dashed #d8dee9;
}

.collection-result-item__check {
    padding-top: 6px;
}

.collection-result-item__thumb {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
}

.thumb-preview {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(201, 213, 227, 0.9);
    color: rgba(255, 255, 255, 0.95);
    font-size: 18px;
    font-weight: 700;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
}

.thumb-preview--panel {
    width: 96px;
    height: 96px;
    border-radius: 8px;
}

.thumb-preview--gold {
    background: linear-gradient(145deg, #e7d9b3 0%, #cdb48a 100%);
}

.thumb-preview--ink {
    background: linear-gradient(145deg, #7d8794 0%, #49515d 100%);
}

.thumb-preview--forest {
    background: linear-gradient(145deg, #9fa979 0%, #6d7950 100%);
}

.thumb-preview--rose {
    background: linear-gradient(145deg, #e7d4be 0%, #cfa27f 100%);
}

.collection-result-item__thumb-note {
    color: #a3adba;
    font-size: 12px;
}

.collection-result-item__content {
    min-width: 0;
}

.collection-result-item__head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 14px;
}

.collection-result-title {
    display: flex;
    align-items: baseline;
    gap: 10px;
    flex-wrap: wrap;
}

.collection-code-link {
    color: #203958;
    font-size: 16px;
    font-weight: 800;
    text-decoration: underline;
}

.collection-code-link__note {
    font-size: 12px;
    font-weight: 600;
    margin-left: 4px;
}

.collection-name-link {
    color: #203958;
    font-size: 15px;
    font-weight: 800;
}

.collection-card-link {
    color: #3a80ff;
    font-size: 13px;
    font-weight: 700;
}

.collection-result-tags {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    justify-content: flex-end;
}

.collection-result-tag {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 28px;
    padding: 0 14px;
    border-radius: 999px;
    background: linear-gradient(135deg, #f4bf67 0%, #e6a84a 100%);
    color: #fff;
    font-size: 13px;
    font-weight: 700;
    white-space: nowrap;
}

.collection-result-meta {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 18px 28px;
}

.collection-result-meta__group {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.collection-result-meta__line {
    display: grid;
    grid-template-columns: 132px minmax(0, 1fr);
    gap: 10px;
    color: #22344f;
    font-size: 14px;
    line-height: 1.7;
}

.collection-result-meta__line span:first-child {
    color: #4d5d73;
}

.collection-result-footer {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 12px;
    padding-top: 14px;
}

.collection-result-footer__total {
    color: #2b3c53;
    font-size: 14px;
    margin-right: auto;
}

@media (max-width: 1500px) {

    .query-toolbar__row,
    .query-toolbar__row--actions {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .query-toolbar__summary {
        grid-column: span 2;
    }
}

@media (max-width: 1200px) {

    .query-toolbar__row,
    .query-toolbar__row--actions {
        grid-template-columns: 1fr;
        gap: 12px;
    }

    .query-toolbar__summary {
        grid-column: span 1;
    }

    .query-actions {
        justify-content: flex-start;
    }

    .collection-result-item {
        grid-template-columns: 30px 96px minmax(0, 1fr);
    }

    .collection-result-meta {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 900px) {
    .query-field {
        flex-direction: column;
        align-items: stretch;
        gap: 6px;
    }

    .query-field__label {
        flex: none;
        text-align: left;
        line-height: 1.4;
    }

    .collection-result-item {
        grid-template-columns: 1fr;
    }

    .collection-result-item__check {
        padding-top: 0;
    }

    .collection-result-item__thumb {
        align-items: flex-start;
    }

    .collection-result-item__head,
    .collection-result-footer {
        flex-direction: column;
        align-items: flex-start;
    }

    .collection-result-tags {
        justify-content: flex-start;
    }
}

@media (max-width: 768px) {
    .query-range {
        grid-template-columns: 1fr;
        gap: 6px;
    }

    .query-range__divider {
        display: none;
    }

    .query-actions {
        flex-wrap: wrap;
    }

    .collection-result-meta__line {
        grid-template-columns: 1fr;
        gap: 4px;
    }
}
</style>
