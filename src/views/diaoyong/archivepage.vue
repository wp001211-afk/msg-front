<template>
  <div class="collection-call-archive-page">
    

    <el-card class="archive-filter-card" shadow="never">
      <el-form :inline="true" :model="filters" class="archive-filter-form" @submit.native.prevent>
        <el-form-item label="单号">
          <el-input v-model.trim="filters.recordNo" clearable placeholder="单号 / 关键字"
            @keyup.enter.native="handleSearch" />
        </el-form-item>

        <el-form-item label="单位/个人">
          <el-select v-model="filters.unitType" clearable placeholder="单位/个人">
            <el-option label="单位" value="unit" />
            <el-option label="个人" value="person" />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="filters.approvalStatus" clearable placeholder="状态">
            <el-option label="草稿" value="draft" />
            <el-option label="待审核" value="pending" />
            <el-option label="审核中" value="reviewing" />
            <el-option label="已通过" value="approved" />
            <el-option label="已归档" value="archived" />
          </el-select>
        </el-form-item>

        <el-form-item label="调用单位">
          <el-input v-model.trim="filters.callingUnit" clearable placeholder="调用单位" @keyup.enter.native="handleSearch" />
        </el-form-item>

        <el-form-item class="archive-filter-form__submit">
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="archive-table-card" shadow="never">
      <div class="archive-table-card__toolbar">
        当前命中 {{ total }} 条记录，可直接跳转查看调用详情。
      </div>

      <div class="archive-table-wrap">
        <el-table v-loading="loading" :data="rows" style="height: calc(100vh - 342px)" empty-text="暂无调用记录">
          <el-table-column label="序号" width="72" align="center" fixed="left">
            <template slot-scope="scope">
              {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
            </template>
          </el-table-column>

          <el-table-column prop="recordNo" label="单号" min-width="190" show-overflow-tooltip />

          <el-table-column label="单位/个人" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="scope.row.unitType === 'unit' ? 'primary' : 'info'" effect="plain">
                {{ unitTypeLabel(scope.row.unitType) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="callingUnit" label="调用单位" min-width="200" show-overflow-tooltip />
          <el-table-column prop="caller" label="调用人" width="120" show-overflow-tooltip />
          <el-table-column prop="handler" label="经办人" width="120" show-overflow-tooltip />
          <el-table-column prop="reason" label="调用原因" min-width="280" show-overflow-tooltip />
          <el-table-column prop="callTime" label="调用时间" width="170" align="center" />
          <el-table-column prop="expectedInTime" label="预计入库" width="170" align="center" />
          <el-table-column prop="selectedInventoryName" label="来源清单" min-width="180" show-overflow-tooltip />
          <el-table-column prop="collectionCount" label="藏品数" width="90" align="center" />

          <el-table-column label="状态" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="statusTagType(scope.row.approvalStatus)" effect="plain">
                {{ approvalLabel(scope.row.approvalStatus) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="updateTime" label="最近更新" width="170" align="center" />

          <el-table-column label="操作" align="center" fixed="right">
            <template slot-scope="scope">
              <div class="archive-table-actions">
                <el-button size="mini" type="primary" @click="goView(scope.row)">查看</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="archive-table-card__pagination">
        <el-pagination :current-page="currentPage" :page-size="pageSize" :page-sizes="pageSizes"
          :total="total" background layout="total, sizes, prev, pager, next, jumper"
          @current-change="handleCurrentChange" @size-change="handleSizeChange" />
      </div>
    </el-card>
  </div>
</template>

<script>
import { collectionCallList } from "@/api/yewu/sumapi";

const CALL_APPLY_ROUTE = "/diaoyong/callpage";

export default {
  name: "CollectionCallArchive",
  data() {
    return {
      filters: {
        recordNo: "",
        unitType: "",
        approvalStatus: "",
        callingUnit: ""
      },
      loading: false,
      rows: [],
      total: 0,
      currentPage: 1,
      pageSize: 8,
      pageSizes: [8, 16, 24]
    };
  },
  created() {
    this.fetchList();
  },
  methods: {
    unitTypeLabel(type) {
      return {
        unit: "单位",
        person: "个人"
      }[type] || "--";
    },
    approvalLabel(status) {
      return {
        draft: "草稿",
        pending: "待审核",
        reviewing: "审核中",
        approved: "已通过",
        archived: "已归档"
      }[status] || status;
    },
    statusTagType(status) {
      return {
        draft: "info",
        pending: "warning",
        reviewing: "info",
        approved: "success",
        archived: "success"
      }[status] || "info";
    },
    async fetchList() {
      this.loading = true;
      try {
        const res = await collectionCallList({
          pageNum: this.currentPage,
          pageSize: this.pageSize,
          ...this.filters
        });
        this.rows = (res && res.rows) || [];
        this.total = res && res.total !== undefined ? res.total : this.rows.length;
      } catch (error) {
        this.rows = [];
        this.total = 0;
      }
      this.loading = false;
    },
    handleSearch() {
      this.currentPage = 1;
      this.fetchList();
    },
    handleCurrentChange(page) {
      this.currentPage = page;
      this.fetchList();
    },
    handleSizeChange(size) {
      this.pageSize = size;
      this.currentPage = 1;
      this.fetchList();
    },
    goView(record) {
      this.$router.push({
        path: CALL_APPLY_ROUTE,
        query: { mode: "view", id: record.id, record: record.recordNo, from: "archive" }
      });
    }
  }
};
</script>

<style scoped>
.collection-call-archive-page {
  padding: 15px;
  /* background:
    radial-gradient(circle at top left, rgba(255, 196, 133, 0.22), transparent 28%),
    linear-gradient(180deg, #fdf8f3 0%, #f4f7fb 42%, #eef3f9 100%); */
  box-sizing: border-box;
}

.archive-header-card,
.archive-filter-card,
.archive-table-card,
.archive-summary-card {
  border: 1px solid #d9e1ec;
  border-radius: 10px;
  background: #ffffff;
}

.archive-header-card,
.archive-filter-card,
.archive-table-card {
  margin-bottom: 16px;
}

.archive-header-card /deep/ .el-card__body,
.archive-filter-card /deep/ .el-card__body,
.archive-table-card /deep/ .el-card__body {
  padding: 18px 20px;
}

.archive-summary-card /deep/ .el-card__body {
  height: 100%;
  padding: 18px;
}

.archive-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.archive-header__main {
  min-width: 0;
}

.archive-header__title {
  color: #17365d;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.2;
}

.archive-header__desc {
  margin-top: 10px;
  max-width: 760px;
  color: #667085;
  line-height: 1.7;
}

.archive-header__actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.archive-summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.archive-summary-card {
  overflow: hidden;
  background:
    radial-gradient(circle at top right, rgba(255, 149, 92, 0.18), transparent 30%),
    linear-gradient(145deg, #ffffff 0%, #fff8f3 100%);
}

.archive-summary-card__label {
  color: #7e6a63;
  font-size: 13px;
}

.archive-summary-card__value {
  margin-top: 14px;
  color: #76452e;
  font-size: 30px;
  font-weight: 700;
}

.archive-summary-card__meta {
  margin-top: 10px;
  color: #8d7a73;
  line-height: 1.6;
}

.archive-filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 0;
}

.archive-filter-form /deep/ .el-form-item {
  margin-bottom: 0;
  margin-right: 14px;
}

.archive-filter-form /deep/ .el-form-item__label {
  padding-right: 10px;
  color: #17365d;
  font-weight: 600;
}

.archive-filter-form /deep/ .el-input,
.archive-filter-form /deep/ .el-select {
  width: 210px;
}

.archive-filter-form__submit {
  margin-right: 0;
}

.archive-table-card__toolbar {
  margin-bottom: 12px;
  color: #667085;
  line-height: 1.6;
}

.archive-table-wrap {
  overflow-x: auto;
}

.archive-table {
  min-width: 1680px;
}

.archive-table /deep/ th {
  background: #f7faff;
  color: #17365d;
}

.archive-table /deep/ td,
.archive-table /deep/ th {
  padding: 10px 0;
}

.archive-table-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
}

.archive-table-card__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.archive-table-card__pagination /deep/ .el-pagination {
  padding: 0;
}

@media (max-width: 1400px) {
  .archive-summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 1200px) {
  .archive-header {
    flex-direction: column;
  }

  .archive-header__actions {
    justify-content: flex-start;
  }
}

@media (max-width: 768px) {
  .collection-call-archive-page {
    padding: 12px;
  }

  .archive-header-card /deep/ .el-card__body,
  .archive-filter-card /deep/ .el-card__body,
  .archive-table-card /deep/ .el-card__body {
    padding: 14px;
  }

  .archive-summary-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .archive-header__actions {
    width: 100%;
  }

  .archive-header__actions .el-button {
    flex: 1;
  }

  .archive-filter-form {
    display: block;
  }

  .archive-filter-form /deep/ .el-form-item {
    display: block;
    width: 100%;
    margin: 0 0 12px;
  }

  .archive-filter-form /deep/ .el-form-item__content,
  .archive-filter-form /deep/ .el-input,
  .archive-filter-form /deep/ .el-select {
    width: 100%;
  }

  .archive-table-actions {
    flex-direction: column;
  }
}
</style>
