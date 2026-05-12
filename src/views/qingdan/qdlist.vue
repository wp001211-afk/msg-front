<template>
    <div class="collection-list-page">
        <el-card shadow="never" class="collection-list-card">
            <div class="collection-list-toolbar">
                <div class="collection-list-toolbar__actions">
                    <el-button type="primary" size="small" @click="openCreateModal">新增</el-button>
                    <!-- <el-button size="small" @click="copySelectedList(false)">复制</el-button> -->
                    <el-button size="small" plain @click="copySelectedList(true)">复制副本</el-button>
                </div>

                <div class="collection-list-toolbar__search">
                    <el-input v-model.trim="listKeyword" clearable placeholder="请输入清单名称关键词" @clear="handleListSearch"
                        @keyup.enter.native="handleListSearch">
                        <el-button slot="append" icon="el-icon-search" @click="handleListSearch" />
                    </el-input>
                </div>
            </div>

            <el-table ref="mainTable" v-loading="listLoading" :data="projects" height="calc(100vh - 280px)"
                class="collection-table" @selection-change="handleListSelectionChange">
                <el-table-column type="selection" width="50" align="center" />
                <el-table-column type="index" label="序号" width="70" align="center" />
                <el-table-column prop="name" label="清单名称" min-width="220" show-overflow-tooltip />
                <el-table-column label="创建时间" min-width="160" show-overflow-tooltip>
                    <template slot-scope="{ row }">
                        {{ getListCreatedAt(row) || "--" }}
                    </template>
                </el-table-column>
                <el-table-column label="藏品数" width="100" align="center">
                    <template slot-scope="{ row }">
                        {{ getListCount(row) }}
                    </template>
                </el-table-column>
                <el-table-column label="操作" align="center" fixed="right" width="220">
                    <template slot-scope="{ row }">
                        <el-button type="text" @click="openDetailModal(row)">查看明细</el-button>
                        <el-button type="text" @click="openEditModal(row)">修改</el-button>
                        <el-button type="text" class="danger-text" @click="deleteSelectedList(row)">删除</el-button>
                    </template>
                </el-table-column>
            </el-table>

            <div class="collection-result-footer">
                <el-pagination background layout="total, sizes, prev, pager, next, jumper" :page-sizes="pageSizes"
                    :page-size="pageSize" :current-page="currentPage" :total="pageCount" @size-change="pageSizeChange"
                    @current-change="currentPageChange" />
            </div>
        </el-card>

        <el-dialog :visible.sync="detailVisible" :title="detailModalTitle" width="92%" top="4vh" append-to-body
            destroy-on-close :close-on-click-modal="false" @close="closeDetailModal">
            <div v-loading="detailLoading" class="collection-detail-modal">
                <div class="collection-detail-modal__toolbar">
                    <div class="collection-detail-modal__title">
                        <span>清单名称</span>
                        <el-input v-model.trim="detailDraftName" :disabled="detailMode === 'view'"
                            placeholder="请输入清单名称" />
                    </div>

                    <div class="collection-detail-modal__actions">
                        <el-button type="primary" size="small" icon="el-icon-plus"
                            @click="openPickerModal">添加</el-button>
                        <el-button size="small" icon="el-icon-delete" @click="deleteSelectedDetailRows">删除</el-button>
                        <el-button size="small" icon="el-icon-printer" @click="printDetail">打印 / 导出 PDF</el-button>
                    </div>
                </div>

                <el-table ref="detailTable" :data="detailDraftRows" height="480"
                    class="collection-table" @selection-change="handleDetailSelectionChange">
                    <el-table-column type="selection" width="50" align="center" />
                    <el-table-column type="index" label="序号" width="60" align="center" fixed="left" />
                    <el-table-column prop="name" label="藏品名称" min-width="160" fixed="left" show-overflow-tooltip>
                        <template slot-scope="{ row }">
                            <span class="collection-link">{{ row.name || "--" }}</span>
                        </template>
                    </el-table-column>
                    <el-table-column prop="categoryLevel1" label="类别一级" width="110" show-overflow-tooltip />
                    <el-table-column prop="categoryLevel2" label="类别二级" width="130" show-overflow-tooltip />
                    <el-table-column prop="material" label="质地" width="100" show-overflow-tooltip />
                    <el-table-column prop="size" label="尺寸(cm)" min-width="260" show-overflow-tooltip />
                    <el-table-column prop="actualCount" label="实存数量" width="90" align="center" />
                    <el-table-column prop="registerNo" label="藏品登记号" width="140" show-overflow-tooltip />
                    <el-table-column prop="author" label="作者" width="120" show-overflow-tooltip />
                    <el-table-column label="图片" width="120" align="center">
                        <template slot-scope="{ row }">
                            <el-image v-if="getCollectionImageUrl(row)" :src="getCollectionImageUrl(row)"
                                :preview-src-list="[getCollectionImageUrl(row)]" fit="cover"
                                class="collection-thumb__image">
                                <div slot="error" class="collection-thumb collection-thumb--plain collection-thumb--empty">
                                    <i class="el-icon-picture-outline" />
                                </div>
                            </el-image>
                            <div v-else class="collection-thumb collection-thumb--plain collection-thumb--empty">
                                <i class="el-icon-picture-outline" />
                            </div>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <span slot="footer" class="dialog-footer">
                <el-button @click="closeDetailModal">取消</el-button>
                <el-button type="primary" @click="saveDetailList">保存清单</el-button>
            </span>
        </el-dialog>

        <el-dialog :visible.sync="pickerVisible" title="藏品" width="92%" top="3vh" append-to-body destroy-on-close
            :close-on-click-modal="false" @close="closePickerModal">
            <div class="collection-picker-modal">
                <div class="collection-picker-filter">
                    <div v-for="field in pickerFilterFields" :key="field.key" class="collection-picker-filter__item">
                        <div class="collection-picker-filter__label">{{ field.label }}</div>
                        <div class="collection-picker-filter__control">
                            <el-input v-if="field.type === 'input'" v-model.trim="pickerFilters[field.key]"
                                :placeholder="field.placeholder" @keyup.enter.native="handlePickerSearch" />

                            <el-select v-else-if="field.type === 'select'" v-model="pickerFilters[field.key]" clearable
                                filterable :placeholder="field.placeholder" style="width: 100%;">
                                <el-option v-for="option in field.options" :key="option" :label="option"
                                    :value="option" />
                            </el-select>

                            <div v-else class="collection-picker-range">
                                <el-input v-model.trim="pickerFilters[field.key + 'Start']"
                                    :placeholder="field.placeholders[0]" @keyup.enter.native="handlePickerSearch" />
                                <span class="collection-picker-range__divider">~</span>
                                <el-input v-model.trim="pickerFilters[field.key + 'End']"
                                    :placeholder="field.placeholders[1]" @keyup.enter.native="handlePickerSearch" />
                            </div>
                        </div>
                    </div>
                </div>

                <div class="collection-picker-filter__actions">
                    <el-button size="small" @click="resetPickerFilters">重置</el-button>
                    <el-button type="primary" size="small" icon="el-icon-search"
                        @click="handlePickerSearch">查询</el-button>
                </div>

                <el-table ref="pickerTable" v-loading="pickerLoading" :data="pickerLibraryRows"
                    border height="470" class="collection-table" @selection-change="handlePickerSelectionChange">
                    <el-table-column type="selection" width="50" align="center" />
                    <el-table-column label="序号" width="70" align="center" fixed="left">
                        <template slot-scope="scope">
                            {{ scope.$index + 1 + (pickerCurrentPage - 1) * pickerPageSize }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="displayCode" label="藏品总登记号" width="140" fixed="left" show-overflow-tooltip />
                    <el-table-column prop="name" label="藏品名称" min-width="180" fixed="left" show-overflow-tooltip />
                    <el-table-column prop="categoryLevel1" label="类目一" width="110" show-overflow-tooltip />
                    <el-table-column prop="categoryLevel2" label="分类二" width="130" show-overflow-tooltip />
                    <el-table-column prop="categoryLevel3" label="类目三" width="110" show-overflow-tooltip />
                    <el-table-column prop="creationYear" label="创作年代" width="110" show-overflow-tooltip />
                    <el-table-column prop="material" label="质地" width="90" show-overflow-tooltip />
                    <el-table-column prop="size" label="尺寸" min-width="220" show-overflow-tooltip />
                    <el-table-column prop="actualCount" label="实存数量" width="90" align="center" />
                    <el-table-column prop="source" label="来源" width="100" show-overflow-tooltip />
                    <el-table-column prop="collectionSource" label="藏品来源" width="180" show-overflow-tooltip />
                    <el-table-column prop="storageDate" label="入库日期" width="110" show-overflow-tooltip />
                    <el-table-column prop="registerNo" label="藏品登记号" width="120" show-overflow-tooltip />
                    <el-table-column prop="author" label="作者" width="100" show-overflow-tooltip />
                    <el-table-column prop="technique" label="收藏技法" width="110" show-overflow-tooltip />
                    <el-table-column prop="form" label="形态分类" width="110" show-overflow-tooltip />
                    <el-table-column prop="subject" label="题材" width="120" show-overflow-tooltip />
                    <el-table-column prop="valueLevel" label="价值等级" width="100" show-overflow-tooltip />
                    <el-table-column prop="platformOpen" label="平台开放" width="100" show-overflow-tooltip />
                    <el-table-column prop="socialOpen" label="社会开放" width="100" show-overflow-tooltip />
                    <el-table-column label="图片" width="100" align="center">
                        <template slot-scope="{ row }">
                            <el-image v-if="getCollectionImageUrl(row)" :src="getCollectionImageUrl(row)"
                                :preview-src-list="[getCollectionImageUrl(row)]" fit="cover"
                                class="collection-thumb__image collection-thumb__image--sm">
                                <div slot="error" class="collection-thumb collection-thumb--sm collection-thumb--plain collection-thumb--empty">
                                    <i class="el-icon-picture-outline" />
                                </div>
                            </el-image>
                            <div v-else class="collection-thumb collection-thumb--sm collection-thumb--plain collection-thumb--empty">
                                <i class="el-icon-picture-outline" />
                            </div>
                        </template>
                    </el-table-column>
                    <el-table-column label="库存状态" width="100" align="center">
                        <template slot-scope="{ row }">
                            <span class="collection-status"
                                :class="'collection-status--' + (row.storageStatus === '在库' ? 'success' : 'warning')">
                                {{ row.storageStatus || "--" }}
                            </span>
                        </template>
                    </el-table-column>
                    <el-table-column prop="storageOrg" label="存储单位(部门)" width="150" show-overflow-tooltip />
                </el-table>

                <div class="collection-result-footer">
                    <el-pagination background layout="total, sizes, prev, pager, next, jumper"
                        :current-page="pickerCurrentPage" :page-size="pickerPageSize" :page-sizes="[20, 50, 100]"
                        :total="pickerTotal" @size-change="pickerPageSizeChange"
                        @current-change="pickerCurrentPageChange" />
                </div>
            </div>

            <span slot="footer" class="dialog-footer">
                <el-button @click="closePickerModal">取消</el-button>
                <el-button type="primary" @click="confirmPickerSelection">保存</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
import {
    inventoryList,
    inventorySave,
    inventoryUpdate,
    inventoryDetail,
    inventoryDelete,
    collectionList
} from '@/api/yewu/sumapi'

const pickerFilterFields = [
    { key: 'collectionName', label: '藏品名称', type: 'input', placeholder: '输入相关关键词' },
    { key: 'creationYear', label: '创作年代', type: 'range', placeholders: ['yyyymm', 'yyyymm'] },
    { key: 'collectionSource', label: '藏品来源', type: 'input', placeholder: '输入相关关键词' },
    { key: 'storageDate', label: '入库日期', type: 'range', placeholders: ['yyyymm', 'yyyymm'] },
    { key: 'registerNo', label: '藏品登记号', type: 'input', placeholder: '输入相关关键词' },
    { key: 'author', label: '作者', type: 'input', placeholder: '输入相关关键词' },
    { key: 'form', label: '形态分类', type: 'input', placeholder: '输入相关关键词' },
    { key: 'subject', label: '题材', type: 'input', placeholder: '输入相关关键词' }
]

const collectionLibraryRows = []
const collectionListSeed = []

function emptyPickerFilters() {
    return {
        collectionName: '',
        category: undefined,
        creationYearStart: '',
        creationYearEnd: '',
        source: undefined,
        collectionSource: '',
        storageDateStart: '',
        storageDateEnd: '',
        registerNo: '',
        author: '',
        form: '',
        subject: '',
        platformOpen: undefined,
        socialOpen: undefined,
        valueLevel: undefined,
        storageStatus: undefined
    }
}

function cloneRows(rows) {
    return (rows || []).map(function (item) {
        return { ...item }
    })
}

function formatDate(value) {
    var date = value instanceof Date ? value : new Date(value)
    if (Number.isNaN(date.getTime())) {
        return ''
    }

    var year = date.getFullYear()
    var month = String(date.getMonth() + 1).padStart(2, '0')
    var day = String(date.getDate()).padStart(2, '0')

    return year + '-' + month + '-' + day
}

function normalizeInventoryRows(rows) {
    return (rows || []).map(function (item) {
        var count = item.collectionCount
        if (count === undefined || count === null || count === '') {
            count = item.count
        }
        if ((count === undefined || count === null || count === '') && Array.isArray(item.itemList)) {
            count = item.itemList.length
        }

        return {
            ...item,
            tempId: item.tempId || item.key || '',
            name: item.name || item.inventoryName || item.title || '',
            createdAt: item.createdAt || item.createTime || item.createDate || '',
            collectionCount: count === undefined || count === null || count === '' ? 0 : count
        }
    })
}

function normalizePickerRows(rows) {
    return (rows || []).map(function (item) {
        return {
            ...item,
            collectionId: item.collectionId || item.collectionDetailId || item.id || item.displayCode || item.display_code || item.registerNo || item.code || item.name || '',
            name: item.name || item.collectionName || '',
            displayCode: item.displayCode || item.display_code || item.collectionCode || item.registerNo || item.code || '',
            categoryLevel1: item.categoryLevel1 || item.category1 || '',
            categoryLevel2: item.categoryLevel2 || item.category2 || '',
            categoryLevel3: item.categoryLevel3 || item.category3 || ''
        }
    })
}

function normalizeDetailRows(source) {
    var rows = []

    if (Array.isArray(source)) {
        rows = source
    } else if (source && Array.isArray(source.itemList)) {
        rows = source.itemList
    }

    return rows.map(function (item) {
        var detail = item.collectionDetail || item.item || item

        return {
            ...detail,
            collectionId: detail.collectionId || detail.collectionDetailId || detail.id || item.collectionDetailId || detail.displayCode || detail.display_code || detail.registerNo || detail.name || '',
            name: detail.name || detail.collectionName || '',
            categoryLevel1: detail.categoryLevel1 || detail.category1 || '',
            categoryLevel2: detail.categoryLevel2 || detail.category2 || '',
            categoryLevel3: detail.categoryLevel3 || detail.category3 || '',
            displayCode: detail.displayCode || detail.display_code || detail.collectionCode || detail.registerNo || detail.code || ''
        }
    })
}

export default {
    name: 'QdList',
    data() {
        return {
            pickerFilterFields,
            listLoading: false,
            detailLoading: false,
            pickerLoading: false,
            listKeyword: '',
            projects: normalizeInventoryRows(collectionListSeed),
            selectedListRows: [],
            detailRowsMap: {},
            detailVisible: false,
            activeListKey: '',
            detailDraftKey: '',
            detailDraftName: '',
            detailDraftRows: [],
            detailMode: 'view',
            selectedDetailRows: [],
            pickerVisible: false,
            pickerFilters: emptyPickerFilters(),
            selectedPickerRows: [],
            pickerLibraryRows: normalizePickerRows(collectionLibraryRows),
            pageSize: 20,
            pageSizes: [20, 50, 100, 500],
            currentPage: 1,
            pageCount: collectionListSeed.length,
            pickerCurrentPage: 1,
            pickerPageSize: 20,
            pickerTotal: collectionLibraryRows.length
        }
    },
    computed: {
        detailModalTitle() {
            if (this.detailMode === 'create') {
                return '新建清单'
            }
            if (this.detailMode === 'edit') {
                return '修改清单'
            }
            return '清单明细'
        }
    },
    mounted() {
        this.listQuery()
    },
    methods: {
        getListId(row) {
            if (!row) {
                return ''
            }
            return row.id || row.tempId || row.name || ''
        },
        getCollectionId(row) {
            if (!row) {
                return ''
            }
            return row.collectionId || row.collectionDetailId || row.id || row.displayCode || row.registerNo || row.name || ''
        },
        createLocalListId() {
            return 'list-' + Date.now() + '-' + Math.random().toString(16).slice(2, 6)
        },
        getListCreatedAt(row) {
            if (!row) {
                return ''
            }
            return row.createdAt || row.createTime || row.createDate || ''
        },
        getListCount(row) {
            if (!row) {
                return 0
            }

            var count = row.collectionCount
            if (count === undefined || count === null || count === '') {
                count = row.count
            }
            if ((count === undefined || count === null || count === '') && Array.isArray(row.itemList)) {
                count = row.itemList.length
            }

            return count === undefined || count === null || count === '' ? 0 : count
        },
        normalizeUploadedImageUrl(source) {
            if (!source || typeof source !== 'string') {
                return ''
            }
            if (/^(https?:|data:|blob:)/.test(source)) {
                return source
            }
            if (source.indexOf(process.env.VUE_APP_BASE_API) === 0) {
                return source
            }
            if (source.charAt(0) === '/') {
                return process.env.VUE_APP_BASE_API + source
            }
            return process.env.VUE_APP_BASE_API + '/' + source
        },
        getCollectionImageUrl(record) {
            if (!record) {
                return ''
            }
            return this.normalizeUploadedImageUrl(
                record.previewImage || record.imageUrl || record.fileUrl || record.url || record.pictureUrl
            )
        },
        clearSelection(refName) {
            var self = this
            this.$nextTick(function () {
                var table = self.$refs[refName]
                if (table && table.clearSelection) {
                    table.clearSelection()
                }
            })
        },
        setSelection(refName, rows) {
            var self = this
            this.$nextTick(function () {
                var table = self.$refs[refName]
                if (!table || !table.clearSelection || !table.toggleRowSelection) {
                    return
                }

                table.clearSelection()
                    ; (rows || []).forEach(function (row) {
                        table.toggleRowSelection(row, true)
                    })
            })
        },
        handleListSelectionChange(rows) {
            this.selectedListRows = rows
        },
        handleDetailSelectionChange(rows) {
            this.selectedDetailRows = rows
        },
        handlePickerSelectionChange(rows) {
            this.selectedPickerRows = rows
        },
        pageSizeChange(val) {
            this.pageSize = val
            this.currentPage = 1
            this.listQuery()
        },
        currentPageChange(val) {
            this.currentPage = val
            this.listQuery()
        },
        pickerPageSizeChange(val) {
            this.pickerPageSize = val
            this.pickerCurrentPage = 1
            this.pickerQuery()
        },
        pickerCurrentPageChange(val) {
            this.pickerCurrentPage = val
            this.pickerQuery()
        },
        handleListSearch() {
            this.currentPage = 1
            this.listQuery()
        },
        getSelectedListRows() {
            return this.selectedListRows.slice()
        },
        normalizeRangeValue(value) {
            return String(value || '').replace(/[^\d]/g, '')
        },
        matchesPickerField(item, field) {
            if (field.type === 'range') {
                var start = this.normalizeRangeValue(this.pickerFilters[field.key + 'Start'])
                var end = this.normalizeRangeValue(this.pickerFilters[field.key + 'End'])

                if (!start && !end) {
                    return true
                }

                var current = this.normalizeRangeValue(item[field.key])
                return !!current && (!start || current >= start) && (!end || current <= end)
            }

            var value = this.pickerFilters[field.key]
            if (value === undefined || value === null || value === '') {
                return true
            }

            var currentValue = item[field.key] || ''
            if (field.type === 'select') {
                return String(currentValue) === String(value)
            }

            return String(currentValue).toLowerCase().includes(String(value).toLowerCase())
        },
        applyPickerFilters(rows) {
            var self = this
            return (rows || []).filter(function (item) {
                return self.pickerFilterFields.every(function (field) {
                    return self.matchesPickerField(item, field)
                })
            })
        },
        listQuery() {
            var self = this
            var data = {
                pageNum: this.currentPage,
                pageSize: this.pageSize
            }

            if (this.listKeyword) {
                data.name = this.listKeyword
            }

            this.listLoading = true
            return inventoryList(data)
                .then(function (res) {
                    var rows = normalizeInventoryRows((res && res.rows) || [])
                    self.projects = rows
                    self.pageCount = res && res.total !== undefined ? res.total : rows.length
                    self.selectedListRows = []
                    self.clearSelection('mainTable')
                })
                .catch(function () {
                    if (!self.projects.length) {
                        var fallbackRows = normalizeInventoryRows(collectionListSeed)
                        self.projects = fallbackRows
                        self.pageCount = fallbackRows.length
                    }
                    self.selectedListRows = []
                    self.clearSelection('mainTable')
                })
                .finally(function () {
                    self.listLoading = false
                })
        },
        pickerQuery() {
            var self = this
            var data = {
                pageNum: this.pickerCurrentPage,
                pageSize: this.pickerPageSize,
                ...this.pickerFilters
            }

            this.pickerLoading = true
            collectionList(data)
                .then(function (res) {
                    var rows = normalizePickerRows((res && res.rows) || [])
                    self.pickerLibraryRows = rows
                    self.pickerTotal = res && res.total !== undefined ? res.total : rows.length
                    self.selectedPickerRows = []
                    self.clearSelection('pickerTable')
                })
                .catch(function () {
                    var fallbackRows = normalizePickerRows(self.applyPickerFilters(collectionLibraryRows))
                    var start = (self.pickerCurrentPage - 1) * self.pickerPageSize
                    var end = start + self.pickerPageSize

                    self.pickerLibraryRows = fallbackRows.slice(start, end)
                    self.pickerTotal = fallbackRows.length
                    self.selectedPickerRows = []
                    self.clearSelection('pickerTable')
                })
                .finally(function () {
                    self.pickerLoading = false
                })
        },
        buildInventorySavePayload(name, detailRows) {
            var rows = cloneRows(detailRows)
            var itemList = rows.map(
                function (item) {
                    return {
                        collectionDetailId: item.id || item.collectionDetailId || this.getCollectionId(item),
                        collectionDetail: item
                    }
                }.bind(this)
            )

            return {
                name: name,
                itemList: itemList,
                count: rows.length
            }
        },
        resolveDetailRows(row, forceRemote) {
            var self = this
            var listId = this.getListId(row)
            var cachedRows = listId ? this.detailRowsMap[listId] : null

            if (!forceRemote && cachedRows) {
                return Promise.resolve(cloneRows(cachedRows))
            }

            if (!forceRemote && row && Array.isArray(row.itemList)) {
                var normalizedByRow = normalizeDetailRows(row.itemList)
                if (listId) {
                    this.$set(this.detailRowsMap, listId, cloneRows(normalizedByRow))
                }
                return Promise.resolve(normalizedByRow)
            }

            if (!row || (!row.id && !listId)) {
                return Promise.resolve([])
            }

            return inventoryDetail({ id: row.id })
                .then(function (res) {
                    var payload = (res && res.data) || res || {}
                    var rows = normalizeDetailRows(payload)

                    if (listId) {
                        self.$set(self.detailRowsMap, listId, cloneRows(rows))
                    }
                    if (payload && payload.name && !row.name) {
                        row.name = payload.name
                    }

                    return rows
                })
                .catch(function () {
                    if (cachedRows) {
                        return cloneRows(cachedRows)
                    }
                    if (row && Array.isArray(row.itemList)) {
                        return normalizeDetailRows(row.itemList)
                    }
                    return []
                })
        },
        hydrateDetailDraft(row, mode) {
            var self = this

            this.detailMode = mode
            this.activeListKey = row ? this.getListId(row) : ''
            this.detailDraftKey = this.activeListKey || this.createLocalListId()
            this.detailDraftName = row && row.name ? row.name : ''
            this.detailDraftRows = []
            this.selectedDetailRows = []
            this.detailVisible = true
            this.clearSelection('detailTable')

            if (!row) {
                return
            }

            this.detailLoading = true
            this.resolveDetailRows(row, !!row.id)
                .then(function (rows) {
                    self.detailDraftRows = rows
                    if (!self.detailDraftName && row.name) {
                        self.detailDraftName = row.name
                    }
                    if (self.detailDraftKey) {
                        self.$set(self.detailRowsMap, self.detailDraftKey, cloneRows(rows))
                    }
                })
                .finally(function () {
                    self.detailLoading = false
                })
        },
        openCreateModal() {
            this.hydrateDetailDraft(null, 'create')
        },
        openEditModal(row) {
            if (row && this.getListId(row)) {
                this.hydrateDetailDraft(row, 'edit')
                return
            }

            var selected = this.getSelectedListRows()
            if (selected.length !== 1) {
                this.$message.warning('请选择一条清单数据进行修改')
                return
            }

            this.hydrateDetailDraft(selected[0], 'edit')
        },
        openDetailModal(row) {
            if (row && this.getListId(row)) {
                this.hydrateDetailDraft(row, 'view')
                return
            }

            var selected = this.getSelectedListRows()
            if (selected.length !== 1) {
                this.$message.warning('请选择一条清单数据查看明细')
                return
            }

            this.hydrateDetailDraft(selected[0], 'view')
        },
        closeDetailModal() {
            this.detailVisible = false
            this.detailLoading = false
            this.selectedDetailRows = []
            this.detailDraftRows = []
            this.detailDraftName = ''
            this.detailDraftKey = ''
            this.activeListKey = ''
            this.detailMode = 'view'
            this.closePickerModal()
            this.clearSelection('detailTable')
        },
        openPickerModal() {
            this.selectedPickerRows = []
            this.pickerCurrentPage = 1
            this.pickerVisible = true
            this.pickerQuery()
        },
        closePickerModal() {
            this.pickerVisible = false
            this.selectedPickerRows = []
            this.clearSelection('pickerTable')
        },
        copySelectedList(asDuplicate) {
            var self = this
            var selected = this.getSelectedListRows()

            if (!selected.length) {
                this.$message.warning('请先勾选要复制的清单')
                return
            }

            this.listLoading = true
            Promise.all(
                selected.map(function (item) {
                    return self.resolveDetailRows(item, !!item.id).then(function (detailRows) {
                        var sourceName = item.name || '未命名清单'
                        var copyName = asDuplicate ? sourceName + '副本' : sourceName + '-复制'
                        var payload = self.buildInventorySavePayload(copyName, detailRows)
                        return inventorySave(payload)
                    })
                })
            ).then(function () {
                self.$message.success(asDuplicate ? '清单副本已创建' : '清单已复制')
                self.currentPage = 1
                return self.listQuery()
            }).catch(function () {
                self.$message.error(asDuplicate ? '清单副本创建失败' : '清单复制失败')
            }).finally(function () {
                self.listLoading = false
            })
        },
        removeLists(targetRows) {
            var removeMap = {}

            targetRows.forEach(
                function (item) {
                    var key = this.getListId(item)
                    if (!key) {
                        return
                    }
                    removeMap[key] = true
                    this.$delete(this.detailRowsMap, key)
                }.bind(this)
            )

            this.projects = this.projects.filter(
                function (item) {
                    return !removeMap[this.getListId(item)]
                }.bind(this)
            )
            this.selectedListRows = []
            this.clearSelection('mainTable')
        },
        deleteSelectedList(row) {
            var self = this
            var targets = row ? [row] : this.getSelectedListRows()

            if (!targets.length) {
                this.$message.warning('请先勾选要删除的清单')
                return
            }

            this.$confirm('是否确认删除选中的清单?', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            })
                .then(function () {
                    var serverRows = targets.filter(function (item) {
                        return !!item.id
                    })

                    if (!serverRows.length) {
                        self.removeLists(targets)
                        self.pageCount = Math.max(0, self.pageCount - targets.length)
                        self.$message.success('删除成功')
                        return
                    }

                    Promise.all(
                        serverRows.map(function (item) {
                            return inventoryDelete({ id: item.id })
                        })
                    )
                        .then(function () {
                            self.removeLists(targets)
                            self.$message.success('删除成功')
                            self.listQuery()
                        })
                        .catch(function () { })
                })
                .catch(function () { })
        },
        saveSelectedList() {
            var selected = this.getSelectedListRows()
            if (!selected.length) {
                this.$message.warning('请先勾选要保存的清单')
                return
            }

            var selectedMap = {}
            selected.forEach(
                function (item) {
                    selectedMap[this.getListId(item)] = true
                }.bind(this)
            )

            this.projects = this.projects.map(
                function (item) {
                    var key = this.getListId(item)
                    if (!selectedMap[key]) {
                        return item
                    }

                    var detailRows = this.detailRowsMap[key] || normalizeDetailRows(item.itemList)
                    return normalizeInventoryRows([
                        {
                            ...item,
                            collectionCount: detailRows.length
                        }
                    ])[0]
                }.bind(this)
            )
            this.$message.success('已更新选中清单的藏品数量')
        },
        deleteSelectedDetailRows() {
            if (!this.selectedDetailRows.length) {
                this.$message.warning('请先勾选要删除的藏品')
                return
            }

            var removeMap = {}
            this.selectedDetailRows.forEach(
                function (item) {
                    removeMap[this.getCollectionId(item)] = true
                }.bind(this)
            )

            this.detailDraftRows = this.detailDraftRows.filter(
                function (item) {
                    return !removeMap[this.getCollectionId(item)]
                }.bind(this)
            )

            if (this.detailDraftKey) {
                this.$set(this.detailRowsMap, this.detailDraftKey, cloneRows(this.detailDraftRows))
            }
            this.selectedDetailRows = []
            this.clearSelection('detailTable')
            this.$message.success('清单明细已更新')
        },
        resetPickerFilters() {
            this.pickerFilters = emptyPickerFilters()
            this.pickerCurrentPage = 1
            this.selectedPickerRows = []
            this.clearSelection('pickerTable')
            this.pickerQuery()
        },
        handlePickerSearch() {
            this.pickerCurrentPage = 1
            this.pickerQuery()
        },
        confirmPickerSelection() {
            if (!this.selectedPickerRows.length) {
                this.$message.warning('请先勾选要添加的藏品')
                return
            }

            var nextRows = cloneRows(this.detailDraftRows)
            var existsIds = nextRows.map(this.getCollectionId).filter(Boolean)

            this.selectedPickerRows.forEach(function (item) {
                var collectionId = this.getCollectionId(item)

                if (!collectionId || existsIds.indexOf(collectionId) === -1) {
                    nextRows.push({ ...item })
                    if (collectionId) {
                        existsIds.push(collectionId)
                    }
                }
            }.bind(this))

            this.detailDraftRows = nextRows
            if (this.detailDraftKey) {
                this.$set(this.detailRowsMap, this.detailDraftKey, cloneRows(nextRows))
            }
            this.closePickerModal()
            this.$message.success('藏品已添加到清单')
        },
        printDetail() {
            this.$message.success('打印 / 导出 PDF 功能已触发')
        },
        exportWord() {
            this.$message.success('Word 导出功能已触发')
        },
        saveDetailList() {
            var self = this
            var name = (this.detailDraftName || '').trim()

            if (!name) {
                this.$message.warning('请输入清单名称')
                return
            }

            var detailRows = cloneRows(this.detailDraftRows)
            var count = detailRows.length
            var data = this.buildInventorySavePayload(name, detailRows)

            if (this.detailDraftKey) {
                this.$set(this.detailRowsMap, this.detailDraftKey, cloneRows(detailRows))
            }

            if (this.detailMode === 'create') {
                inventorySave(data)
                    .then(function () {
                        self.$message.success('清单保存成功')
                        self.listQuery()
                        self.closeDetailModal()
                    })
                    .catch(function () {
                        var draftKey = self.detailDraftKey || self.createLocalListId()
                        var newRow = normalizeInventoryRows([
                            {
                                tempId: draftKey,
                                name: name,
                                createdAt: formatDate(new Date()),
                                collectionCount: count
                            }
                        ])[0]

                        self.projects = [newRow].concat(self.projects)
                        self.pageCount += 1
                        self.$set(self.detailRowsMap, draftKey, cloneRows(detailRows))
                        self.selectedListRows = [newRow]
                        self.setSelection('mainTable', [newRow])
                        self.$message.success('清单已保存(Mock)')
                        self.closeDetailModal()
                    })
                return
            }

            data.id = this.activeListKey
            inventoryUpdate(data)
                .then(function () {
                    self.$message.success('清单更新成功')
                    self.listQuery()
                    self.closeDetailModal()
                })
                .catch(function () {
                    self.projects = self.projects.map(function (item) {
                        if (self.getListId(item) !== self.activeListKey) {
                            return item
                        }

                        return normalizeInventoryRows([
                            {
                                ...item,
                                name: name,
                                collectionCount: count
                            }
                        ])[0]
                    })

                    self.$set(self.detailRowsMap, self.activeListKey, cloneRows(detailRows))
                    var updatedRow = self.projects.find(function (item) {
                        return self.getListId(item) === self.activeListKey
                    })
                    if (updatedRow) {
                        self.selectedListRows = [updatedRow]
                        self.setSelection('mainTable', [updatedRow])
                    }
                    self.$message.success('清单已保存(Mock)')
                    self.closeDetailModal()
                })
        }
    }
}
</script>

