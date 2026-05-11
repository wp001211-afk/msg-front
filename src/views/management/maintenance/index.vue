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
                                <el-option v-for="item in categoryOptions" :key="item.value" :label="item.label"
                                    :value="item.value" />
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
                                <el-option v-for="item in sourceOptions" :key="item.value" :label="item.label"
                                    :value="item.value" />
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
                                <el-option v-for="item in statusOptions" :key="item.value" :label="item.label"
                                    :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="6">
                        <el-form-item label-width="0">
                            <div class="query-actions">
                                <el-button size="small">批量导入</el-button>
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
                        <el-image v-if="getCollectionImageUrl(item)" :src="getCollectionImageUrl(item)" fit="cover" lazy
                            class="collection-result-item__image"
                            @click.native.stop="openImagePreview(getCollectionImageUrl(item))">
                            <div slot="placeholder" class="thumb-preview thumb-preview--panel"
                                :class="'thumb-preview--' + item.thumbTone">
                                <span>{{ item.thumbLabel }}</span>
                            </div>
                            <div slot="error" class="thumb-preview thumb-preview--panel"
                                :class="'thumb-preview--' + item.thumbTone">
                                <span>{{ item.thumbLabel }}</span>
                            </div>
                        </el-image>
                        <div v-else class="thumb-preview thumb-preview--panel" :class="'thumb-preview--' + item.thumbTone">
                            <span>{{ item.thumbLabel }}</span>
                        </div>
                        <div class="collection-result-item__thumb-note">{{ getCollectionImageUrl(item) ? '点击图片可放大' : '暂未上传图片' }}</div>
                    </div>
                    <div class="collection-result-item__content">
                        <div class="collection-result-item__head">
                            <div class="collection-result-title">
                                <!-- <a class="collection-code-link" @click="goDetail(item)">{{ item.displayCode }}<span
                                        class="collection-code-link__note">(藏品登记号)</span></a> -->
                                <a class="collection-code-link">{{ item.displayCode }}<span
                                        class="collection-code-link__note">(藏品登记号)</span></a>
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
                            <div class="collection-result-meta__line"><span>类别一级：</span><span>{{ item.categoryLevel1 }}</span></div>
                            <div class="collection-result-meta__line"><span>尺寸：</span><span>{{ item.size }}</span></div>
                            <div class="collection-result-meta__line"><span>库存单位(机构)：</span><span>{{ item.storageOrg }}</span></div>
                            <div class="collection-result-meta__line"><span>类别二级：</span><span>{{ item.categoryLevel2 }}</span></div>
                            <div class="collection-result-meta__line"><span>实际数量：</span><span>{{ item.actualCount }}</span></div>
                            <div class="collection-result-meta__line"><span>库房名称：</span><span>{{ item.warehouseName }}</span></div>
                            <div class="collection-result-meta__line"><span>类别三级：</span><span>{{ item.categoryLevel3 }}</span></div>
                            <div class="collection-result-meta__line"><span>来源：</span><span>{{ item.source }}</span></div>
                            <div class="collection-result-meta__line"><span>展厅名称：</span><span>{{ item.storageCabinetName }}</span></div>
                            <div class="collection-result-meta__line"><span>创作年代：</span><span>{{ item.creationYear }}</span></div>
                            <div class="collection-result-meta__line"><span>藏品来源：</span><span>{{ item.collectionSource }}</span></div>
                            <div class="collection-result-meta__line"><span>展柜名称：</span><span>{{ item.exhibitionCabinetName }}</span></div>
                            <div class="collection-result-meta__line"><span>质地：</span><span>{{ item.material }}</span></div>
                            <div class="collection-result-meta__line"><span>入藏日期：</span><span>{{ item.storageDate }}</span></div>
                            <div class="collection-result-meta__line"><span>作者：</span><span>{{ item.author }}</span></div>
                            <div class="collection-result-meta__line"><span>工艺技法：</span><span>{{ item.technique }}</span></div>
                            <div class="collection-result-meta__line"><span>形态形制：</span><span>{{ item.form }}</span></div>
                            <div class="collection-result-meta__line"><span>主题：</span><span>{{ item.subject }}</span></div>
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
                                    <el-form-item label="登记号">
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
                                            <el-option v-for="item in categoryOptions" :key="item.value"
                                                :label="item.label" :value="item.value" />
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
                                            <el-option v-for="item in sourceOptions" :key="item.value"
                                                :label="item.label" :value="item.value" />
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
                                            value-format="yyyy-MM-dd" :editable="false"></el-date-picker>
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
                            <el-upload ref="collectionImageUpload" class="create-img-uploader" :show-file-list="false"
                                :http-request="uploadCollectionImage" :disabled="imageUploading" accept="image/*">
                                <div v-if="createForm.previewImage" class="create-img-preview"
                                    @click.stop="openImagePreview(createForm.previewImage)">
                                    <el-image :src="normalizeUploadedImageUrl(createForm.previewImage)" fit="cover" lazy
                                        class="create-img-preview__img-wrap">
                                        <div slot="error" class="create-img-preview__fallback">
                                            <i class="el-icon-picture-outline" />
                                        </div>
                                    </el-image>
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
                            <div v-if="createForm.previewImage" class="create-img-actions">
                                <el-button type="text" size="mini" @click="triggerImageUpload">重新上传</el-button>
                            </div>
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
                                            <el-option v-for="item in statusOptions" :key="item.value"
                                                :label="item.label" :value="item.value" />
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
                                        <el-select v-model="createForm.warehouseName" placeholder="请选择库房名称" clearable class="full-width"
                                            @change="handleWarehouseChange">
                                            <el-option v-for="item in warehouseOptions" :key="item.id" :label="item.label"
                                                :value="item.value" />
                                        </el-select>
                                    </el-form-item>
                                </el-col>
                                <el-col :span="24">
                                    <el-form-item label="展厅名称">
                                        <el-select v-model="createForm.storageCabinetName" placeholder="请选择展厅名称" clearable class="full-width"
                                            @change="handleExhibitionHallChange">
                                            <el-option v-for="item in exhibitionHallOptions" :key="item.id" :label="item.label"
                                                :value="item.value" />
                                        </el-select>
                                    </el-form-item>
                                </el-col>
                                <el-col :span="24">
                                    <el-form-item label="展柜名称">
                                        <el-select v-model="createForm.exhibitionCabinetName" placeholder="请选择展柜名称" clearable class="full-width"
                                            @change="handleExhibitionCabinetChange">
                                            <el-option v-for="item in exhibitionCabinetOptions" :key="item.id" :label="item.label"
                                                :value="item.value" />
                                        </el-select>
                                    </el-form-item>
                                </el-col>
                            </el-row>
                        </div>
                    </el-col>
                </el-row>
            </el-form>
            <div class="modal-bottom-spacer"></div>
        </el-dialog>
        <el-dialog :visible.sync="imagePreviewVisible" append-to-body width="760px" custom-class="collection-image-preview-dialog">
            <div class="collection-image-preview-dialog__body">
                <img v-if="imagePreviewUrl" :src="imagePreviewUrl" class="collection-image-preview-dialog__image" />
            </div>
        </el-dialog>
    </div>
