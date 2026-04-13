<template>
    <div class="system-page exhibition-page compact-list-page">
        <a-card :bordered="false" class="system-filter-card exhibition-filter-card">
            <div class="exhibition-filter-shell">
                <div class="exhibition-filter-fields">
                    <div class="field-block field-block--inline">
                        <label>展厅类型</label>
                        <a-select v-model="filters.hallType" allow-clear placeholder="展厅类型" style="width: 200px">
                            <a-select-option v-for="item in hallTypes" :key="item" :value="item">{{ item
                                }}</a-select-option>
                        </a-select>
                    </div>
                    <div class="field-block field-block--inline">
                        <label>监测状态</label>
                        <a-select v-model="filters.monitorStatus" allow-clear placeholder="监测状态" style="width: 200px">
                            <a-select-option v-for="item in monitorStatusList" :key="item" :value="item">{{ item
                                }}</a-select-option>
                        </a-select>
                    </div>
                </div>

                <div class="filter-actions exhibition-filter-actions">
                    <a-button type="primary" class="amber-action" @click="handleSearch">查询</a-button>
                    <a-button @click="resetFilters">重置</a-button>
                    <a-button type="primary" class="amber-action" icon="plus" @click="openDialog()">新增</a-button>
                </div>
            </div>
        </a-card>

        <!-- 统计行 -->
        <div class="stat-row">
            <span>监测点位总数: {{ totalCount }}</span>
            <span>报警: {{ alarmCount }}</span>
            <span>预警: {{ warnCount }}</span>
            <span>正常: {{ normalCount }}</span>
            <span>数据异常: {{ errorCount }}</span>
        </div>

        <a-card :bordered="false" class="system-table-card exhibition-table-card">
            <a-table :data-source="filteredRecords" :columns="columns" :pagination="pagination" row-key="id"
                :locale="{ emptyText: '非常抱歉~没有符合条件的数据' }">
                <template slot="indexCell" slot-scope="text, record, index">
                    {{ index + 1 }}
                </template>
                <template slot="actionCell" slot-scope="text, record">
                    <a class="action-link" @click="openDialog(record)">编辑</a>
                    <a class="action-link action-link--danger" @click="removeRecord(record.id)">删除</a>
                </template>
            </a-table>
        </a-card>

        <!-- 新增/编辑弹框 -->
        <a-modal :visible="dialogVisible" :title="editingId ? '编辑' : '新增'" :width="1320" :footer="null"
            :destroyOnClose="false" centered class="exhibition-modal" @cancel="closeDialog">
            <div class="exhibition-form">
                <div class="exhibition-form__body">
                    <!-- 第一行：展厅编号、展厅名称 -->
                    <div class="form-grid form-grid--double">
                        <div class="form-item">
                            <label><span class="required-star">*</span> 展厅编号：</label>
                            <div class="input-with-prefix">
                                <span class="prefix">ZT</span>
                                <a-input v-model="form.hallCode" placeholder="编号为数字或数字与字母的组合，不能重复。建议：如陶瓷厅可命名为TCT01。" />
                            </div>
                        </div>
                        <div class="form-item">
                            <label><span class="required-star">*</span> 展厅名称：</label>
                            <a-input v-model="form.hallName" placeholder="此处为必填" />
                        </div>
                    </div>

                    <!-- 第二行：展厅负责人、展厅类型 -->
                    <div class="form-grid form-grid--double">
                        <div class="form-item">
                            <label>展厅负责人：</label>
                            <a-select v-model="form.manager" placeholder="请选择展厅负责人" style="width: 100%">
                                <a-select-option v-for="item in managerList" :key="item" :value="item">{{ item
                                    }}</a-select-option>
                            </a-select>
                        </div>
                        <div class="form-item">
                            <label><span class="required-star">*</span> 展厅类型：</label>
                            <a-select v-model="form.hallType" placeholder="请选择展厅类型" style="width: 100%">
                                <a-select-option v-for="item in hallTypes" :key="item" :value="item">{{ item
                                    }}</a-select-option>
                            </a-select>
                        </div>
                    </div>

                    <!-- 第三行：展厅大小 -->
                    <div class="form-grid form-grid--double">
                        <div class="form-item">
                            <label><span class="required-star">*</span> 展厅大小(m)：</label>
                            <div class="size-input-group">
                                <a-input v-model.number="form.length" placeholder="长" style="width: 120px" />
                                <span class="unit">m</span>
                                <span class="divider">×</span>
                                <a-input v-model.number="form.width" placeholder="宽" style="width: 120px" />
                                <span class="unit">m</span>
                                <a-input v-model="form.area" placeholder="面积" style="width: 120px" disabled />
                                <span class="unit">m² (平方米)</span>
                            </div>
                        </div>
                        <div class="form-item"></div>
                    </div>

                    <!-- 第四行：展厅所在位置 -->
                    <div class="form-grid form-grid--double">
                        <div class="form-item">
                            <label>展厅所在位置：</label>
                            <a-select v-model="form.location" placeholder="请选择展厅所在位置" style="width: 100%">
                                <a-select-option v-for="item in locationList" :key="item" :value="item">{{ item
                                    }}</a-select-option>
                            </a-select>
                        </div>
                        <div class="form-item">
                            <label></label>
                            <a-input v-model="form.detailLocation" placeholder="详细位置" />
                        </div>
                    </div>

                    <!-- 展厅平面图 -->
                    <div class="form-grid form-grid--single">
                        <div class="form-item form-item--upload">
                            <label>展厅平面图：</label>
                            <div class="upload-group">
                                <a-button type="primary" class="amber-action">上传附件</a-button>
                                <span class="upload-tip">您可以上传多张图片，若您开通了监测预警与评估子系统，请务必及时补充展厅平面图</span>
                            </div>
                        </div>
                    </div>

                    <!-- 当前展览 -->
                    <div class="form-grid form-grid--single">
                        <div class="form-item form-item--status">
                            <label>当前展览：</label>
                            <div class="status-group">
                                <a-tag color="red">空闲</a-tag>
                                <div class="status-tip">
                                    <p>您可以通过<a class="link">展览信息管理</a>设置本展厅展览信息</p>
                                    <p>您可以通过<a class="link">展柜信息管理</a>设置此展厅所有的展柜</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 展览藏品 -->
                    <div class="detail-block">
                        <div class="detail-block__header">
                            <div class="detail-block__label">展览藏品：</div>
                            <a class="download-link" @click="downloadCollections">下载当前展厅藏品信息</a>
                        </div>
                        <a-table :data-source="currentHallCollections" :columns="collectionColumns" :pagination="false"
                            row-key="collectionCode" size="middle" :locale="{ emptyText: '暂无藏品列表' }" />
                    </div>
                </div>

                <div class="exhibition-form__footer">
                    <a-button type="primary" class="amber-action" @click="saveRecord">保存</a-button>
                    <a-button @click="closeDialog">取消</a-button>
                </div>
            </div>
        </a-modal>
    </div>
