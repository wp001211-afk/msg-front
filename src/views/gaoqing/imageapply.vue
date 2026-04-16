<template>
  <div class="image-apply-page">
    <el-card class="image-apply-filter-card" shadow="never">
      <el-form :inline="true" :model="filters" class="image-apply-filter-form" @submit.native.prevent>
        <el-form-item label="单号">
          <el-input v-model.trim="filters.requestNo" clearable placeholder="单号 / 关键字"
            @keyup.enter.native="handleSearch" />
        </el-form-item>

        <el-form-item label="馆内/外">
          <el-select v-model="filters.requestType" clearable placeholder="馆内/外">
            <el-option label="馆内" value="馆内" />
            <el-option label="馆外" value="馆外" />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="filters.approvalStatus" clearable placeholder="状态">
            <el-option v-for="item in approvalStatusOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>

        <el-form-item label="调用单位">
          <el-input v-model.trim="filters.unitName" clearable placeholder="调用单位" @keyup.enter.native="handleSearch" />
        </el-form-item>

        <el-form-item class="image-apply-filter-form__submit">
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="image-apply-table-card" shadow="never">
      <div class="image-apply-table-card__toolbar">
        <div class="image-apply-table-card__summary">
          当前命中 {{ filteredRows.length }} 条记录，可直接新增、查看并维护高清图像调用信息。
        </div>
        <el-button type="primary" icon="el-icon-plus" @click="openCreateDialog">新增</el-button>
      </div>

      <div class="image-apply-table-wrap">
        <el-table ref="listTable" :data="pagedRows" style="height: calc(100vh - 352px)" class="image-apply-table"
          empty-text="暂无高清图像调用申请">
          <el-table-column label="序号" align="center" type="index">

          </el-table-column>

          <el-table-column prop="requestNo" label="单号" min-width="140"  show-overflow-tooltip />

          <el-table-column label=" 馆内/外" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="requestTypeTagType(scope.row.requestType)" effect="plain">
                {{ scope.row.requestType || "--" }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="unitName" label="调用单位" min-width="140" show-overflow-tooltip />
          <el-table-column prop="department" label="调用部门" width="120" show-overflow-tooltip />
          <el-table-column prop="applicant" label="申请人" width="120" show-overflow-tooltip />
          <el-table-column prop="reason" label="调用事由" min-width="230" show-overflow-tooltip />
          <el-table-column prop="manager" label="图像数据管理员" width="140" show-overflow-tooltip />
          <!-- <el-table-column prop="expectedAt" label="预计办理时间" width="160" align="center" /> -->

          <el-table-column label="状态" width="110" align="center">
            <template slot-scope="scope">
              <el-tag :type="approvalTagType(scope.row.approvalStatus)" effect="plain">
                {{ scope.row.approvalStatus }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="150" align="center">
            <template slot-scope="scope">
              <div class="image-apply-table-actions">
                <el-button size="mini" type="primary" @click="handleView(scope.row)">查看</el-button>
                <el-button size="mini" type="danger" plain @click="removeRow(scope.row)">删除</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="image-apply-pagination">
        <el-pagination :current-page="currentPage" :page-size="pageSize" :page-sizes="pageSizes"
          :total="filteredRows.length" background layout="total, sizes, prev, pager, next, jumper"
          @current-change="handleCurrentChange" @size-change="handleSizeChange" />
      </div>
    </el-card>

    <el-dialog :visible.sync="dialogVisible" :close-on-click-modal="false" custom-class="image-apply-dialog" title="申请"
      top="18px" width="96%" @closed="resetMainDialog">
      <div class="image-apply-dialog__content">
        <el-steps :active="dialogStep" align-center class="image-apply-dialog__steps">
          <el-step v-for="item in dialogSteps" :key="item" :title="item" />
        </el-steps>

        <div class="image-apply-dialog__panel">
          <el-form ref="requestFormRef" :model="requestForm" :rules="requestFormRules" class="image-request-form"
            label-width="82px">
            <div class="image-request-form__grid">
              <el-form-item label="申请编号" prop="requestNo">
                <el-input v-model="requestForm.requestNo" disabled placeholder="系统自动生成" />
              </el-form-item>

              <el-form-item label="馆内/外" prop="requestType">
                <el-select v-model="requestForm.requestType" placeholder="请选择馆内/馆外">
                  <el-option label="馆内" value="馆内" />
                  <el-option label="馆外" value="馆外" />
                </el-select>
              </el-form-item>

              <el-form-item label="调用单位" prop="unitName">
                <el-input v-model.trim="requestForm.unitName" placeholder="调用单位" />
              </el-form-item>

              <el-form-item label="调用部门" prop="department">
                <el-input v-model.trim="requestForm.department" placeholder="调用部门" />
              </el-form-item>

              <el-form-item label="申请人" prop="applicant">
                <el-input v-model.trim="requestForm.applicant" placeholder="申请人" />
              </el-form-item>
            </div>

            <el-form-item label="调用事由" prop="reason">
              <el-input v-model.trim="requestForm.reason" :rows="3" maxlength="300" placeholder="调用事由" show-word-limit
                type="textarea" />
            </el-form-item>
          </el-form>

          <div class="image-request-items">
            <div class="image-request-items__header">
              <div class="image-request-items__title">高清图像调用清单</div>
              <el-button type="primary" plain @click="openListDialog">添加</el-button>
            </div>

            <el-table :data="requestItems"  class="image-request-items__table" empty-text="暂无数据">
              <el-table-column label="序" width="56" align="center">
                <template slot-scope="scope">
                  {{ scope.$index + 1 }}
                </template>
              </el-table-column>
              <el-table-column prop="name" label="藏品名称" min-width="280" show-overflow-tooltip />
              <el-table-column prop="creationYear" label="创作年代" width="100" align="center" />
              <el-table-column prop="size" label="尺寸" min-width="380" show-overflow-tooltip />
              <el-table-column prop="actualCount" label="实际数量" width="64" align="center" />
              <el-table-column prop="registerNo" label="藏品登记号" width="96" align="center" />
              <el-table-column prop="form" label="形态形制" width="64" align="center" />
              <el-table-column prop="storageStatus" label="库存状态" width="72" align="center" />
              <el-table-column label="图片" width="74" align="center">
                <template slot="header">
                  图片
                  <el-checkbox checked disabled class="image-column-check" />
                </template>
                <template slot-scope="scope">
                  <el-checkbox :checked="scope.row.imageNeeded === '是'" disabled />
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>

      <div slot="footer" class="image-apply-dialog__footer">
        <el-button @click="closeMainDialog">取消</el-button>
        <el-button type="primary" @click="submitRequestForm">下一步</el-button>
      </div>
    </el-dialog>

    <el-dialog :visible.sync="listDialogVisible" :close-on-click-modal="false" append-to-body
      custom-class="image-list-select-dialog" title="高清图像调用清单" top="4vh" width="1500px">
      <div class="image-list-select">
        <div class="image-list-select__block">
          <div class="image-list-select__title">藏品清单</div>
          <el-table ref="dialogListTable" :data="listPageRows"  class="image-list-select__table" height="235"
            highlight-current-row row-key="id" @current-change="handleCurrentListChange"
            @row-click="handleCurrentListChange">
            <el-table-column type="index" label="序" width="60" align="center" />
            <el-table-column prop="name" label="清单名" min-width="320" show-overflow-tooltip />
            <el-table-column prop="createdAt" label="创建时间" width="180" align="center" />
            <el-table-column prop="count" label="藏品数" width="120" align="center" />
          </el-table>

          <div class="image-list-select__pagination">
            <span class="image-list-select__total">共 {{ collectionLists.length }} 条</span>
            <el-pagination :current-page="listPage" :page-size="listPageSize" :page-sizes="[2, 5, 10, 20, 100]"
              layout="prev, pager, next, sizes" small :total="collectionLists.length"
              @current-change="handleListPageChange" @size-change="handleListSizeChange" />
          </div>
        </div>

        <div class="image-list-select__block image-list-select__block--detail">
          <div class="image-list-select__title">清单详情</div>
          <el-table :data="currentListDetails"  class="image-list-select__table" height="365">
            <el-table-column type="index" label="序" width="56" align="center" />
            <el-table-column prop="name" label="藏品名称" min-width="220" show-overflow-tooltip />
            <el-table-column prop="category1" label="类别一级" width="110" align="center" />
            <el-table-column prop="category2" label="类别二级" width="130" align="center" />
            <el-table-column prop="category3" label="类别三级" width="100" align="center" />
            <el-table-column prop="creationYear" label="创作年代" width="110" align="center" />
            <el-table-column prop="material" label="质地" width="90" align="center" />
            <el-table-column prop="size" label="尺寸" min-width="300" show-overflow-tooltip />
            <el-table-column prop="actualCount" label="实际数量" width="96" align="center" />
            <el-table-column prop="registerNo" label="藏品登记号" width="120" align="center" />
            <el-table-column prop="author" label="作者" width="110" align="center" />
            <el-table-column prop="form" label="形态形制" width="100" align="center" />
            <el-table-column label="图片" width="118" align="center">
              <template slot-scope="scope">
                <div :class="['detail-thumb', 'detail-thumb--' + scope.row.thumbTone]"></div>
              </template>
            </el-table-column>
            <el-table-column prop="storageStatus" label="库存状态" width="100" align="center" />
          </el-table>
        </div>
      </div>

      <div slot="footer" class="image-list-select__footer">
        <el-button @click="listDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmListSelection">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { imageCallRequests } from "@/mock/imageCallData";

const approvalStatusOptions = ["待审核", "审核中", "已通过", "已归档"];

const collectionLists = [
  { id: "list-1", name: "吴冠中·副本", createdAt: "2025-10-17", count: 8 },
  { id: "list-2", name: "吴冠中", createdAt: "2025-10-17", count: 8 },
  { id: "list-3", name: "中国画", createdAt: "2025-10-23", count: 5 },
  { id: "list-4", name: "书法", createdAt: "2025-10-25", count: 2 }
];

const collectionDetailMap = {
  "list-1": [
    {
      id: "detail-1",
      name: "吴冠中油画半塘",
      category1: "绘画",
      category2: "油画含丙烯画",
      category3: "风景",
      creationYear: "1998XXXX",
      material: "布面",
      size: "画心：长 50 厘米；宽 60 厘米 外框：长 76 厘米；宽 86 厘米；厚 8 厘米",
      actualCount: 1,
      registerNo: "2606",
      author: "吴冠中",
      form: "镜框",
      storageStatus: "在库",
      imageNeeded: "是",
      thumbTone: "forest"
    },
    {
      id: "detail-2",
      name: "吴冠中油画春",
      category1: "绘画",
      category2: "油画含丙烯画",
      category3: "风景",
      creationYear: "1999XXXX",
      material: "布面",
      size: "画心：长 73 厘米；宽 91 厘米 外框：长 99 厘米；宽 117 厘米；厚 7.5 厘米",
      actualCount: 1,
      registerNo: "2607",
      author: "吴冠中",
      form: "镜框",
      storageStatus: "在库",
      imageNeeded: "是",
      thumbTone: "jade"
    }
  ],
  "list-2": [
    {
      id: "detail-3",
      name: "江南园林册页",
      category1: "绘画",
      category2: "中国画含水墨画",
      category3: "山水",
      creationYear: "2006XXXX",
      material: "纸本",
      size: "画心：长 32 厘米；宽 200 厘米",
      actualCount: 1,
      registerNo: "2650",
      author: "周沧米",
      form: "册页",
      storageStatus: "出库中",
      imageNeeded: "是",
      thumbTone: "gold"
    },
    {
      id: "detail-4",
      name: "钱塘江春色图",
      category1: "绘画",
      category2: "中国画含水墨画",
      category3: "山水",
      creationYear: "2017",
      material: "设色纸本",
      size: "68cm x 138cm",
      actualCount: 1,
      registerNo: "CP-2024-001",
      author: "许江",
      form: "镜片",
      storageStatus: "在库",
      imageNeeded: "是",
      thumbTone: "ink"
    }
  ],
  "list-3": [
    {
      id: "detail-5",
      name: "金松中国画尺八杭城认祖图",
      category1: "绘画",
      category2: "中国画含水墨画",
      category3: "人物",
      creationYear: "2004XXXX",
      material: "纸本",
      size: "画心：长 32 厘米；宽 200 厘米",
      actualCount: 1,
      registerNo: "1",
      author: "金松",
      form: "托片",
      storageStatus: "在库",
      imageNeeded: "是",
      thumbTone: "gold"
    }
  ],
  "list-4": [
    {
      id: "detail-6",
      name: "书法册页",
      category1: "书法",
      category2: "行草",
      category3: "册页",
      creationYear: "2012",
      material: "纸本",
      size: "长 42 厘米；宽 28 厘米",
      actualCount: 2,
      registerNo: "3012",
      author: "王冬龄",
      form: "册页",
      storageStatus: "在库",
      imageNeeded: "是",
      thumbTone: "forest"
    }
  ]
};

function cloneRequest(record) {
  return {
    ...record,
    items: (record.items || []).map((item) => ({ ...item }))
  };
}

function createRequestNo(rows) {
  const year = new Date().getFullYear();
  const yearPrefix = `GQTXXDY-${year}-`;
  const yearRows = rows.filter((item) => String(item.requestNo || "").startsWith(yearPrefix));
  const maxSerial = yearRows.reduce((max, item) => {
    const serial = Number(String(item.requestNo || "").slice(-3));
    return Number.isNaN(serial) ? max : Math.max(max, serial);
  }, 0);
  return `${yearPrefix}${String(maxSerial + 1).padStart(3, "0")}`;
}

function createDefaultForm(rows) {
  return {
    requestNo: createRequestNo(rows),
    unitName: "浙江美术馆",
    department: "典藏部",
    applicant: "测试人员1",
    reason: "",
    requestType: "馆内",
    manager: "",
    expectedAt: "",
    approvalStatus: "待审核",
    archiveStatus: "待归档"
  };
}

function mapDetailRow(row) {
  return {
    id: row.id,
    name: row.name,
    creationYear: row.creationYear,
    size: row.size,
    actualCount: row.actualCount,
    registerNo: row.registerNo,
    form: row.form,
    storageStatus: row.storageStatus,
    imageNeeded: row.imageNeeded || "是"
  };
}

function guessListId(items) {
  const registerNos = (items || []).map((item) => item.registerNo).sort().join("|");
  if (!registerNos) {
    return "";
  }
  return Object.keys(collectionDetailMap).find((key) => {
    const detailNos = collectionDetailMap[key].map((item) => item.registerNo).sort().join("|");
    return detailNos === registerNos;
  }) || "";
}

export default {
  name: "ImageCallApply",
  data() {
    const rows = imageCallRequests.map((item) => cloneRequest(item));
    return {
      filters: {
        requestNo: "",
        requestType: "",
        approvalStatus: "",
        unitName: ""
      },
      rows,
      selectedRequestNos: [],
      currentPage: 1,
      pageSize: 20,
      pageSizes: [20, 50, 100],
      approvalStatusOptions,
      dialogVisible: false,
      dialogMode: "create",
      dialogStep: 0,
      requestForm: createDefaultForm(rows),
      requestItems: [],
      selectedListId: "",
      listDialogVisible: false,
      listPage: 1,
      listPageSize: 2,
      currentDialogListId: "list-1",
      collectionLists,
      requestFormRules: {
        requestType: [
          { required: true, message: "请选择馆内或馆外", trigger: "change" }
        ],
        unitName: [
          { required: true, message: "请输入调用单位", trigger: "blur" }
        ],
        department: [
          { required: true, message: "请输入调用部门", trigger: "blur" }
        ],
        applicant: [
          { required: true, message: "请输入申请人", trigger: "blur" }
        ],
        reason: [
          { required: true, message: "请输入调用事由", trigger: "blur" }
        ]
      }
    };
  },
  computed: {
    filteredRows() {
      return this.rows.filter((item) => {
        return (
          this.includes(item.requestNo, this.filters.requestNo) &&
          this.includes(item.unitName, this.filters.unitName) &&
          this.equals(item.requestType, this.filters.requestType) &&
          this.equals(item.approvalStatus, this.filters.approvalStatus)
        );
      });
    },
    pagedRows() {
      const start = (this.currentPage - 1) * this.pageSize;
      return this.filteredRows.slice(start, start + this.pageSize);
    },
    dialogSteps() {
      const requestType = (this.requestForm && this.requestForm.requestType) || "馆内";
      if (requestType === "馆外") {
        return ["填写申请表", "审批流程", "签订并上传调用协议", "通知图像数据管理员"];
      }
      return ["填写申请表", "审批流程", "通知图像数据管理员"];
    },
    selectedListName() {
      const matched = this.collectionLists.find((item) => item.id === this.selectedListId);
      return matched ? matched.name : "";
    },
    currentListDetails() {
      return collectionDetailMap[this.currentDialogListId] || [];
    },
    listPageRows() {
      const start = (this.listPage - 1) * this.listPageSize;
      return this.collectionLists.slice(start, start + this.listPageSize);
    }
  },
  methods: {
    includes(source, keyword) {
      return !keyword || String(source || "").toLowerCase().includes(String(keyword).toLowerCase());
    },
    equals(source, target) {
      return !target || source === target;
    },
    approvalTagType(status) {
      return {
        待审核: "warning",
        审核中: "info",
        已通过: "success",
        已归档: "success"
      }[status] || "info";
    },
    requestTypeTagType(type) {
      return {
        馆内: "primary",
        馆外: "info"
      }[type] || "info";
    },
    syncCurrentPage() {
      const total = this.filteredRows.length;
      const maxPage = Math.max(1, Math.ceil(total / this.pageSize));
      if (this.currentPage > maxPage) {
        this.currentPage = maxPage;
      }
    },
    clearTableSelection() {
      this.selectedRequestNos = [];
      if (this.$refs.listTable) {
        this.$refs.listTable.clearSelection();
      }
    },
    handleSelectionChange(selection) {
      this.selectedRequestNos = selection.map((item) => item.requestNo);
    },
    handleSearch() {
      this.currentPage = 1;
      this.syncCurrentPage();
    },
    handleCurrentChange(page) {
      this.currentPage = page;
    },
    handleSizeChange(size) {
      this.pageSize = size;
      this.currentPage = 1;
      this.syncCurrentPage();
    },
    openCreateDialog() {
      this.dialogMode = "create";
      this.dialogStep = 0;
      this.requestForm = createDefaultForm(this.rows);
      this.requestItems = [];
      this.selectedListId = "";
      this.currentDialogListId = this.collectionLists[0].id;
      this.dialogVisible = true;
      this.$nextTick(() => {
        if (this.$refs.requestFormRef) {
          this.$refs.requestFormRef.clearValidate();
        }
      });
    },
    openSelectedRequest() {
      if (this.selectedRequestNos.length !== 1) {
        this.$message.warning("请选择一条申请记录后继续操作");
        return;
      }
      const matched = this.rows.find((item) => item.requestNo === this.selectedRequestNos[0]);
      if (!matched) {
        this.$message.warning("未找到对应的申请记录");
        return;
      }
      this.openEditDialog(matched);
    },
    openEditDialog(record) {
      this.dialogMode = "edit";
      this.dialogStep = 0;
      this.requestForm = {
        requestNo: record.requestNo,
        unitName: record.unitName || "",
        department: record.department || "",
        applicant: record.applicant || "",
        reason: record.reason || "",
        requestType: record.requestType || "馆内",
        manager: record.manager || "",
        expectedAt: record.expectedAt || "",
        approvalStatus: record.approvalStatus || "待审核",
        archiveStatus: record.archiveStatus || "待归档"
      };
      this.requestItems = (record.items || []).map((item, index) => ({
        id: item.id || `selected-${index + 1}`,
        name: item.name,
        creationYear: item.creationYear || item.year || "",
        size: item.size,
        actualCount: item.actualCount || item.quantity || "",
        registerNo: item.registerNo,
        form: item.form,
        storageStatus: item.storageStatus,
        imageNeeded: item.imageNeeded || "是"
      }));
      this.selectedListId = guessListId(this.requestItems);
      this.currentDialogListId = this.selectedListId || this.collectionLists[0].id;
      this.dialogVisible = true;
      this.$nextTick(() => {
        if (this.$refs.requestFormRef) {
          this.$refs.requestFormRef.clearValidate();
        }
      });
    },
    handleView(record) {
      this.openEditDialog(record);
    },
    closeMainDialog() {
      this.dialogVisible = false;
    },
    resetMainDialog() {
      this.dialogMode = "create";
      this.dialogStep = 0;
      this.requestForm = createDefaultForm(this.rows);
      this.requestItems = [];
      this.selectedListId = "";
    },
    submitRequestForm() {
      if (!this.$refs.requestFormRef) {
        return;
      }

      this.$refs.requestFormRef.validate((valid) => {
        if (!valid) {
          return;
        }

        const previous = this.rows.find((item) => item.requestNo === this.requestForm.requestNo) || {};
        const nextRecord = cloneRequest({
          requestNo: this.requestForm.requestNo,
          unitName: this.requestForm.unitName,
          department: this.requestForm.department,
          applicant: this.requestForm.applicant,
          reason: this.requestForm.reason,
          approvalStatus: this.requestForm.approvalStatus || previous.approvalStatus || "待审核",
          archiveStatus: this.requestForm.archiveStatus || previous.archiveStatus || "待归档",
          requestType: this.requestForm.requestType || previous.requestType || "馆内",
          requestedAt: previous.requestedAt || new Date().toISOString().slice(0, 10),
          expectedAt: this.requestForm.expectedAt || previous.expectedAt || "",
          manager: this.requestForm.manager || previous.manager || "",
          items: this.requestItems.map((item) => ({ ...item }))
        });

        const existingIndex = this.rows.findIndex((item) => item.requestNo === nextRecord.requestNo);
        if (existingIndex > -1) {
          this.rows.splice(existingIndex, 1, nextRecord);
        } else {
          this.rows = [nextRecord].concat(this.rows);
        }

        this.currentPage = 1;
        this.syncCurrentPage();
        this.closeMainDialog();
        this.$message.success("申请表已保存，可继续进入审批流程");
      });
    },
    async removeRow(record) {
      if (!record || !record.requestNo) {
        return;
      }
      try {
        await this.$confirm(`确定删除 ${record.requestNo} 吗？`, "提示", {
          type: "warning"
        });
      } catch (error) {
        return;
      }

      this.rows = this.rows.filter((item) => item.requestNo !== record.requestNo);
      this.syncCurrentPage();
      this.$message.success("申请记录已删除");
    },
    removeSelected() {
      if (!this.selectedRequestNos.length) {
        this.$message.warning("请先勾选需要删除的申请");
        return;
      }

      const removeSet = new Set(this.selectedRequestNos);
      this.rows = this.rows.filter((item) => !removeSet.has(item.requestNo));
      this.syncCurrentPage();
      this.clearTableSelection();
      this.$message.success("申请记录已删除");
    },
    openListDialog() {
      this.listDialogVisible = true;
      this.$nextTick(() => {
        const currentRow = this.collectionLists.find((item) => item.id === this.currentDialogListId) || this.listPageRows[0];
        if (currentRow && this.$refs.dialogListTable) {
          this.$refs.dialogListTable.setCurrentRow(currentRow);
        }
      });
    },
    handleCurrentListChange(row) {
      if (!row) {
        return;
      }
      this.currentDialogListId = row.id;
    },
    handleListPageChange(page) {
      this.listPage = page;
      this.$nextTick(() => {
        const first = this.listPageRows[0];
        if (first && this.$refs.dialogListTable) {
          this.$refs.dialogListTable.setCurrentRow(first);
          this.currentDialogListId = first.id;
        }
      });
    },
    handleListSizeChange(size) {
      this.listPageSize = size;
      this.listPage = 1;
      this.$nextTick(() => {
        const first = this.listPageRows[0];
        if (first && this.$refs.dialogListTable) {
          this.$refs.dialogListTable.setCurrentRow(first);
          this.currentDialogListId = first.id;
        }
      });
    },
    confirmListSelection() {
      this.selectedListId = this.currentDialogListId;
      this.requestItems = this.currentListDetails.map((item) => mapDetailRow(item));
      this.listDialogVisible = false;
      this.$message.success("已添加清单明细");
    }
  }
};
</script>

<style scoped>
.image-apply-page {
  padding: 15px;
  background: #eef4fb;
  box-sizing: border-box;
}

.image-apply-filter-card,
.image-apply-table-card,
.image-request-items,
.image-list-select__block {
  border: 1px solid #d9e1ec;
  border-radius: 10px;
  background: #ffffff;
}

.image-apply-filter-card,
.image-apply-table-card {
  margin-bottom: 16px;
}

.image-apply-filter-card /deep/ .el-card__body,
.image-apply-table-card /deep/ .el-card__body {
  padding: 18px 20px;
}

.image-apply-filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 0;
}

.image-apply-filter-form /deep/ .el-form-item {
  margin-bottom: 0;
  margin-right: 14px;
}

.image-apply-filter-form /deep/ .el-form-item__label {
  padding-right: 10px;
  color: #17365d;
  font-weight: 600;
}

.image-apply-filter-form /deep/ .el-input,
.image-apply-filter-form /deep/ .el-select {
  width: 210px;
}

.image-apply-filter-form__submit {
  margin-right: 0;
}

.image-apply-table-card__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.image-apply-table-card__summary {
  flex: 1;
  min-width: 260px;
  color: #667085;
  line-height: 1.6;
}

.image-apply-table-wrap {
  overflow-x: auto;
}

.image-apply-table /deep/ th {
  background: #f7faff;
  color: #17365d;
}

.image-apply-table /deep/ td,
.image-apply-table /deep/ th {
  padding: 10px 0;
}

.image-apply-table {
  /* min-width: 1600px; */
}

.image-apply-table-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
}

