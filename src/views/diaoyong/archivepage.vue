<template>
  <div class="collection-call-archive-page">
    

    <el-card class="archive-filter-card" shadow="never">
      <el-form :inline="true" :model="filters" class="archive-filter-form" @submit.native.prevent>
        <el-form-item label="单号">
          <el-input v-model.trim="filters.recordNo" clearable placeholder="单号 / 关键字"
            @keyup.enter.native="handleSearch" />
        </el-form-item>

        <el-form-item label="调用类型">
          <el-select v-model="filters.loanType" clearable placeholder="调用类型">
            <el-option label="馆内" value="internal" />
            <el-option label="馆外" value="external" />
          </el-select>
        </el-form-item>

        <el-form-item label="归档状态">
          <el-select v-model="filters.archiveStatus" clearable placeholder="归档状态">
            <el-option label="待归档" value="pending" />
            <el-option label="流转中" value="transferring" />
            <el-option label="已归档" value="archived" />
          </el-select>
        </el-form-item>

        <el-form-item label="调用单位">
          <el-input v-model.trim="filters.unitName" clearable placeholder="调用单位" @keyup.enter.native="handleSearch" />
        </el-form-item>

        <el-form-item class="archive-filter-form__submit">
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="archive-table-card" shadow="never">
      <div class="archive-table-card__toolbar">
        当前命中 {{ filteredRecords.length }} 条档案记录，可直接跳转查看调用详情。
      </div>

      <div class="archive-table-wrap">
        <el-table :data="pagedRecords" style="height: calc(100vh - 342px)" empty-text="暂无档案记录">
          <el-table-column label="序号" width="72" align="center" fixed="left">
            <template slot-scope="scope">
              {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
            </template>
          </el-table-column>

          <el-table-column prop="recordNo" label="单号" min-width="190" show-overflow-tooltip />

          <el-table-column label="类型" width="96" align="center">
            <template slot-scope="scope">
              <el-tag :type="scope.row.loanType === 'internal' ? 'success' : 'info'" effect="plain">
                {{ loanTypeLabel(scope.row.loanType) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="unitName" label="调用单位" min-width="190" show-overflow-tooltip />
          <el-table-column prop="department" label="调用部门" min-width="170" show-overflow-tooltip />
          <el-table-column prop="applicant" label="调用人" width="120" show-overflow-tooltip />
          <el-table-column prop="internalContact" label="馆内对接人" width="130" show-overflow-tooltip />
          <el-table-column prop="reason" label="调用原因" min-width="280" show-overflow-tooltip />
          <el-table-column prop="loanDate" label="调用时间" width="120" align="center" />
          <el-table-column prop="expectedReturnDate" label="预计归还" width="130" align="center" />
          <el-table-column prop="storeKeeper" label="库房管理员" width="120" show-overflow-tooltip />
          <el-table-column prop="plannedOutDate" label="拟定出库" width="130" align="center" />

          <el-table-column label="审核状态" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="approvalTagType(scope.row.approvalStatus)" effect="plain">
                {{ approvalLabel(scope.row.approvalStatus) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="归档状态" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="archiveTagType(scope.row.archiveStatus)" effect="plain">
                {{ archiveLabel(scope.row.archiveStatus) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="操作" align="center" fixed="right">
            <template slot-scope="scope">
              <div class="archive-table-actions">
                <el-button size="mini" type="primary" @click="goView(scope.row)">查看</el-button>
                <!-- <el-button size="mini" type="success" plain @click="openTrace(scope.row)">轨迹</el-button>
                <el-button size="mini" type="warning" plain @click="exportSingle(scope.row)">导出</el-button> -->
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="archive-table-card__pagination">
        <el-pagination :current-page="currentPage" :page-size="pageSize" :page-sizes="pageSizes"
          :total="filteredRecords.length" background layout="total, sizes, prev, pager, next, jumper"
          @current-change="handleCurrentChange" @size-change="handleSizeChange" />
      </div>
    </el-card>
  </div>
</template>

<script>
import { collectionCallRecords } from "@/mock/collectionCallRecords";

export default {
  name: "CollectionCallArchive",
  data() {
    return {
      filters: {
        recordNo: "",
        loanType: "",
        archiveStatus: "",
        unitName: ""
      },
      sourceData: collectionCallRecords,
      currentPage: 1,
      pageSize: 8,
      pageSizes: [8, 16, 24]
    };
  },
  computed: {
    filteredRecords() {
      return this.sourceData.filter((item) => {
        return (
          this.includes(item.recordNo, this.filters.recordNo) &&
          this.includes(item.unitName, this.filters.unitName) &&
          this.equals(item.loanType, this.filters.loanType) &&
          this.equals(item.archiveStatus, this.filters.archiveStatus)
        );
      });
    },
    pagedRecords() {
      const start = (this.currentPage - 1) * this.pageSize;
      return this.filteredRecords.slice(start, start + this.pageSize);
    },
    summaryCards() {
      return [
        {
          label: "已归档",
          value: this.sourceData.filter((item) => item.archiveStatus === "archived").length,
          meta: "已完成装箱、归还和归档的历史记录。"
        },
        {
          label: "待归档",
          value: this.sourceData.filter((item) => item.archiveStatus === "pending").length,
          meta: "已审批通过但仍待档案室接收归档。"
        },
        {
          label: "流转中",
          value: this.sourceData.filter((item) => item.archiveStatus === "transferring").length,
          meta: "仍在归还或交接流程中的调用单。"
        },
        {
          label: "本月导出",
          value: 12,
          meta: "含档案包、调用清单和典藏登记报表。"
        }
      ];
    }
  },
  methods: {
    includes(source, keyword) {
      return !keyword || String(source || "").toLowerCase().includes(String(keyword).toLowerCase());
    },
    equals(source, target) {
      return !target || source === target;
    },
    loanTypeLabel(type) {
      return type === "internal" ? "馆内" : "馆外";
    },
    approvalLabel(status) {
      return {
        pending: "待审核",
        reviewing: "审核中",
        approved: "已通过",
        archived: "已归档"
      }[status] || status;
    },
    archiveLabel(status) {
      return {
        pending: "待归档",
        transferring: "流转中",
        archived: "已归档"
      }[status] || status;
    },
    approvalTagType(status) {
      return {
        pending: "warning",
        reviewing: "info",
        approved: "success",
        archived: "success"
      }[status] || "info";
    },
    archiveTagType(status) {
      return {
        pending: "warning",
        transferring: "info",
        archived: "success"
      }[status] || "info";
    },
    syncCurrentPage() {
      const total = this.filteredRecords.length;
      const maxPage = Math.max(1, Math.ceil(total / this.pageSize));
      if (this.currentPage > maxPage) {
        this.currentPage = maxPage;
      }
    },
    resetFilters() {
      this.filters = {
        recordNo: "",
        loanType: "",
        archiveStatus: "",
        unitName: ""
      };
      this.currentPage = 1;
      this.$message.success("筛选条件已重置");
    },
    handleSearch() {
      this.currentPage = 1;
      this.$message.success("已按当前条件筛选调用档案");
    },
    handleCurrentChange(page) {
      this.currentPage = page;
    },
    handleSizeChange(size) {
      this.pageSize = size;
      this.currentPage = 1;
      this.syncCurrentPage();
    },
    goView(record) {
      this.$router.push({
        path: "/collections/call",
        query: { mode: "view", record: record.recordNo, from: "archive" }
      });
    },
    openTrace(record) {
      this.$message.success(`已打开 ${record.recordNo} 的流转轨迹。`);
    },
    exportSingle(record) {
      this.$message.success(`已开始导出 ${record.recordNo} 的档案。`);
    },
    exportArchives() {
      this.$message.success("档案导出任务已创建。");
    },
    exportMonthReport() {
      this.$message.success("月度档案报表生成中。");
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
