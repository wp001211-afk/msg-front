<template>
    <div class="system-page storage-shelf-page compact-list-page">
        <a-card :bordered="false" class="system-filter-card storage-shelf-filter-card">
            <div class="storage-shelf-filter-shell">
                <a-button type="primary" class="amber-action" @click="openDialog()">新增</a-button>

                <div class="storage-shelf-filter-right">
                    <a-select v-model="filters.roomCode" allow-clear placeholder="所属库房" class="storage-filter-select">
                        <a-select-option v-for="room in roomOptions" :key="room.code" :value="room.code">{{ room.name }}</a-select-option>
                    </a-select>
                    <a-select v-model="filters.shelfType" allow-clear placeholder="货架类型" class="storage-filter-select">
                        <a-select-option v-for="item in shelfTypes" :key="item" :value="item">{{ item }}</a-select-option>
                    </a-select>
                    <a-select v-model="filters.functionType" allow-clear placeholder="功能类型" class="storage-filter-select">
                        <a-select-option v-for="item in functionTypes" :key="item" :value="item">{{ item }}</a-select-option>
                    </a-select>
                    <a-button @click="resetFilters">重置</a-button>
                    <a-button type="primary" class="amber-action" @click="handleSearch">查询</a-button>
                </div>
            </div>
        </a-card>

        <a-card :bordered="false" class="system-table-card storage-shelf-table-card">
            <a-table :data-source="filteredRecords" :columns="columns" :pagination="pagination" row-key="id"
                :locale="{ emptyText: '暂无相关货架信息' }">
                <template slot="actionCell" slot-scope="text, record">
                    <!-- <a class="action-link" @click="showDetail(record)">查看</a> -->
                    <a class="action-link" @click="openDialog(record)">查看</a>
                    <a class="action-link" @click="openDialog(record)">修改</a>
                    <a class="action-link action-link--danger" @click="removeRecord(record.id)">删除</a>
                </template>
            </a-table>
        </a-card>

        <el-dialog :visible="dialogVisible" :title="editingId ? '修改' : '新增'" width="1620px" :footer="null" centered
            class="storage-shelf-modal" @cancel="closeDialog" :showClose="false">
            <div class="storage-shelf-form">
                <div class="storage-shelf-form__header">
                    <div class="storage-shelf-form__title">货架信息</div>
                    <div class="storage-shelf-form__actions">
                        <a-button @click="closeDialog">取消</a-button>
                        <a-button type="primary" class="amber-action" @click="saveRecord">保存</a-button>
                    </div>
                </div>

                <div class="storage-shelf-form__body">
                    <div class="storage-shelf-grid storage-shelf-grid--double">
                        <div class="storage-shelf-item storage-shelf-item--code">
                            <label><span class="required-star">*</span> 货架编码</label>
                            <div class="storage-shelf-code-input">
                                <span class="storage-shelf-code-prefix">CCG</span>
                                <a-input v-model="form.codeSuffix" />
                            </div>
                        </div>
                        <div class="storage-shelf-item">
                            <label><span class="required-star">*</span> 货架名称</label>
                            <a-input v-model="form.name" />
                        </div>
                    </div>

                    <div class="storage-shelf-helper">仅支持数字、字母组合，不允许重复，示例：01</div>

                    <div class="storage-shelf-grid storage-shelf-grid--double">
                        <div class="storage-shelf-item">
                            <label><span class="required-star">*</span> 货架存放位置</label>
                            <a-select v-model="form.roomCode" allow-clear placeholder="所属库房" style="width: 100%">
                                <a-select-option v-for="room in roomOptions" :key="room.code" :value="room.code">{{ room.name }}</a-select-option>
                            </a-select>
                        </div>
                        <div class="storage-shelf-item">
                            <label></label>
                            <a-input v-model="form.locationDetail" placeholder="详细位置描述" />
                        </div>
                    </div>

                    <div class="storage-shelf-grid storage-shelf-grid--double">
                        <div class="storage-shelf-item">
                            <label><span class="required-star">*</span> 货架类型</label>
                            <a-select v-model="form.shelfType" allow-clear placeholder="请选择货架类型" style="width: 100%">
                                <a-select-option v-for="item in shelfTypes" :key="item" :value="item">{{ item }}</a-select-option>
                            </a-select>
                        </div>
                        <div class="storage-shelf-item storage-shelf-item--volume">
                            <label>货架尺寸(m)</label>
                            <div class="volume-inputs">
                                <a-input-number v-model="form.length" :min="0" :precision="2" placeholder="长" style="width: 100%" />
                                <span class="measure-suffix">m</span>
                                <span class="volume-operator">x</span>
                                <a-input-number v-model="form.width" :min="0" :precision="2" placeholder="宽" style="width: 100%" />
                                <span class="measure-suffix">m</span>
                                <span class="volume-operator">x</span>
                                <a-input-number v-model="form.height" :min="0" :precision="2" placeholder="高" style="width: 100%" />
                                <span class="measure-suffix">m</span>
                                <a-input :value="volumeText" placeholder="体积" disabled />
                                <span class="volume-unit">m³(自动计算)</span>
                            </div>
                        </div>
                    </div>

                    <div class="storage-shelf-grid storage-shelf-grid--double">
                        <div class="storage-shelf-item">
                            <label>货架功能</label>
                            <a-select v-model="form.functionType" allow-clear placeholder="请选择货架功能" style="width: 100%">
                                <a-select-option v-for="item in functionTypes" :key="item" :value="item">{{ item }}</a-select-option>
                            </a-select>
                        </div>
                        <div class="storage-shelf-item">
                            <label></label>
                            <a-input v-model="form.controlContent" placeholder="控制设备/环境要求，例如：恒温恒湿" />
                        </div>
                    </div>

                    <div class="storage-shelf-grid storage-shelf-grid--double">
                        <div class="storage-shelf-item">
                            <label>层/格/列数</label>
                            <a-input v-model="form.layers" />
                        </div>
                        <div class="storage-shelf-item">
                            <label>藏品容量预估</label>
                            <a-input-number v-model="form.capacity" :min="0" :precision="0" style="width: 100%" />
                        </div>
                    </div>

                    <div class="storage-shelf-grid storage-shelf-grid--double">
                        <div class="storage-shelf-item">
                            <label>货架厂家</label>
                            <a-input v-model="form.vendor" />
                        </div>
                        <div class="storage-shelf-item">
                            <label>货架型号</label>
                            <a-input v-model="form.model" />
                        </div>
                    </div>

                    <div class="storage-shelf-grid storage-shelf-grid--triple">
                        <div class="storage-shelf-item">
                            <label>厂家电话</label>
                            <a-input v-model="form.vendorPhone" />
                        </div>
                        <div class="storage-shelf-item">
                            <label>现场联系人</label>
                            <a-input v-model="form.contactPerson" />
                        </div>
                        <div class="storage-shelf-item">
                            <label>联系人电话</label>
                            <a-input v-model="form.contactPhone" />
                        </div>
                    </div>
                </div>
            </div>
        </el-dialog>
    </div>
