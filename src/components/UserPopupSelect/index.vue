<template>
  <div class="user-popup-select">
    <el-input
      :value="value"
      :placeholder="placeholder"
      :disabled="disabled"
      readonly
      class="user-popup-select__input"
      @focus="openDialog"
      @click.native="openDialog"
    >
      <span slot="suffix" class="user-popup-select__suffix">
        <i
          v-if="clearable && value && !disabled"
          class="el-input__icon el-icon-circle-close user-popup-select__icon"
          @click.stop="handleClear"
        />
        <i
          class="el-input__icon el-icon-search user-popup-select__icon user-popup-select__icon--search"
          @click.stop="openDialog"
        />
      </span>
    </el-input>

    <el-dialog
      :title="title"
      :visible.sync="dialogVisible"
      width="1100px"
      top="6vh"
      :close-on-click-modal="false"
      append-to-body
      class="user-popup-select__dialog"
      @closed="handleDialogClosed"
    >
      <el-form :inline="true" :model="query" size="small" class="user-popup-select__form" @submit.native.prevent>
        <el-form-item label="用户名称">
          <el-input
            v-model.trim="query.userName"
            clearable
            placeholder="请输入用户名称"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>
        <el-form-item label="手机号码">
          <el-input
            v-model.trim="query.phonenumber"
            clearable
            placeholder="请输入手机号码"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
          <el-button icon="el-icon-refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table
        ref="table"
        v-loading="loading"
        :data="rows"
        border
        highlight-current-row
        height="420"
        row-key="userId"
        empty-text="暂无用户数据"
        @current-change="handleCurrentChange"
        @row-dblclick="handleRowDblClick"
      >
        <el-table-column label="用户编号" prop="userId" width="120" align="center" />
        <el-table-column label="用户名称" prop="userName" min-width="180" show-overflow-tooltip />
        <el-table-column label="用户昵称" prop="nickName" min-width="180" show-overflow-tooltip />
        <el-table-column label="部门" min-width="200" show-overflow-tooltip>
          <template slot-scope="{ row }">
            {{ resolveDeptName(row) || "--" }}
          </template>
        </el-table-column>
        <el-table-column label="手机号码" prop="phonenumber" width="160" align="center" />
        <el-table-column label="操作" width="100" align="center" fixed="right">
          <template slot-scope="{ row }">
            <el-button type="text" size="mini" @click="selectRow(row)">选择</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="user-popup-select__pagination">
        <el-pagination
          :current-page="query.pageNum"
          :page-size="query.pageSize"
          :page-sizes="[8, 16, 24, 50]"
          :total="total"
          background
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>

      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmSelection">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { collectionUserList } from "@/api/yewu/sumapi";

function createDefaultQuery() {
  return {
    pageNum: 1,
    pageSize: 8,
    userName: "",
    phonenumber: ""
  };
}

export default {
  name: "UserPopupSelect",
  props: {
    value: {
      type: String,
      default: ""
    },
    title: {
      type: String,
      default: "选择用户"
    },
    placeholder: {
      type: String,
      default: "请选择用户"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    clearable: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      dialogVisible: false,
      loading: false,
      rows: [],
      total: 0,
      currentRow: null,
      query: createDefaultQuery()
    };
  },
  methods: {
    dispatch(componentName, eventName, params) {
      var parent = this.$parent || this.$root;
      var name = parent && parent.$options ? parent.$options.componentName : "";
      while (parent && (!name || name !== componentName)) {
        parent = parent.$parent;
        name = parent && parent.$options ? parent.$options.componentName : "";
      }
      if (parent) {
        parent.$emit.apply(parent, [eventName].concat(params || []));
      }
    },
    resolveDeptName(row) {
      if (!row) {
        return "";
      }
      return (row.dept && row.dept.deptName) || row.deptName || "";
    },
    resolveDisplayName(row) {
      if (!row) {
        return "";
      }
      return row.nickName || row.userName || "";
    },
    openDialog() {
      if (this.disabled || this.dialogVisible) {
        return;
      }
      this.dialogVisible = true;
      this.query.pageNum = 1;
      this.loadUsers();
    },
    async loadUsers() {
      this.loading = true;
      this.currentRow = null;
      try {
        const res = await collectionUserList(this.query);
        this.rows = (res && res.rows) || [];
        this.total = (res && res.total) || 0;
      } catch (error) {
        this.rows = [];
        this.total = 0;
      } finally {
        this.loading = false;
      }
    },
    handleSearch() {
      this.query.pageNum = 1;
      this.loadUsers();
    },
    handleReset() {
      this.query = createDefaultQuery();
      this.currentRow = null;
      this.loadUsers();
    },
    handleCurrentChange(row) {
      this.currentRow = row || null;
    },
    handleRowDblClick(row) {
      this.selectRow(row);
    },
    handlePageChange(page) {
      this.query.pageNum = page;
      this.loadUsers();
    },
    handleSizeChange(size) {
      this.query.pageSize = size;
      this.query.pageNum = 1;
      this.loadUsers();
    },
    selectRow(row) {
      if (!row) {
        return;
      }
      this.currentRow = row;
      if (this.$refs.table) {
        this.$refs.table.setCurrentRow(row);
      }
      this.confirmSelection();
    },
    confirmSelection() {
      if (!this.currentRow) {
        this.$message.warning("请选择一位用户");
        return;
      }
      this.emitValue(this.resolveDisplayName(this.currentRow), this.currentRow);
      this.dialogVisible = false;
    },
    handleClear() {
      if (this.disabled) {
        return;
      }
      this.emitValue("", null);
    },
    emitValue(value, row) {
      this.$emit("input", value);
      this.$emit("change", value);
      this.$emit("selected", row);
      this.dispatch("ElFormItem", "el.form.change", [value]);
    },
    handleDialogClosed() {
      this.currentRow = null;
      this.query = createDefaultQuery();
    }
  }
};
</script>

<style scoped>
.user-popup-select {
  width: 100%;
}

.user-popup-select__input {
  width: 100%;
}

.user-popup-select__suffix {
  display: inline-flex;
  align-items: center;
}

.user-popup-select__icon {
  cursor: pointer;
}

.user-popup-select__icon--search {
  color: #409eff;
}

.user-popup-select__form {
  margin-bottom: 12px;
}

.user-popup-select__pagination {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
}

.user-popup-select__dialog ::v-deep .el-dialog {
  border-radius: 10px;
}

.user-popup-select__dialog ::v-deep .el-dialog__body {
  padding-top: 16px;
}
</style>
