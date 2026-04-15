<template>
    <div class="maintenance-page collection-search-page">

        <el-card class="maintenance-card query-card" shadow="never">
            <el-form :model="filters" label-width="82px" size="small">
                <!-- 第一行 -->
                <el-row :gutter="16">
                    <el-col :span="6">
                        <el-form-item label="藏品名称">
                            <el-input v-model="filters.collectionName" placeholder="请输入关键字" clearable />
                        </el-form-item>
                    </el-col>
                    <el-col :span="6">
                        <el-form-item label="藏品类别">
                            <el-select v-model="filters.category" placeholder="点击选择" clearable class="full-width">
                                <el-option v-for="item in categoryOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <!-- <el-col :span="6">
                        <el-form-item label="创作年代">
                            <div class="query-range">
                                <el-input v-model="filters.creationYearStart" placeholder="yyyymm" />
                                <span class="query-range__divider">~</span>
                                <el-input v-model="filters.creationYearEnd" placeholder="yyyymm" />
                            </div>
                        </el-form-item>
                    </el-col> -->
                    <el-col :span="6">
                        <el-form-item label="来源">
                            <el-select v-model="filters.source" placeholder="请选择" clearable class="full-width">
                                <el-option v-for="item in sourceOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="6">
                        <el-form-item label="入藏日期">
                            <div class="query-range">
                                <el-input v-model="filters.storageDateStart" placeholder="yyyymm" />
                                <span class="query-range__divider">~</span>
                                <el-input v-model="filters.storageDateEnd" placeholder="yyyymm" />
                            </div>
                        </el-form-item>
                    </el-col>
                </el-row>

                <!-- 第二行 -->
                <el-row :gutter="16">
                    <!-- <el-col :span="6">
                        <el-form-item label="藏品来源">
                            <el-input v-model="filters.collectionSource" placeholder="请输入关键字" clearable />
                        </el-form-item>
                    </el-col> -->

                    <el-col :span="6">
                        <el-form-item label="藏品登记号">
                            <el-input v-model="filters.registerNo" placeholder="请输入关键字" clearable />
                        </el-form-item>
                    </el-col>
                    <el-col :span="6">
                        <el-form-item label="作者">
                            <el-input v-model="filters.author" placeholder="请输入关键字" clearable />
                        </el-form-item>
                    </el-col>
                    <el-col :span="6">
                        <el-form-item label="库存状态">
                            <el-select v-model="filters.storageStatus" placeholder="请选择" clearable class="full-width">
                                <el-option v-for="item in statusOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="6">
                        <el-form-item label-width="0">
                            <div class="query-actions">
                                <el-button size="small"  >批量导入</el-button>
                                <el-button type="primary" size="small" icon="el-icon-plus"
                                    @click="openCreateModal">藏品新增</el-button>
                                <!-- <el-button size="small" icon="el-icon-edit" @click="editSelected">修改</el-button>
                                <el-button size="small" icon="el-icon-delete" @click="deleteSelected">删除</el-button> -->
                                <el-button size="small" @click="resetFilters">重置</el-button>
                                <el-button type="primary" size="small" icon="el-icon-search"
                                    @click="listQuery">搜索</el-button>
                            </div>
                        </el-form-item>
                    </el-col>
                </el-row>

                <!-- 第三行 -->
                <el-row :gutter="16">
                    <!-- 
                    <el-col :span="6">
                        <el-form-item label="平台开放">
                            <el-select v-model="filters.platformOpen" placeholder="请选择" clearable style="width:100%">
                                <el-option v-for="item in openOptions" :key="`platform-${item}`" :label="item"
                                    :value="item" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="6">
                        <el-form-item label="社会开放">
                            <el-select v-model="filters.socialOpen" placeholder="请选择" clearable style="width:100%">
                                <el-option v-for="item in openOptions" :key="`social-${item}`" :label="item"
                                    :value="item" />
                            </el-select>
                        </el-form-item>
                    </el-col> -->

                </el-row>

                <!-- 第四行：其余筛选 + 操作按钮 -->
                <el-row :gutter="16" type="flex" align="middle">
                    <!-- <el-col :span="6">
                        <el-form-item label="价值级别">
                            <el-select v-model="filters.valueLevel" placeholder="请选择" clearable style="width:100%">
                                <el-option v-for="item in valueLevelOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                        </el-form-item>
                    </el-col> -->


                </el-row>
            </el-form>
        </el-card>

        <a-card class="maintenance-card maintenance-table-card collection-list-card" :bordered="false">
            <!-- <div class="collection-list-summary">
                <span>共检索到 {{ projects.length }} 条记录</span>
                <span>已选择 {{ selectedRowKeys.length }} 件藏品</span>
            </div> -->

            <div class="collection-result-list">
                <div v-for="(item, index) in projects" :key="item.recordKey" class="collection-result-item">
                    <div class="collection-result-item__check">
                        <!-- <a-checkbox :checked="selectedRowKeys.includes(item.recordKey)"
                            @change="toggleSelection(item.recordKey, $event.target.checked)" /> -->
                        {{ index + 1 }}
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
                                <a class="collection-code-link" @click="goDetail(item)">{{ item.displayCode }}<span
                                        class="collection-code-link__note">(藏品总登记号)</span></a>
                                <a class="collection-name-link" @click="goDetail(item)">{{ item.name }}</a>
                                <a class="collection-card-link" @click="goDetail(item)">链接藏品卡</a>
                            </div>
                            <div class="collection-result-tags">
                                <el-button size="small" icon="el-icon-edit" @click="goDetail(item)">修改</el-button>
                                <el-button size="small" icon="el-icon-delete" @click="goDetele(item)">删除</el-button>
                                <!-- <span class="collection-result-tag">{{ item.valueLevel }}</span> -->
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
                                }}</span></div>
                                <div class="collection-result-meta__line"><span>质地：</span><span>{{ item.material
                                }}</span></div>
                            </div>
                            <div class="collection-result-meta__group">
                                <div class="collection-result-meta__line"><span>尺寸：</span><span>{{ item.size }}</span>
                                </div>
                                <div class="collection-result-meta__line"><span>实际数量：</span><span>{{ item.actualCount
                                }}</span></div>
                                <div class="collection-result-meta__line"><span>来源：</span><span>{{ item.source }}</span>
                                </div>
                                <div class="collection-result-meta__line"><span>藏品来源：</span><span>{{
                                    item.collectionSource }}</span></div>
                                <div class="collection-result-meta__line"><span>入藏日期：</span><span>{{ item.storageDate
                                }}</span></div>
                            </div>
                            <div class="collection-result-meta__group">
                                <div class="collection-result-meta__line"><span>库存单位(机构)：</span><span>{{ item.storageOrg
                                }}</span></div>
                                <div class="collection-result-meta__line"><span>作者：</span><span>{{ item.author }}</span>
                                </div>
                                <div class="collection-result-meta__line"><span>工艺技法：</span><span>{{ item.technique
                                }}</span></div>
                                <div class="collection-result-meta__line"><span>形态形制：</span><span>{{ item.form }}</span>
                                </div>
                                <div class="collection-result-meta__line"><span>主题：</span><span>{{ item.subject
                                }}</span></div>

                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="collection-result-footer">
                <el-pagination background layout="total, sizes, prev, pager, next" @size-change="pageSizeChange"
                    @current-change="currentPageChange" :page-sizes="pageSizes" :page-size="pageSize"
                    :current-page.sync="currentPage" :total="pageCount" class="maintenance-pagination">
                </el-pagination>
            </div>
        </a-card>

        <el-dialog :visible.sync="createModalVisible" width="1500px" :destroy-on-close="true" :show-close="true"
            @close="closeCreateModal">
            <!-- 自定义标题插槽，右侧放按钮 -->
            <div slot="title" class="modal-header">
                <span class="modal-header__title">藏品新增</span>
                <div class="modal-header__actions">
                    <el-button size="small" @click="closeCreateModal">取消</el-button>
                    <el-button type="primary" size="small" @click="saveCreatedCollection">保存</el-button>
                </div>
            </div>

            <el-form :model="createForm" label-width="88px" size="small" class="create-form">
                <el-row :gutter="16">
                    <!-- 左侧：基础信息 + 来源与入藏信息 -->
                    <el-col :span="15">
                        <!-- 基础信息 -->
                        <div class="modal-section-card">
                            <div class="modal-section-title">基础信息</div>
                            <el-row :gutter="12">
                                <el-col :span="12">
                                    <el-form-item label="总登记号">
                                        <el-input v-model="createForm.displayCode" placeholder="自动生成" disabled />
                                    </el-form-item>
                                </el-col>
                                <el-col :span="12">
                                    <el-form-item label="藏品名称">
                                        <el-input v-model="createForm.name" placeholder="请输入藏品名称" clearable />
                                    </el-form-item>
                                </el-col>
                                <el-col :span="12">
                                    <el-form-item label="类别一级">
                                        <el-select v-model="createForm.categoryLevel1" placeholder="请选择" clearable
                                            class="full-width">
                                            <el-option v-for="item in categoryOptions" :key="item" :label="item"
                                                :value="item" />
                                        </el-select>
                                    </el-form-item>
                                </el-col>
                                <el-col :span="12">
                                    <el-form-item label="类别二级">
                                        <el-input v-model="createForm.categoryLevel2" placeholder="请输入类别二级" clearable />
                                    </el-form-item>
                                </el-col>
                                <el-col :span="12">
                                    <el-form-item label="类别三级">
                                        <el-input v-model="createForm.categoryLevel3" placeholder="请输入类别三级" clearable />
                                    </el-form-item>
                                </el-col>
                                <el-col :span="12">
                                    <el-form-item label="创作年代">
                                        <el-input v-model="createForm.creationYear" placeholder="请输入创作年代" clearable />
                                    </el-form-item>
                                </el-col>
                                <el-col :span="12">
                                    <el-form-item label="质地">
                                        <el-input v-model="createForm.material" placeholder="请输入质地" clearable />
                                    </el-form-item>
                                </el-col>
                                <el-col :span="12">
                                    <el-form-item label="实际数量">
                                        <el-input v-model="createForm.actualCount" placeholder="请输入实际数量" clearable />
                                    </el-form-item>
                                </el-col>
                                <el-col :span="24">
                                    <el-form-item label="尺寸">
                                        <el-input v-model="createForm.size" placeholder="请输入尺寸" clearable />
                                    </el-form-item>
                                </el-col>
                            </el-row>
                        </div>

                        <!-- 来源与入藏信息 -->
                        <div class="modal-section-card modal-section-card--spaced">
                            <div class="modal-section-title">来源与入藏信息</div>
                            <el-row :gutter="12">
                                <el-col :span="8">
                                    <el-form-item label="来源">
                                        <el-select v-model="createForm.source" placeholder="请选择来源" clearable
                                            class="full-width">
                                            <el-option v-for="item in sourceOptions" :key="item" :label="item"
                                                :value="item" />
                                        </el-select>
                                    </el-form-item>
                                </el-col>
                                <el-col :span="16">
                                    <el-form-item label="藏品来源">
                                        <el-input v-model="createForm.collectionSource" placeholder="请输入藏品来源"
                                            clearable />
                                    </el-form-item>
                                </el-col>
                                <el-col :span="12">
                                    <el-form-item label='入藏日期'>
                                        <el-date-picker v-model="createForm.storageDate" type="date" placeholder="选择日期"
                                            value-format="yyyy-MM-dd" :editable="false"
                                           ></el-date-picker>
                                    </el-form-item>
                                </el-col>
                                <el-col :span="12">
                                    <el-form-item label="藏品登记号">
                                        <el-input v-model="createForm.registerNo" placeholder="请输入藏品登记号" clearable />
                                    </el-form-item>
                                </el-col>
                                <el-col :span="12">
                                    <el-form-item label="作者">
                                        <el-input v-model="createForm.author" placeholder="请输入作者" clearable />
                                    </el-form-item>
                                </el-col>
                                <el-col :span="12">
                                    <el-form-item label="工艺技法">
                                        <el-input v-model="createForm.technique" placeholder="请输入工艺技法" clearable />
                                    </el-form-item>
                                </el-col>
                                <el-col :span="12">
                                    <el-form-item label="形态形制">
                                        <el-input v-model="createForm.form" placeholder="请输入形态形制" clearable />
                                    </el-form-item>
                                </el-col>
                                <el-col :span="12">
                                    <el-form-item label="主题">
                                        <el-input v-model="createForm.subject" placeholder="请输入主题" clearable />
                                    </el-form-item>
                                </el-col>
                            </el-row>
                        </div>
                    </el-col>

                    <!-- 右侧：图像与库存信息 -->
                    <el-col :span="8">
                        <div class="modal-section-card modal-section-card--right">
                            <div class="modal-section-title">图像与库存信息</div>

                            <!-- 图片上传 -->
                            <el-upload class="create-img-uploader" action="#" :show-file-list="false"
                                :auto-upload="false" :on-change="handleImageChange" accept="image/*">
                                <div v-if="createForm.previewImage" class="create-img-preview">
                                    <img :src="createForm.previewImage" class="create-img-preview__img" />
                                    <div class="create-img-preview__mask"><i class="el-icon-zoom-in" /></div>
                                </div>
                                <div v-else class="create-img-placeholder"
                                    :class="'collection-create-preview--' + createForm.thumbTone">
                                    <span class="create-img-placeholder__label">{{ createForm.thumbLabel }}</span>
                                    <div class="create-img-placeholder__tip">
                                        <i class="el-icon-plus" />
                                        <span>点击上传图片</span>
                                    </div>
                                </div>
                            </el-upload>

                            <!-- 库存字段 -->
                            <el-row :gutter="8" class="modal-top-row">
                                <!-- <el-col :span="12">
                                    <el-form-item label="价值级别" label-width="100px">
                                        <el-select v-model="createForm.valueLevel" placeholder="价值级别" clearable
                                            style="width:100%">
                                            <el-option v-for="item in valueLevelOptions" :key="item" :label="item"
                                                :value="item" />
                                        </el-select>
                                    </el-form-item>
                                </el-col> -->
                                <el-col :span="12">
                                    <el-form-item label="库存状态" label-width="100px">
                                        <el-select v-model="createForm.storageStatus" placeholder="库存状态" clearable
                                            class="full-width">
                                            <el-option v-for="item in statusOptions" :key="item" :label="item"
                                                :value="item" />
                                        </el-select>
                                    </el-form-item>
                                </el-col>
                            </el-row>
                            <el-form-item label="库存单位" label-width="100px">
                                <el-input v-model="createForm.storageOrg" placeholder="请输入库存单位(机构)" clearable />
                            </el-form-item>
                            <!-- <el-row :gutter="8">
                                <el-col :span="12">
                                    <el-form-item label="平台开放" label-width="100px">
                                        <el-select v-model="createForm.platformOpen" placeholder="平台开放" clearable
                                            style="width:100%">
                                            <el-option v-for="item in openOptions" :key="`p-${item}`" :label="item"
                                                :value="item" />
                                        </el-select>
                                    </el-form-item>
                                </el-col>
                                <el-col :span="12">
                                    <el-form-item label="社会开放" label-width="100px">
                                        <el-select v-model="createForm.socialOpen" placeholder="社会开放" clearable
                                            style="width:100%">
                                            <el-option v-for="item in openOptions" :key="`s-${item}`" :label="item"
                                                :value="item" />
                                        </el-select>
                                    </el-form-item>
                                </el-col>
                            </el-row> -->
                        </div>
                        <div class="modal-section-card modal-section-card--spaced">
                            <div class="modal-section-title">存放位置</div>
                            <el-row :gutter="12">
                                <el-col :span="24">
                                    <el-form-item label="库房名称">
                                        <el-input v-model="createForm.registerNo1" placeholder="请输入库房名称" clearable />
                                    </el-form-item>
                                </el-col>
                                <el-col :span="24">
                                    <el-form-item label="储藏柜名称">
                                        <el-input v-model="createForm.registerNo2" placeholder="请输入储藏柜名称" clearable />
                                    </el-form-item>
                                </el-col>
                                <el-col :span="24">
                                    <el-form-item label="展柜名称">
                                        <el-input v-model="createForm.registerNo3" placeholder="请输入展柜名称" clearable />
                                    </el-form-item>
                                </el-col>
                            </el-row>
                        </div>
                    </el-col>
                </el-row>
            </el-form>
            <div class="modal-bottom-spacer"></div>
        </el-dialog>
    </div>