.image-apply-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.image-apply-pagination /deep/ .el-pagination {
  padding: 0;
}

.image-apply-page /deep/ .image-apply-dialog {
  border-radius: 4px;
  overflow: hidden;
}

.image-apply-page /deep/ .image-apply-dialog .el-dialog__header {
  padding: 12px 18px;
  border-bottom: 1px solid #dbe4ee;
}

.image-apply-page /deep/ .image-apply-dialog .el-dialog__title {
  color: #2c3f57;
  font-size: 18px;
  font-weight: 600;
}

.image-apply-page /deep/ .image-apply-dialog .el-dialog__body {
  padding: 0 10px 0;
}

.image-apply-page /deep/ .image-apply-dialog .el-dialog__footer {
  padding: 10px 16px 14px;
  border-top: 1px solid #dbe4ee;
  background: #ffffff;
}

.image-apply-dialog__steps {
  padding: 12px 18px 14px;
}

.image-apply-dialog__panel {
  min-height: 610px;
  padding: 8px 10px 16px;
  border-top: 1px solid #dbe4ee;
}

.image-request-form {
  margin-bottom: 10px;
}

.image-request-form__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0 18px;
}

.image-request-form__grid /deep/ .el-form-item {
  margin-bottom: 12px;
}

.image-request-form /deep/ .el-form-item__label {
  color: #2c3f57;
  font-weight: 600;
}