</template>

<script>
import moment from "moment";

// 展厅类型选项
const hallTypes = ["基本陈列厅", "专题展厅", "临时展厅", "特展厅", "典藏厅"];
// 监测状态选项
const monitorStatusList = ["正常", "报警", "预警", "数据异常"];
// 负责人选项（模拟）
const managerList = ["张三", "李四", "王五", "赵六"];
// 位置选项（模拟）
const locationList = ["一层", "二层", "三层", "地下一层"];

// 空表单
const createEmptyForm = () => ({
    hallCode: "",
    hallName: "",
    manager: undefined,
    hallType: undefined,
    length: null,
    width: null,
    area: null,
    location: undefined,
    detailLocation: ""
});

// 模拟数据
const seedRecords = [
    {
        id: "H-A1",
        hallCode: "A1",
        hallName: "一层A展厅",
        hallType: "基本陈列厅",
        location: "一层",
        monitorStatus: "正常",
        monitorCount: 20,
        alarmCount: 0,
        warnCount: 0,
        normalCount: 20,
        errorCount: 0,
        collections: [
            { cabinetCode: "A1-01", collectionName: "西湖春晓图", collectionCode: "CP-20260101" },
            { cabinetCode: "A1-02", collectionName: "江南写生册", collectionCode: "CP-20260102" }
        ]
    }
];