</template>

<script>
import { collectionSave, collectionUpdate, collectionDetail, collectionList, collectionDelete } from '@/api/yewu/sumapi'
import { collections } from "@/mock/data";


const categoryOptions = ["绘画", "书法篆刻", "雕塑", "工艺美术", "文献图片", "摄影"];
const sourceOptions = ["旧藏", "购买", "接受捐赠", "拨交", "移交", "交换", "其他"];
const statusOptions = ["在库", "出库", "申请中"];
const valueLevelOptions = ["未定级", "一级", "二级", "一般"];
const openOptions = ["开放", "不开放"];

const tablePresets = [
    { displayCode: "001", name: "金松中国画尺八杭州认祖图", categoryLevel1: "绘画", categoryLevel2: "中国画含水墨画", categoryLevel3: "人物", creationYear: "2004XXXX", material: "纸本", size: "画心：长，32厘米；宽，200厘米", actualCount: 1, source: "购买", collectionSource: "十届全国美展展览购藏", storageDate: "20041101", registerNo: "1", author: "金松", technique: "白描", form: "托片", subject: "尺八杭州认祖", valueLevel: "未定级", storageStatus: "在库", storageOrg: "浙江美术馆", platformOpen: "开放", socialOpen: "开放", thumbTone: "gold", thumbLabel: "瓷" },
    { displayCode: "002", name: "池沙鸿中国画浙南古山道", categoryLevel1: "绘画", categoryLevel2: "中国画含水墨画", categoryLevel3: "人物", creationYear: "2004XXXX", material: "纸本", size: "画心：长，191厘米；宽，180厘米 外边：长，200厘米；宽，189厘米", actualCount: 1, source: "购买", collectionSource: "十届全国美展展览购藏", storageDate: "20041101", registerNo: "2", author: "池沙鸿", technique: "写意", form: "镜片", subject: "浙南古山道", valueLevel: "未定级", storageStatus: "申请中", storageOrg: "浙江美术馆", platformOpen: "开放", socialOpen: "不开放", thumbTone: "ink", thumbLabel: "瓷" },
    { displayCode: "003", name: "叶必武中国画爽秋", categoryLevel1: "绘画", categoryLevel2: "中国画含水墨画", categoryLevel3: "人物", creationYear: "XXXXXXXX", material: "纸本", size: "画心：长，175厘米；宽，141厘米 外边：长，205厘米；宽，156厘米", actualCount: 1, source: "购买", collectionSource: "十届全国美展展览购藏", storageDate: "20041101", registerNo: "3", author: "叶必武", technique: "设色", form: "镜片", subject: "群鸭", valueLevel: "未定级", storageStatus: "在库", storageOrg: "浙江美术馆", platformOpen: "开放", socialOpen: "开放", thumbTone: "forest", thumbLabel: "器" },
    { displayCode: "004", name: "邓先仙中国画春", categoryLevel1: "绘画", categoryLevel2: "中国画含水墨画", categoryLevel3: "人物", creationYear: "2004XXXX", material: "纸本", size: "画心：长，37厘米；宽，32厘米", actualCount: 1, source: "购买", collectionSource: "十届全国美展展览购藏", storageDate: "20041101", registerNo: "4(4_1)", author: "邓先仙", technique: "设色", form: "托片", subject: "人物花卉", valueLevel: "未定级", storageStatus: "在库", storageOrg: "浙江美术馆", platformOpen: "不开放", socialOpen: "不开放", thumbTone: "rose", thumbLabel: "艺" }
];