</template>

<script>
import {
    collectionSave,
    collectionUpdate,
    collectionDetail,
    collectionQueryList,
    collectionDelete,
    uploadBookFile,
    warehouseList,
    exhibitionHallList,
    exhibitionCabinetList
} from '@/api/yewu/sumapi'
import { collections } from "@/mock/data";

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

function normalizeDateFilter(value, isEnd) {
    const text = String(value || "").trim();
    if (!text) {
        return undefined;
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
        return text;
    }
    if (/^\d{8}$/.test(text)) {
        return `${text.slice(0, 4)}-${text.slice(4, 6)}-${text.slice(6, 8)}`;
    }
    if (/^\d{6}$/.test(text)) {
        const year = Number(text.slice(0, 4));
        const month = Number(text.slice(4, 6));
        if (month < 1 || month > 12) {
            return undefined;
        }
        const day = isEnd ? new Date(year, month, 0).getDate() : 1;
        return `${text.slice(0, 4)}-${text.slice(4, 6)}-${String(day).padStart(2, "0")}`;
    }
    return undefined;
}

export default {
    name: "CollectionMaintenance",
    dicts: ['sys_collection_categories', 'sys_collection_provenance', 'sys_inventory_status'],
    data() {
        return {
            valueLevelOptions,
            openOptions,
            currentPage: 1,
            pageSize: 4,
            createModalVisible: false,
            filters: createDefaultFilters(),
            selectedRowKeys: [],
            sourceData: buildRows(collections),
            createForm: {},
            warehouseOptions: [],
            exhibitionHallOptions: [],
            exhibitionCabinetOptions: [],
            projects: [],
            imageUploading: false,
            imagePreviewVisible: false,
            imagePreviewUrl: "",
            // ==================== 分页 ====================
            pageSize: 20,
            pageSizes: [20, 50, 100, 500],
            currentPage: 1,
            pageCount: 0,
            recordid: null
        };
    },
    computed: {
        categoryOptions() {
            return (this.dict && this.dict.type && this.dict.type.sys_collection_categories) || [];
        },
        sourceOptions() {
            return (this.dict && this.dict.type && this.dict.type.sys_collection_provenance) || [];
        },
        statusOptions() {
            return (this.dict && this.dict.type && this.dict.type.sys_inventory_status) || [];
        }
    },

    mounted() {
        this.listQuery()
        this.loadLocationOptions()
    },
    methods: {
        // //下面是method写在里面的，  这里就是上传功能向后端发送上传请求，参数是一个二进制文件
        // uploadBookFile(file) {
        //     console.log(file.file, 151454)
        //     // 创建formdata实例
        //     let formData = new window.FormData();
        //     // 将获取的文件通过append方法加入实例中
        //     formData.append("file", file.file);
        //     //发送axios请求
        //     uploadBookFile(formData)
        //         .then(res => {
        //             console.log(res)
        //             //拿到后端响应的文件名称反显到列表的form
        //             this.createForm.previewImage = res.originalFilename
        //         })
        // },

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
        buildQueryParams() {
            return {
                pageNum: this.currentPage,
                pageSize: this.pageSize,
                name: this.filters.collectionName || undefined,
                category: this.filters.category || undefined,
                source: this.filters.source || undefined,
                storageDateStart: normalizeDateFilter(this.filters.storageDateStart, false),
                storageDateEnd: normalizeDateFilter(this.filters.storageDateEnd, true),
                registerNo: this.filters.registerNo || undefined,
                author: this.filters.author || undefined,
                storageStatus: this.filters.storageStatus || undefined
            };
        },
        listQuery() {
            const data = this.buildQueryParams();
            collectionQueryList(data).then(res => {
                this.projects = res.rows
                this.pageCount = res.total
            })

        },
        loadLocationOptions() {
            this.loadWarehouseOptions();
            this.loadExhibitionHallOptions();
            this.loadExhibitionCabinetOptions();
        },
        loadWarehouseOptions() {
            warehouseList({ pageNum: 1, pageSize: 1000 }).then((res) => {
                this.warehouseOptions = (res.rows || []).map((item) => ({
                    id: item.id,
                    value: item.name || "",
                    label: [item.code, item.name].filter(Boolean).join(" - ")
                }));
            }).catch(() => {
                this.warehouseOptions = [];
            });
        },
        loadExhibitionHallOptions() {
            exhibitionHallList({ pageNum: 1, pageSize: 1000 }).then((res) => {
                this.exhibitionHallOptions = (res.rows || []).map((item) => ({
                    id: item.id,
                    value: item.hallName || "",
                    label: [item.hallCode, item.hallName].filter(Boolean).join(" - ")
                }));
            }).catch(() => {
                this.exhibitionHallOptions = [];
            });
        },
        loadExhibitionCabinetOptions() {
            exhibitionCabinetList({ pageNum: 1, pageSize: 1000 }).then((res) => {
                this.exhibitionCabinetOptions = (res.rows || []).map((item) => ({
                    id: item.id,
                    value: item.cabinetCode || "",
                    label: [item.cabinetCode, item.hallName].filter(Boolean).join(" - ")
                }));
            }).catch(() => {
                this.exhibitionCabinetOptions = [];
            });
        },

        buildCreateForm() {
            return {
                displayCode: "",
                name: "",
                categoryLevel1: undefined,
                categoryLevel2: "",
                categoryLevel3: "",
                creationYear: "",
                material: "",
                size: "",
                actualCount: "",
                source: undefined,
                collectionSource: "",
                storageDate: "",
                registerNo: "",
                author: "",
                technique: "",
                form: "",
                subject: "",
                valueLevel: undefined,
                storageStatus: undefined,
                storageOrg: "",
                platformOpen: undefined,
                socialOpen: undefined,
                warehouseId: "",
                warehouseName: "",
                storageCabinetId: "",
                storageCabinetName: "",
                exhibitionCabinetId: "",
                exhibitionCabinetName: "",
                thumbTone: "gold",
                thumbLabel: "",
                previewImage: null
            };
        },
        handleWarehouseChange(value) {
            const current = this.warehouseOptions.find((item) => item.value === value);
            this.$set(this.createForm, "warehouseName", value || "");
            this.$set(this.createForm, "warehouseId", current ? String(current.id) : "");
        },
        handleExhibitionHallChange(value) {
            const current = this.exhibitionHallOptions.find((item) => item.value === value);
            this.$set(this.createForm, "storageCabinetName", value || "");
            this.$set(this.createForm, "storageCabinetId", current ? String(current.id) : "");
        },
        handleExhibitionCabinetChange(value) {
            const current = this.exhibitionCabinetOptions.find((item) => item.value === value);
            this.$set(this.createForm, "exhibitionCabinetName", value || "");
            this.$set(this.createForm, "exhibitionCabinetId", current ? String(current.id) : "");
        },
        includes(source, keyword) { return !keyword || String(source || "").toLowerCase().indexOf(String(keyword).toLowerCase()) > -1; },
        getUploadBizId() {
            const bizId = this.createForm.displayCode;
            return bizId === undefined || bizId === null ? "" : String(bizId).trim();
        },
        normalizeUploadedImageUrl(source) {
            if (!source || typeof source !== "string") return "";
            if (/^(https?:|data:|blob:)/.test(source)) return source;
            if (source.indexOf(process.env.VUE_APP_BASE_API) === 0) return source;
            if (source.charAt(0) === "/") return `${process.env.VUE_APP_BASE_API}${source}`;
            return `${process.env.VUE_APP_BASE_API}/${source}`;
        },
        resolveUploadedImageUrl(response) {
            const payload = response && response.data ? response.data : response;
            if (typeof payload === "string") return this.normalizeUploadedImageUrl(payload);
            const candidate = payload && (payload.url || payload.fileUrl || payload.previewImage || payload.src || payload.downloadUrl || payload.filePath);
            return this.normalizeUploadedImageUrl(candidate);
        },
        getCollectionImageUrl(record) {
            if (!record) return "";
            return this.normalizeUploadedImageUrl(record.previewImage || record.imageUrl || record.fileUrl || record.url || record.pictureUrl);
        },
        openImagePreview(source) {
            const imageUrl = this.normalizeUploadedImageUrl(source);
            if (!imageUrl) return;
            this.imagePreviewUrl = imageUrl;
            this.imagePreviewVisible = true;
        },
        triggerImageUpload() {
            const uploadRef = this.$refs.collectionImageUpload;
            const uploadInput = uploadRef && uploadRef.$el ? uploadRef.$el.querySelector("input[type='file']") : null;
            if (uploadInput) {
                uploadInput.click();
            }
        },
        setLocalPreviewImage(file) {
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (event) => {
                this.$set(this.createForm, "previewImage", event.target.result);
            };
            reader.readAsDataURL(file);
        },
        uploadCollectionImage(option) {
            const rawFile = option && option.file;
            if (!rawFile) return;
            this.setLocalPreviewImage(rawFile);
            const formData = new FormData();
            formData.append("file", rawFile);
            formData.append("bizType", "cpwh");
            formData.append("bizId", this.recordid);
            this.imageUploading = true;
            uploadBookFile(formData).then((response) => {
                const uploadedImageUrl = this.resolveUploadedImageUrl(response);
                this.$set(this.createForm, "previewImage", uploadedImageUrl || response.data.fileUrl || this.createForm.previewImage);
                this.$message.success("图片上传成功");
                if (option && typeof option.onSuccess === "function") {
                    option.onSuccess(response, rawFile);
                }
            }).catch((error) => {
                this.$message.error("图片上传失败");
                if (option && typeof option.onError === "function") {
                    option.onError(error);
                }
            }).finally(() => {
                this.imageUploading = false;
            });
        },

        toggleSelection(key, checked) { this.selectedRowKeys = checked ? Array.from(new Set([...this.selectedRowKeys, key])) : this.selectedRowKeys.filter((item) => item !== key); },
        resetFilters() { this.filters = createDefaultFilters(); this.currentPage = 1; this.selectedRowKeys = []; this.listQuery(); },
        selectedRecords() { return this.sourceData.filter((item) => this.selectedRowKeys.includes(item.recordKey)); },
        openCreateModal() { this.recordid = null; this.createForm = this.buildCreateForm(); this.imageUploading = false; this.createModalVisible = true; },
        closeCreateModal() { this.imageUploading = false; this.createModalVisible = false; },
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
            if (this.imageUploading) return this.$message.warning("图片上传中，请稍后保存");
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
            this.recordid = record.id
            collectionDetail({ id: record.id }).then(response => {
                this.createModalVisible = true;
                this.imageUploading = false;
                this.createForm = {
                    ...response.data,
                    previewImage: this.getCollectionImageUrl(response.data) || null
                }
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

.collection-result-item__image {
    width: 96px;
    height: 96px;
    border-radius: 8px;
    overflow: hidden;
    cursor: zoom-in;
    display: block;
    border: 1px solid rgba(201, 213, 227, .9)
}

.collection-result-item__image :deep(.el-image__inner) {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform .25s ease
}

.collection-result-item__image:hover :deep(.el-image__inner) {
    transform: scale(1.04)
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

.create-img-preview__img,
.create-img-preview__img-wrap {
    width: 100%;
    height: 100%;
}

.create-img-preview__img-wrap {
    display: block
}

.create-img-preview__img-wrap :deep(.el-image__inner) {
    width: 100%;
    height: 100%;
    object-fit: cover
}

.create-img-preview__fallback {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(145deg, #edf2fa 0%, #d9e1ee 100%);
    color: #8ea0b8;
    font-size: 32px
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

.create-img-actions {
    display: flex;
    justify-content: flex-end;
    margin-top: 8px
}

.collection-image-preview-dialog :deep(.el-dialog__body) {
    padding: 16px
}

.collection-image-preview-dialog__body {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 280px;
    background: #f7f9fc;
    border-radius: 10px;
    overflow: hidden
}

.collection-image-preview-dialog__image {
    max-width: 100%;
    max-height: 72vh;
    object-fit: contain;
    display: block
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