export default {
    name: "ExhibitionHallManagement",
    data() {
        return {
            hallTypes,
            monitorStatusList,
            managerList,
            locationList,
            filters: {
                hallType: undefined,
                monitorStatus: undefined
            },
            records: seedRecords,
            dialogVisible: false,
            editingId: "",
            form: createEmptyForm(),
            // 列表列
            columns: [
                { title: "编号", dataIndex: "hallCode", sorter: true, width: 100 },
                { title: "展厅名称", dataIndex: "hallName", sorter: true, width: 180 },
                { title: "展厅类型", dataIndex: "hallType", width: 140 },
                { title: "展厅所在位置", dataIndex: "location", width: 160 },
                { title: "监测状态", dataIndex: "monitorStatus", width: 120 },
                { title: "实时监测数据", dataIndex: "monitorData", width: 160 },
                { title: "操作", key: "action", width: 140, scopedSlots: { customRender: "actionCell" } }
            ],
            // 藏品列
            collectionColumns: [
                { title: "展柜编号", dataIndex: "cabinetCode", width: "25%" },
                { title: "藏品编号名称", dataIndex: "collectionName", width: "25%" },
                { title: "藏品编号", dataIndex: "collectionCode", width: "25%" },
                { title: "藏品名称", dataIndex: "collectionName", width: "25%" }
            ],
            pagination: {
                pageSize: 50,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total) => `共${total}条`,
                pageSizeOptions: ["10", "20", "50"],
                showLessItems: true
            }
        };
    },
    computed: {
        // 统计数据
        totalCount() {
            return this.records.reduce((sum, item) => sum + item.monitorCount, 0);
        },
        alarmCount() {
            return this.records.reduce((sum, item) => sum + item.alarmCount, 0);
        },
        warnCount() {
            return this.records.reduce((sum, item) => sum + item.warnCount, 0);
        },
        normalCount() {
            return this.records.reduce((sum, item) => sum + item.normalCount, 0);
        },
        errorCount() {
            return this.records.reduce((sum, item) => sum + item.errorCount, 0);
        },
        // 过滤后的数据
        filteredRecords() {
            return this.records.filter((item) => {
                return this.matchesValue(item.hallType, this.filters.hallType) &&
                    this.matchesValue(item.monitorStatus, this.filters.monitorStatus);
            });
        },
        // 当前展厅藏品
        currentHallCollections() {
            const current = this.records.find(item => item.id === this.editingId);
            return current ? current.collections : [];
        }
    },
    watch: {
        // 自动计算面积
        'form.length'(val) {
            this.calcArea();
        },
        'form.width'(val) {
            this.calcArea();
        }
    },
    methods: {
        // 计算面积
        calcArea() {
            const { length, width } = this.form;
            if (length && width) {
                this.form.area = (Number(length) * Number(width)).toFixed(2);
            } else {
                this.form.area = null;
            }
        },
        // 匹配值
        matchesValue(source, value) {
            return !value || source === value;
        },
        // 查询
        handleSearch() {
            this.$message.success("查询条件已应用。");
        },
        // 重置
        resetFilters() {
            this.filters = {
                hallType: undefined,
                monitorStatus: undefined
            };
        },
        // 打开弹框
        openDialog(record) {
            if (record) {
                this.editingId = record.id;
                this.form = {
                    hallCode: record.hallCode,
                    hallName: record.hallName,
                    manager: record.manager,
                    hallType: record.hallType,
                    length: record.length,
                    width: record.width,
                    area: record.area,
                    location: record.location,
                    detailLocation: record.detailLocation || ""
                };
            } else {
                this.editingId = "";
                this.form = createEmptyForm();
            }
            this.dialogVisible = true;
        },
        // 关闭弹框
        closeDialog() {
            this.dialogVisible = false;
            this.editingId = "";
            this.form = createEmptyForm();
        },
        // 表单校验
        validateForm() {
            if (!this.form.hallCode) {
                this.$message.warning("请填写展厅编号。");
                return false;
            }
            if (!this.form.hallName) {
                this.$message.warning("请填写展厅名称。");
                return false;
            }
            if (!this.form.hallType) {
                this.$message.warning("请选择展厅类型。");
                return false;
            }
            if (!this.form.length || !this.form.width) {
                this.$message.warning("请填写展厅长和宽。");
                return false;
            }
            return true;
        },
        // 保存
        saveRecord() {
            if (!this.validateForm()) return;

            const payload = {
                id: this.editingId || `H-${this.form.hallCode}`,
                hallCode: this.form.hallCode,
                hallName: this.form.hallName,
                manager: this.form.manager,
                hallType: this.form.hallType,
                length: this.form.length,
                width: this.form.width,
                area: this.form.area,
                location: this.form.location,
                detailLocation: this.form.detailLocation,
                monitorStatus: "正常",
                monitorCount: 0,
                alarmCount: 0,
                warnCount: 0,
                normalCount: 0,
                errorCount: 0,
                collections: []
            };

            if (this.editingId) {
                this.records = this.records.map((item) => (item.id === this.editingId ? payload : item));
                this.$message.success("展厅信息已更新。");
            } else {
                this.records = [payload, ...this.records];
                this.$message.success("展厅信息已新增。");
            }
            this.closeDialog();
        },
        // 删除
        removeRecord(id) {
            this.$confirm("确定要删除该展厅吗？", "提示", {
                type: "warning"
            }).then(() => {
                this.records = this.records.filter((item) => item.id !== id);
                this.$message.success("记录已删除。");
            }).catch(() => { });
        },
        // 下载藏品
        downloadCollections() {
            this.$message.success("已准备当前展厅藏品信息下载。");
        }
    }
};
</script>