function buildRows(sourceData) {
    return tablePresets.map((preset, index) => {
        const detail = sourceData[index % sourceData.length];
        return { ...detail, ...preset, recordKey: `${detail.id}-${index + 1}`, detailId: detail.id };
    });
}

function createDefaultFilters() {
    return { collectionName: "", category: undefined, creationYearStart: "", creationYearEnd: "", source: undefined, collectionSource: "", storageDateStart: "", storageDateEnd: "", registerNo: "", author: "", form: "", subject: "", platformOpen: undefined, socialOpen: undefined, valueLevel: undefined, storageStatus: undefined };
}

export default {
    name: "CollectionMaintenance",
    data() {
        return {
            categoryOptions,
            sourceOptions,
            statusOptions,
            valueLevelOptions,
            openOptions,
            currentPage: 1,
            pageSize: 4,
            createModalVisible: false,
            filters: createDefaultFilters(),
            selectedRowKeys: [],
            sourceData: buildRows(collections),
            createForm: {},
            projects: [],
            // ==================== 分页 ====================
            pageSize: 20,
            pageSizes: [20, 50, 100, 500],
            currentPage: 1,
            pageCount: 0,
        };
    },

    mounted() {
        this.listQuery()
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
                ...this.filters
            }
            collectionList(data).then(res => {
                this.projects = res.rows
                this.pageCount = res.total
            })

        },

        buildCreateForm() {
            const sample = this.sourceData[0] || {};
            return { displayCode: "", name: "", categoryLevel1: sample.categoryLevel1 || undefined, categoryLevel2: sample.categoryLevel2 || "", categoryLevel3: sample.categoryLevel3 || "", creationYear: sample.creationYear || "", material: sample.material || "", size: sample.size || "", actualCount: sample.actualCount || 1, source: sample.source || undefined, collectionSource: sample.collectionSource || "", storageDate: sample.storageDate || "", registerNo: sample.registerNo || "", author: sample.author || "", technique: sample.technique || "", form: sample.form || "", subject: sample.subject || "", valueLevel: sample.valueLevel || undefined, storageStatus: sample.storageStatus || undefined, storageOrg: sample.storageOrg || "", platformOpen: sample.platformOpen || undefined, socialOpen: sample.socialOpen || undefined, thumbTone: sample.thumbTone || "gold", thumbLabel: sample.thumbLabel || "瓷", previewImage: null };
        },
        includes(source, keyword) { return !keyword || String(source || "").toLowerCase().indexOf(String(keyword).toLowerCase()) > -1; },


        toggleSelection(key, checked) { this.selectedRowKeys = checked ? Array.from(new Set([...this.selectedRowKeys, key])) : this.selectedRowKeys.filter((item) => item !== key); },
        resetFilters() { this.filters = createDefaultFilters(); this.currentPage = 1; this.selectedRowKeys = []; },
        selectedRecords() { return this.sourceData.filter((item) => this.selectedRowKeys.includes(item.recordKey)); },
        openCreateModal() { this.createForm = this.buildCreateForm(); this.createModalVisible = true; },
        closeCreateModal() { this.createModalVisible = false; },
        editSelected() {
            const target = this.selectedRecords()[0];
            if (!target) return this.$message.warning("请先选择一条藏品记录");
            this.goDetail(target);
        },
        deleteSelected() {
            if (!this.selectedRowKeys.length) return this.$message.warning("请先选择要删除的藏品记录");
            this.sourceData = this.sourceData.filter((item) => !this.selectedRowKeys.includes(item.recordKey));
            this.selectedRowKeys = [];
            this.currentPage = 1;
            this.$message.success("已删除所选藏品记录");
        },
        saveCreatedCollection() {
            if (!this.createForm.name) return this.$message.warning("请先填写藏品名称");
            this.createModalVisible = false;
            if (this.createForm.displayCode == undefined | this.createForm.displayCode == null | this.createForm.displayCode == "") {
                collectionSave(this.createForm).then(response => {
                    this.$message.success("藏品新增成功");
                    this.listQuery()
                })
            } else {
                collectionUpdate(this.createForm).then(response => {
                    this.$message.success("藏品修改成功");
                    this.listQuery()
                })
            }

        },
        goDetail(record) {
            // this.$router.push({ path: "/collections/detail", query: { id: record.detailId } });

            collectionDetail({ id: record.id }).then(response => {
                this.createModalVisible = true;
                this.createForm = response.data
            })
        },
        goDetele(record) {
            let datlist = []
            datlist.push(record.id)
            this.$confirm("是否确定删除此单据吗？", "提示", {
                type: "warning",
            })
                .then(() => {
                    collectionDelete({ ids: datlist }).then(res => {
                        if (res.code == 200) {
                            this.$message({
                                type: 'success',
                                message: res.msg,
                            });
                        } else {
                            this.$message({
                                type: 'error',
                                message: res.msg,
                            });
                        }
                        this.listQuery()
                    })

                })
                .catch(() => { });

        },
        handleImageChange(file) {
            const reader = new FileReader();
            reader.onload = (e) => { this.$set(this.createForm, 'previewImage', e.target.result); };
            reader.readAsDataURL(file.raw);
        }
    }
};
</script>