</template>
<script>
import {
    storageCabinetList,
    storageCabinetDetail,
    storageCabinetSave,
    storageCabinetUpdate,
    storageCabinetDelete
} from "@/api/yewu/sumapi";

const roomOptions = [
    { code: "KF001", name: "A库房 恒温库" },
    { code: "KF002", name: "B库房 电子库(全自动密集架)" },
    { code: "KF003", name: "C库房 普通库" }
];

const shelfTypes = [
    "固定层板文物货架",
    "抽屉式文物储藏货架",
    "密集架移动货架",
    "悬挂式移动货架"
];
const functionTypes = ["普通(无控制设备)", "恒温恒湿", "通风防潮", "防尘密封"];

const createEmptyForm = () => ({
    codeSuffix: "",
    name: "",
    roomCode: undefined,
    locationDetail: "",
    shelfType: undefined,
    length: null,
    width: null,
    height: null,
    functionType: undefined,
    controlContent: "",
    layers: "",
    capacity: null,
    vendor: "",
    model: "",
    vendorPhone: "",
    contactPerson: "",
    contactPhone: ""
});

export default {
    name: "StorageShelfManagement",
    data() {
        return {
            roomOptions,
            shelfTypes,
            functionTypes,
            filters: {
                roomCode: undefined,
                shelfType: undefined,
                functionType: undefined
            },
            records: [],
            dialogVisible: false,
            editingId: "",
            form: createEmptyForm(),
            columns: [
                { title: "编码", dataIndex: "code", width: 110 },
                { title: "货架名称", dataIndex: "name", width: 180 },
                { title: "货架类型", dataIndex: "shelfType", width: 180 },
                { title: "货架尺寸(m³)", dataIndex: "volume", width: 170 },
                { title: "货架功能", dataIndex: "functionType", width: 180 },
                { title: "所属库房", dataIndex: "roomName", width: 190 },
                { title: "藏品存放统计", dataIndex: "collectionStats", width: 220 },
                { title: "货架使用率", dataIndex: "utilization", width: 160 },
                { title: "操作", key: "action", width: 160, scopedSlots: { customRender: "actionCell" } }
            ],
            pageSize: 10,
            pageSizes: [10, 20, 50],
            currentPage: 1,
            pageCount: 0
        };
    },
    computed: {
        filteredRecords() {
            return this.records
                .map((item) => ({
                    ...item,
                    roomName: item.roomName || this.roomName(item.roomCode)
                }))
                .filter((item) => {
                    return this.matches(item.roomCode, this.filters.roomCode) &&
                        this.matches(item.shelfType, this.filters.shelfType) &&
                        this.matches(item.functionType, this.filters.functionType);
                });
        },
        volumeText() {
            const { length, width, height } = this.form;
            if (!length || !width || !height) return "";
            return (Number(length) * Number(width) * Number(height)).toFixed(2);
        },
        pagination() {
            return {
                current: this.currentPage,
                pageSize: this.pageSize,
                total: this.pageCount,
                showSizeChanger: true,
                showQuickJumper: true,
                pageSizeOptions: this.pageSizes.map(String),
                showTotal: (total) => `共 ${total} 条`,
                onChange: (page, pageSize) => {
                    this.currentPage = page;
                    this.pageSize = pageSize;
                    this.listQuery();
                },
                onShowSizeChange: (page, pageSize) => {
                    this.currentPage = 1;
                    this.pageSize = pageSize;
                    this.listQuery();
                }
            };
        }
    },
    mounted() {
        this.listQuery();
    },
    methods: {
        matches(source, target) {
            return !target || source === target;
        },
        roomName(code) {
            const room = this.roomOptions.find((item) => item.code === code);
            return room ? room.name : "";
        },
        fullCode(suffix) {
            return suffix ? `CCG${String(suffix).trim()}` : "";
        },
        listQuery() {
            const data = {
                pageNum: this.currentPage,
                pageSize: this.pageSize,
                ...this.filters
            };
            storageCabinetList(data).then((res) => {
                this.records = res.rows || [];
                this.pageCount = res.total || 0;
            });
        },
        handleSearch() {
            this.currentPage = 1;
            this.listQuery();
        },
        resetFilters() {
            this.filters = {
                roomCode: undefined,
                shelfType: undefined,
                functionType: undefined
            };
            this.currentPage = 1;
            this.listQuery();
        },
        fetchDetail(id) {
            return storageCabinetDetail({ id }).then((res) => {
                const detail = res.data || {};
                const code = String(detail.code || "");
                this.editingId = detail.id || id;
                this.form = {
                    codeSuffix: code.replace(/^CCG/i, ""),
                    name: detail.name || "",
                    roomCode: detail.roomCode || undefined,
                    locationDetail: detail.locationDetail || "",
                    shelfType: detail.shelfType || undefined,
                    length: detail.length ?? null,
                    width: detail.width ?? null,
                    height: detail.height ?? null,
                    functionType: detail.functionType || undefined,
                    controlContent: detail.controlContent || "",
                    layers: detail.layers || "",
                    capacity: detail.capacity ?? null,
                    vendor: detail.vendor || "",
                    model: detail.model || "",
                    vendorPhone: detail.vendorPhone || "",
                    contactPerson: detail.contactPerson || "",
                    contactPhone: detail.contactPhone || ""
                };
                this.dialogVisible = true;
            });
        },
        showDetail(record) {
            if (!record || !record.id) return;
            this.fetchDetail(record.id).catch(() => {
                this.$message.error("获取详情失败");
            });
        },
        openDialog(record) {
            if (record && record.id) {
                this.fetchDetail(record.id).catch(() => {
                    this.$message.error("获取详情失败");
                });
                return;
            }
            this.editingId = "";
            this.form = createEmptyForm();
            this.dialogVisible = true;
        },
        closeDialog() {
            this.dialogVisible = false;
            this.editingId = "";
            this.form = createEmptyForm();
        },
        validateForm() {
            const code = this.fullCode(this.form.codeSuffix);
            if (!this.form.codeSuffix) {
                this.$message.warning("请填写货架编码");
                return false;
            }
            if (!this.form.name) {
                this.$message.warning("请填写货架名称");
                return false;
            }
            if (!this.form.roomCode) {
                this.$message.warning("请选择所属库房");
                return false;
            }
            if (!this.form.shelfType) {
                this.$message.warning("请选择货架类型");
                return false;
            }
            if (this.records.some((item) => item.id !== this.editingId && item.code === code)) {
                this.$message.error("货架编码不允许重复");
                return false;
            }
            return true;
        },
        saveRecord() {
            if (!this.validateForm()) return;

            const payload = {
                code: this.fullCode(this.form.codeSuffix),
                name: this.form.name,
                roomCode: this.form.roomCode,
                locationDetail: this.form.locationDetail || "",
                shelfType: this.form.shelfType,
                volume: this.volumeText || "0",
                functionType: this.form.functionType || "普通(无控制设备)",
                length: Number(this.form.length || 0),
                width: Number(this.form.width || 0),
                height: Number(this.form.height || 0),
                controlContent: this.form.controlContent || "",
                layers: this.form.layers || "",
                capacity: Number(this.form.capacity || 0),
                vendor: this.form.vendor || "",
                model: this.form.model || "",
                vendorPhone: this.form.vendorPhone || "",
                contactPerson: this.form.contactPerson || "",
                contactPhone: this.form.contactPhone || ""
            };

            const request = this.editingId
                ? storageCabinetUpdate({ ...payload, id: this.editingId })
                : storageCabinetSave(payload);

            request.then(() => {
                this.$message.success(this.editingId ? "货架信息已修改" : "货架信息已添加");
                this.closeDialog();
                this.listQuery();
            });
        },
        removeRecord(id) {
            this.$confirm("是否确认删除当前货架?", "提示", {
                confirmButtonText: "确认",
                cancelButtonText: "取消",
                type: "warning"
            })
                .then(() => storageCabinetDelete({ ids: [id] }))
                .then(() => {
                    this.$message.success("删除成功");
                    this.listQuery();
                })
                .catch(() => { });
        }
    }
};
</script>
<style scoped>
.storage-shelf-page {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 20px;
}