<style scoped>
.collection-list-page {
    padding: 20px;
    background: #f5f8fc;
    min-height: calc(100vh - 84px);
}

.collection-list-card {
    border-radius: 10px;
}

.collection-list-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 16px;
}

.collection-list-toolbar__actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
}

.collection-list-toolbar__search {
    width: 320px;
    max-width: 100%;
}

.collection-result-footer {
    display: flex;
    justify-content: flex-end;
    margin-top: 16px;
}

.collection-table {
    border-radius: 8px;
    overflow: hidden;
}

.collection-detail-modal__toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 16px;
}

.collection-detail-modal__title {
    display: grid;
    grid-template-columns: auto minmax(320px, 420px);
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

.collection-picker-filter {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px 16px;
    margin-bottom: 14px;
}

.collection-picker-filter__item {
    display: grid;
    grid-template-columns: 88px minmax(0, 1fr);
    gap: 10px;
    align-items: center;
}

.collection-picker-filter__label {
    color: #17365d;
    font-weight: 700;
    text-align: right;
}

.collection-picker-filter__control {
    min-width: 0;
}

.collection-picker-range {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    gap: 8px;
    align-items: center;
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
    margin: 0 auto;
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

.collection-thumb--empty {
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
    font-size: 24px;
}

.collection-thumb__image {
    width: 88px;
    height: 62px;
    margin: 0 auto;
    border-radius: 6px;
    overflow: hidden;
    display: block;
}

.collection-thumb__image--sm {
    width: 84px;
    height: 60px;
}

.collection-thumb__image ::v-deep .el-image__inner {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 6px;
}

.collection-link {
    color: #2d6cdf;
    font-weight: 600;
}

.collection-status {
    display: inline-flex;
    align-items: center;
    justify-content: center;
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

.dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}

.danger-text {
    color: #f56c6c;
}

.collection-list-page ::v-deep .el-card__body {
    padding: 20px;
}

.collection-list-page ::v-deep .el-table th {
    background: #f4f8ff;
    color: #35506f;
    font-weight: 600;
}

.collection-list-page ::v-deep .el-dialog {
    border-radius: 10px;
}

.collection-list-page ::v-deep .el-dialog__body {
    padding-top: 14px;
}

@media (max-width: 1440px) {
    .collection-picker-filter {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }
}

@media (max-width: 1200px) {

    .collection-list-toolbar,
    .collection-detail-modal__toolbar {
        flex-direction: column;
        align-items: stretch;
    }

    .collection-list-toolbar__search {
        width: 100%;
    }

    .collection-detail-modal__title {
        grid-template-columns: 1fr;
    }

    .collection-detail-modal__actions {
        justify-content: flex-start;
    }

    .collection-picker-filter {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 768px) {
    .collection-list-page {
        padding: 12px;
    }

    .collection-picker-filter {
        grid-template-columns: 1fr;
    }

    .collection-picker-filter__item {
        grid-template-columns: 1fr;
    }

    .collection-picker-filter__label {
        text-align: left;
    }
}
</style>