<style scoped>
.maintenance-page {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-height: calc(100vh - 164px);
    padding: 10px 20px;
}

.maintenance-card {
    margin-bottom: 0;
    border-radius: 7px;
    border: 1px solid rgba(226, 234, 244, 0.9);
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(247, 250, 255, 1) 100%);
    box-shadow: 0 12px 26px rgba(29, 53, 87, 0.05);
}

.maintenance-table-card {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    min-height: calc(100vh - 382px);
}

.query-card :deep(.el-card__body) {
    padding: 16px;
}

.maintenance-table-card :deep(.ant-card-body) {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    min-height: 0;
    padding: 16px;
}

.full-width {
    width: 100%;
}

.collection-search-page {
    display: flex;
    flex-direction: column;
    gap: 10px
}

.query-card {
    background: radial-gradient(circle at top right, rgba(88, 156, 255, .08), transparent 26%), linear-gradient(180deg, rgba(255, 255, 255, .98) 0%, rgba(249, 251, 255, .98) 100%)
}

.query-toolbar {
    display: flex;
    flex-direction: column;
    gap: 12px
}

.query-toolbar__row {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px 28px;
    align-items: center
}

.query-field {
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 12px
}

.query-field__label {
    flex: 0 0 82px;
    color: #1f3555;
    font-size: 13px;
    font-weight: 700;
    text-align: right;
    line-height: 32px
}