.image-request-form /deep/ .el-input,
.image-request-form /deep/ .el-select {
  width: 100%;
}

.image-request-items {
  padding: 0;
}

.image-request-items__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border-bottom: 1px solid #dbe4ee;
  background: #ffffff;
}

.image-request-items__title {
  color: #2c3f57;
  font-size: 15px;
  font-weight: 600;
}

.image-request-items__table /deep/ th {
  background: #ffffff;
  color: #4a5568;
  font-weight: 700;
}

.image-request-items__table /deep/ td,
.image-request-items__table /deep/ th {
  padding: 12px 0;
}

.image-request-items__table /deep/ .el-table__empty-block {
  max-height: 280px;
}

.image-column-check {
  margin-left: 4px;
}

.image-apply-dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.image-apply-page /deep/ .image-list-select-dialog {
  border-radius: 6px;
  overflow: hidden;
}

.image-apply-page /deep/ .image-list-select-dialog .el-dialog__body {
  padding: 16px 18px 10px;
}

.image-list-select__block {
  padding: 12px;
  margin-bottom: 16px;
}

.image-list-select__block--detail {
  margin-bottom: 0;
}

.image-list-select__title {
  margin-bottom: 10px;
  color: #2c3f57;
  font-size: 15px;
  font-weight: 600;
}