<style scoped>
.exhibition-page {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 20px;
}

/* 统计行 */
.stat-row {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 8px;
}

.stat-row span {
    margin-right: 20px;
}

/* 筛选区 */
.exhibition-filter-shell {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
}

.exhibition-filter-fields {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px 16px;
    max-width: 600px;
}

.exhibition-filter-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    padding-bottom: 2px;
}

/* 表格样式 */
.exhibition-table-card :deep(.ant-table-thead > tr > th) {
    background: #fbf7f0;
    color: #5c4a32;
}

.action-link+.action-link {
    margin-left: 10px;
}

/* 表单样式 */
.exhibition-form {
    display: flex;
    flex-direction: column;
    max-height: 76vh;
}

.exhibition-form__body {
    flex: 1;
    overflow-y: auto;
    padding: 8px 8px 0;
}

.form-grid {
    display: grid;
    gap: 18px 28px;
    margin-bottom: 18px;
}

.form-grid--single {
    grid-template-columns: minmax(0, 1fr);
}

.form-grid--double {
    grid-template-columns: repeat(2, minmax(0, 1fr));
}

.form-item {
    display: grid;
    grid-template-columns: 140px minmax(0, 1fr);
    align-items: center;
    gap: 10px;
}

.form-item>label {
    margin: 0;
    color: #4d5d73;
    text-align: right;
    white-space: nowrap;
}

/* 带前缀的输入框 */
.input-with-prefix {
    display: flex;
    align-items: center;
}

.input-with-prefix .prefix {
    background: #f0f0f0;
    padding: 4px 12px;
    border: 1px solid #d9d9d9;
    border-right: none;
    border-radius: 4px 0 0 4px;
}

.input-with-prefix .ant-input {
    border-radius: 0 4px 4px 0;
}

/* 尺寸输入组 */
.size-input-group {
    display: flex;
    align-items: center;
    gap: 8px;
}

.size-input-group .unit {
    color: #666;
}

.size-input-group .divider {
    margin: 0 4px;
}

/* 上传组 */
.upload-group {
    display: flex;
    align-items: center;
    gap: 16px;
}

.upload-tip {
    color: #999;
    font-size: 13px;
}

/* 状态组 */
.status-group {
    display: flex;
    align-items: flex-start;
    gap: 16px;
}

.status-tip {
    line-height: 1.8;
}

.status-tip .link {
    color: #f0a84a;
    margin: 0 4px;
}

/* 详情块 */
.detail-block {
    margin-top: 10px;
    padding-top: 8px;
}

.detail-block+.detail-block {
    margin-top: 22px;
}

.detail-block__label {
    font-size: 15px;
    font-weight: 700;
    color: #31445e;
    margin-bottom: 10px;
}

.detail-block__header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 10px;
}

.download-link {
    color: #f0a84a;
}

.download-link:hover {
    color: #d98c20;
}

.exhibition-form :deep(.ant-table) {
    border: 1px solid #edf1f6;
    border-radius: 10px;
    overflow: hidden;
}

.exhibition-form :deep(.ant-table-thead > tr > th) {
    background: #fbf7f0;
    color: #5b4b39;
}

.exhibition-form__footer {
    display: flex;
    justify-content: center;
    gap: 14px;
    padding: 22px 0 8px;
    border-top: 1px solid #eef2f7;
    margin-top: 16px;
}

.required-star {
    color: #ff6b57;
}

/* 琥珀色按钮 */
.amber-action {
    background: #f0a84a;
    border-color: #f0a84a;
}

.amber-action:hover {
    background: #d98c20;
    border-color: #d98c20;
}

@media (max-width: 1440px) {
    .exhibition-filter-shell {
        flex-direction: column;
        align-items: stretch;
    }

    .exhibition-filter-actions {
        justify-content: flex-end;
    }

    .exhibition-filter-fields {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .form-grid--double {
        grid-template-columns: minmax(0, 1fr);
    }
}

@media (max-width: 960px) {
    .exhibition-filter-fields {
        grid-template-columns: minmax(0, 1fr);
    }

    .form-item {
        grid-template-columns: minmax(0, 1fr);
    }

    .form-item>label {
        text-align: left;
    }
}
</style>