.query-field__control {
    flex: 1;
    min-width: 0
}

.query-field__control :deep(.ant-select) {
    width: 100%
}

.query-range {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 18px minmax(0, 1fr);
    gap: 8px;
    align-items: center
}

.query-range__divider {
    color: #8ca0bb;
    font-size: 13px;
    text-align: center
}

.query-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    justify-content: flex-end;
    white-space: nowrap;
    grid-column: 3
}

.collection-list-card,
.collection-result-list,
.collection-create-modal {
    display: flex;
    flex-direction: column
}

.collection-result-list {
    height: calc(100vh - 364px);
    overflow: auto;
}

.collection-list-summary {
    display: flex;
    align-items: center;
    gap: 16px;
    color: var(--text-secondary);
    font-size: 13px;
    margin-bottom: 10px
}

.collection-result-item {
    display: grid;
    grid-template-columns: 30px 112px minmax(0, 1fr);
    gap: 18px;
    padding: 18px 4px;
    border-bottom: 1px dashed #d8dee9
}

.collection-result-item__check {
    padding-top: 6px
}

.collection-result-item__thumb {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px
}

.thumb-preview,
.collection-create-preview {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(201, 213, 227, .9);
    color: rgba(255, 255, 255, .95);
    font-weight: 700;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, .35)
}