.image-list-select__table /deep/ th {
  background: #f7faff;
  color: #2c3f57;
  font-weight: 700;
}

.image-list-select__table /deep/ td,
.image-list-select__table /deep/ th {
  padding: 10px 0;
}

.image-list-select__pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
}

.image-list-select__total {
  color: #5f6b7a;
  font-size: 13px;
}

.image-list-select__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.detail-thumb {
  width: 70px;
  height: 50px;
  margin: 0 auto;
  border-radius: 4px;
}

.detail-thumb--forest {
  background: linear-gradient(135deg, #7ab977, #2f6f5f);
}

.detail-thumb--jade {
  background: linear-gradient(135deg, #95b9d8, #4b7f8f);
}

.detail-thumb--rose {
  background: linear-gradient(135deg, #d3a36d, #c46f4e);
}

.detail-thumb--gold {
  background: linear-gradient(135deg, #ead39c, #c6944e);
}

.detail-thumb--ink {
  background: linear-gradient(135deg, #818792, #313947);
}

@media (max-width: 1400px) {
  .image-request-form__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 1200px) {
  .image-apply-table-card__toolbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .image-apply-filter-form {
    display: block;
  }
}

@media (max-width: 768px) {
  .image-apply-page {
    padding: 12px;
  }

  .image-apply-filter-card /deep/ .el-card__body,
  .image-apply-table-card /deep/ .el-card__body {
    padding: 14px;
  }

  .image-apply-filter-form {
    display: block;
    width: 100%;
  }

  .image-apply-filter-form /deep/ .el-form-item {
    display: block;
    width: 100%;
    margin: 0 0 12px;
  }

  .image-apply-filter-form /deep/ .el-form-item__content,
  .image-apply-filter-form /deep/ .el-input,
  .image-apply-filter-form /deep/ .el-select {
    width: 100%;
  }

  .image-apply-table-actions {
    flex-direction: column;
  }

  .image-apply-table-card__summary {
    min-width: 100%;
  }

  .image-request-form__grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }

  .image-list-select__pagination {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}
</style>