.storage-shelf-filter-shell {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
}

.storage-shelf-filter-right {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
}

.storage-filter-select {
    width: 290px;
}

.storage-shelf-table-card :deep(.ant-table-thead > tr > th) {
    background: #fbf7f0;
    color: #5c4a32;
}

.storage-shelf-form {
    display: flex;
    flex-direction: column;
    max-height: 78vh;
}

.storage-shelf-form__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 4px 14px;
    border-bottom: 1px solid #eef2f7;
}

.storage-shelf-form__title {
    font-size: 18px;
    font-weight: 700;
    color: #21354f;
}

.storage-shelf-form__actions {
    display: flex;
    gap: 10px;
}

.storage-shelf-form__body {
    flex: 1;
    overflow-y: auto;
    padding: 18px 6px 0;
}

.storage-shelf-grid {
    display: grid;
    gap: 18px 26px;
    margin-bottom: 18px;
}

.storage-shelf-grid--double {
    grid-template-columns: repeat(2, minmax(0, 1fr));
}

.storage-shelf-grid--triple {
    grid-template-columns: repeat(3, minmax(0, 1fr));
}

.storage-shelf-item {
    display: grid;
    grid-template-columns: 130px minmax(0, 1fr);
    align-items: center;
    gap: 10px;
}

.storage-shelf-item>label {
    margin: 0;
    text-align: right;
    color: #4d5d73;
    white-space: nowrap;
}