.thumb-preview--panel {
    width: 96px;
    height: 96px;
    border-radius: 8px;
    font-size: 18px
}

.collection-result-item__thumb-note {
    color: #a3adba;
    font-size: 12px
}

.collection-result-item__content {
    min-width: 0
}

.collection-result-item__head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 14px
}

.collection-result-title {
    display: flex;
    align-items: baseline;
    gap: 10px;
    flex-wrap: wrap
}

.collection-code-link,
.collection-name-link {
    color: #203958;
    font-weight: 800
}

.collection-code-link {
    font-size: 16px;
    text-decoration: underline
}

.collection-code-link__note,
.collection-card-link {
    font-size: 12px
}

.collection-card-link {
    color: #3a80ff;
    font-weight: 700
}

.collection-result-tags {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    justify-content: flex-end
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
    white-space: nowrap
}

.collection-result-meta {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 18px 28px
}

.collection-result-meta__group {
    display: flex;
    flex-direction: column;
    gap: 10px
}

.collection-result-meta__line {
    display: grid;
    grid-template-columns: 132px minmax(0, 1fr);
    gap: 10px;
    color: #22344f;
    font-size: 14px;
    line-height: 1.7
}

.collection-result-meta__line span:first-child {
    color: #4d5d73
}

.collection-result-footer,
.collection-create-actions {
    display: flex;
    align-items: center;
    gap: 12px
}

