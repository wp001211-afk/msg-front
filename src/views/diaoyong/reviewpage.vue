<template>
  <div class="collection-call-review-page">


    <el-card class="review-filter-card" shadow="never">
      <el-form :inline="true" :model="filters" class="review-filter-form" @submit.native.prevent>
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

        <el-form-item label="审核状态">
          <el-select v-model="filters.approvalStatus" clearable placeholder="审核状态">
            <el-option label="待审核" value="pending" />
            <el-option label="审核中" value="reviewing" />
            <el-option label="已通过" value="approved" />
            <el-option label="已归档" value="archived" />
          </el-select>
        </el-form-item>

        <el-form-item label="调用部门">
          <el-input v-model.trim="filters.department" clearable placeholder="调用部门 / 单位"
            @keyup.enter.native="handleSearch" />
        </el-form-item>

        <el-form-item class="review-filter-form__submit">
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="review-table-card" shadow="never">
      <div class="review-table-card__toolbar">
        <div class="review-table-card__summary">
          当前命中 {{ filteredRecords.length }} 条记录，其中 {{ pendingCount }} 条待处理。
        </div>
        <!-- <div class="review-table-card__actions">
          <el-button type="primary" plain @click="remindBatch">一键催办</el-button>
        </div> -->
      </div>

      <div class="review-table-wrap">
        <el-table :data="pagedRecords" style="height: calc(100vh - 352px)" empty-text="暂无审批记录">
          <el-table-column label="序号" width="72" align="center" fixed="left">
            <template slot-scope="scope">
              {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
            </template>
          </el-table-column>

          <el-table-column  prop="recordNo"  label="单号" min-width="190" fixed="left">
            <!-- <template slot-scope="scope">
              <el-button type="text" class="record-link-button" @click="goView(scope.row)">
                {{ scope.row.recordNo }}
              </el-button>
            </template> -->
          </el-table-column>

          <el-table-column label="类型" width="90" align="center">
            <template slot-scope="scope">
              <el-tag :type="scope.row.loanType === 'internal' ? 'primary' : 'info'" effect="plain">
                {{ loanTypeLabel(scope.row.loanType) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="unitName" label="调用单位" min-width="180" show-overflow-tooltip />
          <el-table-column prop="department" label="调用部门" min-width="170" show-overflow-tooltip />
          <el-table-column prop="applicant" label="调用人" width="120" show-overflow-tooltip />
          <el-table-column prop="internalContact" label="馆内对接人" width="130" show-overflow-tooltip />
          <el-table-column prop="reason" label="调用原因" min-width="280" show-overflow-tooltip />
          <el-table-column prop="loanDate" label="调用时间" width="120" align="center" />
          <el-table-column prop="expectedReturnDate" label="预计归还" width="130" align="center" />
          <el-table-column prop="storeKeeper" label="库房管理员" width="120" show-overflow-tooltip />
          <el-table-column prop="plannedOutDate" label="拟定出库" width="130" align="center" />

          <el-table-column label="优先级" width="96" align="center">
            <template slot-scope="scope">
              <el-tag :type="priorityTagType(scope.row.priority)" effect="plain">
                {{ priorityLabel(scope.row.priority) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="状态" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="statusTagType(scope.row.approvalStatus)" effect="plain">
                {{ approvalLabel(scope.row.approvalStatus) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="操作" align="center" fixed="right">
            <template slot-scope="scope">
              <div class="review-table-actions">
                <el-button size="mini" type="primary" @click="goView(scope.row)">查看</el-button>
                <!-- <el-button size="mini" type="success" plain
                  :disabled="['approved', 'archived'].includes(scope.row.approvalStatus)" @click="approve(scope.row)">
                  通过
                </el-button>
                <el-button size="mini" type="warning" plain :disabled="scope.row.approvalStatus === 'archived'"
                  @click="reject(scope.row)">
                  退回
                </el-button>
                <el-button size="mini" type="info" plain @click="remind(scope.row)">催办</el-button> -->
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="review-table-card__pagination">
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
  name: "CollectionCallReview",
  data() {
    return {
      filters: {
        recordNo: "",
        loanType: "",
        approvalStatus: "",
        department: ""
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
          this.includesAny([item.unitName, item.department], this.filters.department) &&
          this.equals(item.loanType, this.filters.loanType) &&
          this.equals(item.approvalStatus, this.filters.approvalStatus)
        );
      });
    },
    pagedRecords() {
      const start = (this.currentPage - 1) * this.pageSize;
      return this.filteredRecords.slice(start, start + this.pageSize);
    },
    pendingCount() {
      return this.sourceData.filter((item) => ["pending", "reviewing"].includes(item.approvalStatus)).length;
    },
    summaryCards() {
      return [
        {
          label: "待审核",
          value: this.sourceData.filter((item) => item.approvalStatus === "pending").length,
          meta: "优先处理高优先级和临近出库时间的单据。"
        },
        {
          label: "审核中",
          value: this.sourceData.filter((item) => item.approvalStatus === "reviewing").length,
          meta: "等待部门负责人或典藏负责人进一步确认。"
        },
        {
          label: "待归档",
          value: this.sourceData.filter((item) => item.approvalStatus === "approved").length,
          meta: "已通过的调用单仍需补齐协议和交接材料。"
        },
        {
          label: "今日队列",
          value: 6,
          meta: "含馆内研究调用与馆外展览调用两类任务。"
        }
      ];
    }
  },
  methods: {
    includes(source, keyword) {
      return !keyword || String(source || "").toLowerCase().includes(String(keyword).toLowerCase());
    },
    includesAny(sources, keyword) {
      return !keyword || sources.some((item) => this.includes(item, keyword));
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
    priorityLabel(priority) {
      return {
        high: "高",
        medium: "中",
        low: "低"
      }[priority] || priority;
    },
    statusTagType(status) {
      return {
        pending: "warning",
        reviewing: "info",
        approved: "success",
        archived: "success"
      }[status] || "info";
    },
    priorityTagType(priority) {
      return {
        high: "danger",
        medium: "warning",
        low: "info"
      }[priority] || "info";
    },
    syncCurrentPage() {
      const total = this.filteredRecords.length;
      const maxPage = Math.max(1, Math.ceil(total / this.pageSize));
      if (this.currentPage > maxPage) {
        this.currentPage = maxPage;
      }
    },
    handleSearch() {
      this.currentPage = 1;
      this.$message.success("已按当前条件筛选调用审批记录");
    },
    resetFilters() {
      this.filters = {
        recordNo: "",
        loanType: "",
        approvalStatus: "",
        department: ""
      };
      this.currentPage = 1;
      this.$message.success("筛选条件已重置");
    },
    handleCurrentChange(page) {
      this.currentPage = page;
    },
    handleSizeChange(size) {
      this.pageSize = size;
      this.currentPage = 1;
      this.syncCurrentPage();
    },
    goCreate() {
      this.$router.push("/collections/call");
    },
    goView(record) {
      this.$router.push({
        path: "/collections/call",
        query: { mode: "view", record: record.recordNo, from: "review" }
      });
    },
    approve(record) {
      this.$message.success(`调用单 ${record.recordNo} 已审核通过。`);
    },
    reject(record) {
      this.$message.warning(`调用单 ${record.recordNo} 已退回补充材料。`);
    },
    remind(record) {
      this.$message.success(`已向 ${record.recordNo} 发送催办提醒。`);
    },
    remindBatch() {
      this.$message.success("已对待审核记录发起批量催办。");
    },
    batchExport() {
      this.$message.success("审核列表导出任务已创建。");
    }
  }
};
</script>

<style scoped>
.collection-call-review-page {
  padding: 15px;
  /* background:
    radial-gradient(circle at top right, rgba(112, 160, 255, 0.18), transparent 28%),
    linear-gradient(180deg, #f5f8ff 0%, #eef3fb 100%); */
  box-sizing: border-box;
}

.review-header-card,
.review-filter-card,
.review-table-card,
.review-summary-card {
  border: 1px solid #d9e1ec;
  border-radius: 10px;
  background: #ffffff;
}

.review-header-card,
.review-filter-card,
.review-table-card {
  margin-bottom: 16px;
}

.review-header-card /deep/ .el-card__body,
.review-filter-card /deep/ .el-card__body,
.review-table-card /deep/ .el-card__body {
  padding: 18px 20px;
}

.review-summary-card /deep/ .el-card__body {
  height: 100%;
  padding: 18px;
}

.review-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.review-header__main {
  min-width: 0;
}

.review-header__title {
  color: #17365d;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.2;
}

.review-header__desc {
  margin-top: 10px;
  max-width: 760px;
  color: #667085;
  line-height: 1.7;
}

.review-header__actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
}

.review-summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.review-summary-card {
  overflow: hidden;
  background:
    radial-gradient(circle at top right, rgba(74, 144, 226, 0.18), transparent 30%),
    linear-gradient(145deg, #ffffff 0%, #f6f9ff 100%);
}

.review-summary-card__label {
  color: #6c7b91;
  font-size: 13px;
}

.review-summary-card__value {
  margin-top: 14px;
  color: #183b67;
  font-size: 30px;
  font-weight: 700;
}

.review-summary-card__meta {
  margin-top: 10px;
  color: #7b8ba4;
  line-height: 1.6;
}

.review-filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 0;
}

.review-filter-form /deep/ .el-form-item {
  margin-bottom: 0;
  margin-right: 14px;
}

.review-filter-form /deep/ .el-form-item__label {
  padding-right: 10px;
  color: #17365d;
  font-weight: 600;
}

.review-filter-form /deep/ .el-input,
.review-filter-form /deep/ .el-select {
  width: 210px;
}

.review-filter-form__submit {
  margin-right: 0;
}

.review-table-card__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.review-table-card__summary {
  color: #667085;
  line-height: 1.6;
}

.review-table-wrap {
  overflow-x: auto;
}

.review-table {
  min-width: 1680px;
}

.review-table /deep/ th {
  background: #f7faff;
  color: #17365d;
}

.review-table /deep/ td,
.review-table /deep/ th {
  padding: 10px 0;
}

.record-link-button {
  padding: 0;
  color: #2f80ed;
  font-weight: 600;
}

.record-link-button:hover,
.record-link-button:focus {
  color: #1c64d1;
}

.review-table-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
}

.review-table-card__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.review-table-card__pagination /deep/ .el-pagination {
  padding: 0;
}

@media (max-width: 1400px) {
  .review-summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 1200px) {

  .review-header,
  .review-table-card__toolbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .review-header__actions {
    justify-content: flex-start;
  }
}

@media (max-width: 768px) {
  .collection-call-review-page {
    padding: 12px;
  }

  .review-header-card /deep/ .el-card__body,
  .review-filter-card /deep/ .el-card__body,
  .review-table-card /deep/ .el-card__body {
    padding: 14px;
  }

  .review-summary-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .review-header__actions {
    width: 100%;
  }

  .review-header__actions .el-button {
    flex: 1;
  }

  .review-filter-form {
    display: block;
  }

  .review-filter-form /deep/ .el-form-item {
    display: block;
    width: 100%;
    margin: 0 0 12px;
  }

  .review-filter-form /deep/ .el-form-item__content,
  .review-filter-form /deep/ .el-input,
  .review-filter-form /deep/ .el-select {
    width: 100%;
  }

  .review-table-actions {
    flex-direction: column;
  }
}
</style>
