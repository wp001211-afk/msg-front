<template>
    <div class="compact-list-page person-access-page" style="padding: 20px;">
        <a-card class="page-card table-fill-card" :bordered="false">
            <div class="person-access-toolbar">
                <div class="person-access-toolbar__actions">
                    <!-- <a-button class="ocean-action" @click="goCreate">新增</a-button>
                    <a-button class="soft-action" @click="goNext">下一步</a-button> -->
                    <a-button class="soft-action" @click="removeSelected">删除</a-button>
                </div>

                <div class="person-access-toolbar__filters">
                    <div class="person-access-filter">
                        <span class="person-access-filter__label">单号</span>
                        <a-input v-model="filters.recordNo" placeholder="请输入关键字" />
                    </div>
                    <div class="person-access-filter">
                        <span class="person-access-filter__label">审批状态</span>
                        <a-select v-model="filters.status" allow-clear placeholder="请选择" style="width: 100%">
                            <a-select-option v-for="item in statusOptions" :key="item" :value="item">{{ item
                                }}</a-select-option>
                        </a-select>
                    </div>
                    <div class="person-access-filter">
                        <span class="person-access-filter__label">事由</span>
                        <a-input v-model="filters.reason" placeholder="请输入关键字" />
                    </div>
                    <a-button type="primary" class="ocean-action" icon="search" @click="handleSearch">查询</a-button>
                </div>
            </div>

            <a-table :columns="columns" :data-source="filteredRows" :row-selection="rowSelection"
                :pagination="paginationConfig" :row-key="recordKey">
                <template slot="indexCell" slot-scope="text, record, index">
                    {{ index + 1 + (currentPage - 1) * pageSize }}
                </template>
            </a-table>
        </a-card>
    </div>
</template>

<script>
import { deletePersonAccessApplications, getPersonAccessApplications, personAccessStatusOptions } from "@/mock/personnelAccessData";

export default {
    name: "PersonAccessApplyList",
    data() {
        return {
            filters: {
                recordNo: "",
                status: undefined,
                reason: ""
            },
            rows: [],
            statusOptions: personAccessStatusOptions,
            selectedRowKeys: [],
            currentPage: 1,
            pageSize: 20,
            columns: [
                { title: "序", key: "index", width: 70, scopedSlots: { customRender: "indexCell" } },
                { title: "调用单号", dataIndex: "recordNo", width: 220 },
                { title: "入库人员", dataIndex: "personName", width: 180 },
                { title: "事由", dataIndex: "reason" },
                { title: "进库时间", dataIndex: "entryTime", width: 140 },
                { title: "离库时间", dataIndex: "leaveTime", width: 140 },
                { title: "状态", dataIndex: "status", width: 110 }
            ]
        };
    },
    computed: {
        filteredRows() {
            return this.rows.filter((item) => {
                return (
                    this.includes(item.recordNo, this.filters.recordNo) &&
                    this.includes(item.reason, this.filters.reason) &&
                    this.equals(item.status, this.filters.status)
                );
            });
        },
        rowSelection() {
            return {
                selectedRowKeys: this.selectedRowKeys,
                onChange: (keys) => {
                    this.selectedRowKeys = keys;
                }
            };
        },
        paginationConfig() {
            return {
                current: this.currentPage,
                pageSize: this.pageSize,
                total: this.filteredRows.length,
                showSizeChanger: true,
                showQuickJumper: true,
                pageSizeOptions: ["20", "50", "100"],
                showTotal: (total) => `共${total}条`,
                onChange: (page, pageSize) => {
                    this.currentPage = page;
                    this.pageSize = pageSize;
                },
                onShowSizeChange: (page, pageSize) => {
                    this.currentPage = 1;
                    this.pageSize = pageSize;
                }
            };
        }
    },
    created() {
        this.loadRows();
    },
    methods: {
        loadRows() {
            this.rows = getPersonAccessApplications();
        },
        recordKey(record) {
            return record.recordNo;
        },
        includes(source, keyword) {
            return !keyword || String(source || "").toLowerCase().includes(String(keyword).toLowerCase());
        },
        equals(source, target) {
            return !target || source === target;
        },
        handleSearch() {
            this.currentPage = 1;
            this.$message.success("已按当前条件筛选人员进出库申请");
        },
        goCreate() {
            this.$router.push("/personnel/apply/create");
        },
        goNext() {
            if (this.selectedRowKeys.length !== 1) {
                this.$message.warning("请选择一条申请数据继续办理");
                return;
            }
            this.$router.push({ path: "/personnel/apply/create", query: { recordNo: this.selectedRowKeys[0] } });
        },
        removeSelected() {
            if (!this.selectedRowKeys.length) {
                this.$message.warning("请先勾选需要删除的申请");
                return;
            }
            deletePersonAccessApplications(this.selectedRowKeys);
            this.selectedRowKeys = [];
            this.loadRows();
            this.$message.success("人员进出库申请已删除");
        }
    }
};
</script>

<style scoped>
.person-access-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 12px;
}

.person-access-toolbar__actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
}

.person-access-toolbar__filters {
    display: grid;
    grid-template-columns: 260px 220px 260px auto;
    gap: 10px;
    align-items: center;
    flex: 1;
    justify-content: end;
}

.person-access-filter {
    display: grid;
    grid-template-columns: 60px minmax(0, 1fr);
    align-items: center;
    gap: 8px;
}

.person-access-filter__label {
    color: #17365d;
    font-weight: 700;
    text-align: right;
}

@media (max-width: 1500px) {
    .person-access-toolbar {
        flex-direction: column;
        align-items: stretch;
    }

    .person-access-toolbar__filters {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 768px) {

    .person-access-toolbar__filters,
    .person-access-filter {
        grid-template-columns: minmax(0, 1fr);
    }

    .person-access-filter__label {
        text-align: left;
    }
}
</style>