.collection-result-footer {
    justify-content: flex-start;
    padding-top: 14px
}

.collection-result-footer__total {
    color: #2b3c53;
    font-size: 14px;
    margin-right: auto
}

.collection-create-actions {
    justify-content: flex-end;
    gap: 8px
}

.collection-create-modal {
    gap: 16px
}

.collection-create-preview {
    height: 200px;
    border-radius: 10px;
    font-size: 32px
}

.thumb-preview--gold,
.collection-create-preview--gold {
    background: linear-gradient(145deg, #e7d9b3 0%, #cdb48a 100%)
}

.thumb-preview--ink,
.collection-create-preview--ink {
    background: linear-gradient(145deg, #7d8794 0%, #49515d 100%)
}

.thumb-preview--forest,
.collection-create-preview--forest {
    background: linear-gradient(145deg, #9fa979 0%, #6d7950 100%)
}

.thumb-preview--rose,
.collection-create-preview--rose {
    background: linear-gradient(145deg, #e7d4be 0%, #cfa27f 100%)
}

/* 弹框标题栏 */
.modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-right: 30px
}

.modal-header__title {
    font-size: 16px;
    font-weight: 600;
    color: #1f3555
}

.modal-header__actions {
    display: flex;
    gap: 8px
}

/* 弹框分区卡片 */
.modal-section-card {
    border: 1px solid #e8edf3;
    border-radius: 6px;
    padding: 14px 16px 4px;
    background: #fff
}

.modal-section-card--spaced {
    margin-top: 12px;
}

.modal-section-card--right {
    height: 100%
}

.modal-section-title {
    font-size: 14px;
    font-weight: 600;
    color: #1f3555;
    margin-bottom: 12px
}

/* 图片上传 */
.create-img-uploader {
    width: 100%;
    display: block
}

.create-img-uploader :deep(.el-upload) {
    width: 100%;
    display: block
}

.create-img-placeholder {
    width: 180px;
    height: 180px;
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    cursor: pointer;
    position: relative;
    overflow: hidden
}

.create-img-placeholder__label {
    font-size: 36px;
    font-weight: 700;
    color: rgba(255, 255, 255, .9)
}

.create-img-placeholder__tip {
    display: flex;
    align-items: center;
    gap: 4px;
    color: rgba(255, 255, 255, .75);
    font-size: 13px;
    position: absolute;
    bottom: 12px
}

.create-img-preview {
    width: 100%;
    height: 180px;
    border-radius: 8px;
    overflow: hidden;
    position: relative;
    cursor: pointer
}

.create-img-preview__img {
    width: 100%;
    height: 100%;
    object-fit: cover
}

.create-img-preview__mask {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, .3);
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity .2s;
    color: #fff;
    font-size: 24px
}

.create-img-preview:hover .create-img-preview__mask {
    opacity: 1
}

/* el-form-item 底部 margin 缩小 */
.create-form :deep(.el-form-item) {
    margin-bottom: 10px
}

.modal-top-row {
    margin-top: 12px;
}

.maintenance-pagination {
    margin-top: 10px;
}

.modal-bottom-spacer {
    height: 80px;
}
</style>