.storage-shelf-item--code {
    grid-template-columns: 130px minmax(0, 1fr);
}

.storage-shelf-code-input {
    display: grid;
    grid-template-columns: 68px minmax(0, 1fr);
}

.storage-shelf-code-prefix {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 32px;
    border: 1px solid #d9dee8;
    border-right: 0;
    border-radius: 6px 0 0 6px;
    background: #f7f9fc;
    color: #748399;
    font-weight: 700;
}

.storage-shelf-code-input :deep(.ant-input) {
    border-radius: 0 6px 6px 0;
}

.storage-shelf-helper {
    margin: -6px 0 18px 142px;
    color: #97a1b1;
    font-size: 13px;
}

.storage-shelf-item--volume {
    grid-template-columns: 130px minmax(0, 1fr);
}

.volume-inputs {
    display: grid;
    grid-template-columns: 100px 18px 16px 100px 18px 16px 100px 18px 100px auto;
    align-items: center;
    gap: 8px;
}

.measure-suffix,
.volume-operator,
.volume-unit {
    color: #7d8a9f;
    font-size: 13px;
}

.required-star {
    color: #ff6b57;
}

.action-link+.action-link {
    margin-left: 10px;
}

@media (max-width: 1540px) {
    .storage-shelf-filter-shell {
        flex-direction: column;
        align-items: stretch;
    }

    .storage-shelf-filter-right {
        justify-content: flex-end;
    }

    .storage-shelf-grid--double,
    .storage-shelf-grid--triple {
        grid-template-columns: minmax(0, 1fr);
    }

    .storage-shelf-helper {
        margin-left: 0;
    }

    .volume-inputs {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 960px) {

    .storage-shelf-item,
    .storage-shelf-item--code,
    .storage-shelf-item--volume {
        grid-template-columns: minmax(0, 1fr);
    }

    .storage-shelf-item>label {
        text-align: left;
    }

    .storage-filter-select {
        width: 100%;
    }

    .volume-inputs {
        grid-template-columns: minmax(0, 1fr);
    }
}
</style>