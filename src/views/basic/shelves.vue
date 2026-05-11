<template>
  <div class="shelves-page">
    <div shadow="never" class="shelves-filter-card" style="padding-top: 20px;">
      <el-form :model="filters" class="shelves-filter-form" label-width="88px" @submit.native.prevent>
        <el-row :gutter="16" type="flex" align="middle" class="shelves-filter-row">
          <el-col :xl="5" :lg="6" :md="12" :sm="12" :xs="24">
            <el-form-item label="所属库房">
              <el-select v-model="filters.roomCode" clearable placeholder="所属库房" class="full-width">
                <el-option v-for="room in roomOptions" :key="room.code" :label="room.displayName || room.name" :value="room.code" />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :xl="5" :lg="6" :md="12" :sm="12" :xs="24">
            <el-form-item label="储藏柜类型">
              <el-select v-model="filters.shelfType" clearable placeholder="储藏柜类型" class="full-width">
                <el-option v-for="item in shelfTypes" :key="item" :label="item" :value="item" />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :xl="5" :lg="6" :md="12" :sm="12" :xs="24">
            <el-form-item label="功能类型">
              <el-select v-model="filters.functionType" clearable placeholder="功能类型" class="full-width">
                <el-option v-for="item in functionTypes" :key="item" :label="item" :value="item" />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :xl="9" :lg="6" :md="24" :sm="24" :xs="24" class="shelves-filter-actions-col" style="margin-right: 20px;">
            <div class="shelves-filter-actions">
              <el-button type="primary" class="amber-action" @click="handleSearch">查询</el-button>
              <el-button @click="resetFilters">重置</el-button>
              <el-button type="primary" class="ocean-action" icon="el-icon-plus" @click="openDialog()">新增</el-button>
            </div>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <el-card shadow="never" class="shelves-table-card">
      <div class="shelves-table-wrap">
        <el-table
          :data="records"
          row-key="id"
          class="shelves-table"
          style="height: calc(100vh - 312px)"
          empty-text="暂无相关储藏柜信息"
        >
          <el-table-column prop="code" label="编号" min-width="110" show-overflow-tooltip />
          <el-table-column prop="name" label="储藏柜名称" min-width="170" show-overflow-tooltip />
          <el-table-column prop="shelfType" label="储藏柜类型" min-width="180" show-overflow-tooltip />
          <el-table-column prop="volume" label="储藏柜尺寸(m³)" min-width="170" show-overflow-tooltip />
          <el-table-column prop="functionType" label="功能类型" min-width="180" show-overflow-tooltip />
          <el-table-column prop="roomName" label="所属库房" min-width="190" show-overflow-tooltip />
          <el-table-column prop="collectionStats" label="层格数量" min-width="180" show-overflow-tooltip />
          <el-table-column prop="utilization" label="藏品容量预估" min-width="150" show-overflow-tooltip />

          <el-table-column label="操作" width="170" align="center">
            <template slot-scope="scope">
              <div class="table-actions">
                <el-button type="text" class="action-link" @click="openDialog(scope.row)">查看</el-button>
                <el-button type="text" class="action-link" @click="openDialog(scope.row)">修改</el-button>
                <el-button type="text" class="action-link action-link--danger" @click="removeRecord(scope.row.id)">删除</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="shelves-pagination">
        <el-pagination
          :current-page="currentPage"
          :page-size="pageSize"
          :page-sizes="pageSizes"
          :total="pageCount"
          background
          layout="total, prev, pager, next, sizes"
          @current-change="handleCurrentChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <el-dialog
      :visible.sync="dialogVisible"
      :title="editingId ? '修改' : '新增'"
      width="1600px"
      top="18px"
      :close-on-click-modal="false"
      class="shelves-modal"
      @closed="handleDialogClosed"
    >
      <div class="shelves-form">
        <div class="shelves-form__body">
          <el-form ref="shelvesForm" :model="form" :rules="formRules" label-width="130px" class="shelves-detail-form">
            <el-row :gutter="28">
              <el-col :span="24" style="margin-bottom: 10px;">
                <div class="shelves-code-row">
                  <el-form-item label="储藏柜编码" prop="codeSuffix" class="shelves-code-row__item">
                    <div class="shelves-code-input">
                      <span class="shelves-code-prefix">CCG</span>
                      <el-input v-model.trim="form.codeSuffix" />
                    </div>
                  </el-form-item>
                  <div class="shelves-helper">仅支持数字、字母组合，不允许重复，示例：01</div>
                </div>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="储藏柜名称" prop="name">
                  <el-input v-model.trim="form.name" placeholder="请输入储藏柜名称" />
                </el-form-item>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="储藏柜存放位置" prop="roomCode">
                  <el-row :gutter="12">
                    <el-col :span="10">
                      <el-select v-model="form.roomCode" clearable placeholder="所属库房" class="full-width">
                        <el-option v-for="room in roomOptions" :key="room.code" :label="room.displayName || room.name" :value="room.code" />
                      </el-select>
                    </el-col>
                    <el-col :span="14">
                      <el-input v-model.trim="form.locationDetail" placeholder="详细位置描述" />
                    </el-col>
                  </el-row>
                </el-form-item>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="储藏柜类型" prop="shelfType">
                  <el-select v-model="form.shelfType" clearable placeholder="请选择储藏柜类型" class="full-width">
                    <el-option v-for="item in shelfTypes" :key="item" :label="item" :value="item" />
                  </el-select>
                </el-form-item>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="储藏柜尺寸(m)">
                  <div class="volume-inputs">
                    <el-input-number
                      v-model="form.length"
                      :min="0"
                      :precision="2"
                      :controls="false"
                      class="volume-inputs__field"
                    />
                    <span class="measure-suffix">m</span>
                    <span class="volume-operator">x</span>
                    <el-input-number
                      v-model="form.width"
                      :min="0"
                      :precision="2"
                      :controls="false"
                      class="volume-inputs__field"
                    />
                    <span class="measure-suffix">m</span>
                    <span class="volume-operator">x</span>
                    <el-input-number
                      v-model="form.height"
                      :min="0"
                      :precision="2"
                      :controls="false"
                      class="volume-inputs__field"
                    />
                    <span class="measure-suffix">m</span>
                    <el-input :value="volumeText" placeholder="体积" disabled class="volume-inputs__field" />
                    <span class="volume-unit">m³(自动计算)</span>
                  </div>
                </el-form-item>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="储藏柜功能">
                  <el-select v-model="form.functionType" clearable placeholder="请选择储藏柜功能" class="full-width">
                    <el-option v-for="item in functionTypes" :key="item" :label="item" :value="item" />
                  </el-select>
                </el-form-item>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="控制内容">
                  <el-input v-model.trim="form.controlContent" placeholder="控制设备/环境要求，例如：恒温恒湿" />
                </el-form-item>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="层/格/列数">
                  <el-input v-model.trim="form.layers" />
                </el-form-item>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="藏品容量预估">
                  <el-input-number v-model="form.capacity" :min="0" :precision="0" :controls="false" class="full-width" />
                </el-form-item>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="储藏柜厂家">
                  <el-input v-model.trim="form.vendor" />
                </el-form-item>
              </el-col>

              <el-col :xl="12" :lg="12" :md="24">
                <el-form-item label="储藏柜型号">
                  <el-input v-model.trim="form.model" />
                </el-form-item>
              </el-col>

              <el-col :xl="8" :lg="8" :md="24">
                <el-form-item label="厂家电话">
                  <el-input v-model.trim="form.vendorPhone" />
                </el-form-item>
              </el-col>

              <el-col :xl="8" :lg="8" :md="24">
                <el-form-item label="现场联系人">
                  <el-input v-model.trim="form.contactPerson" />
                </el-form-item>
              </el-col>

              <el-col :xl="8" :lg="8" :md="24">
                <el-form-item label="联系人电话">
                  <el-input v-model.trim="form.contactPhone" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>

        <div class="shelves-form__footer">
          <el-button type="primary" class="amber-action" @click="saveRecord">保存</el-button>
          <el-button @click="closeDialog">取消</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  warehouseList,
  storageCabinetList,
  storageCabinetDetail,
  storageCabinetSave,
  storageCabinetUpdate,
  storageCabinetDelete
} from "@/api/yewu/sumapi";

const shelfTypes = [
  "固定层板文物货架",
  "抽屉式文物储藏货架",
  "密集架移动货架",
  "悬挂式移动货架"
];

const functionTypes = ["普通/无控制设备", "恒温恒湿", "通风防潮", "防尘密封"];

const createEmptyForm = () => ({
  codeSuffix: "",
  name: "",
  roomCode: "",
  locationDetail: "",
  shelfType: "",
  length: null,
  width: null,
  height: null,
  functionType: "",
  controlContent: "",
  layers: "",
  capacity: null,
  vendor: "",
  model: "",
  vendorPhone: "",
  contactPerson: "",
  contactPhone: ""
});

function toNumberOrNull(value) {
  return value === null || value === undefined || value === "" ? null : Number(value);
}

export default {
  name: "StorageShelfManagement",
  data() {
    return {
      roomOptions: [],
      shelfTypes,
      functionTypes,
      filters: {
        roomCode: "",
        shelfType: "",
        functionType: ""
      },
      records: [],
      dialogVisible: false,
      editingId: "",
      form: createEmptyForm(),
      pageSize: 10,
      pageSizes: [10, 20, 50],
      currentPage: 1,
      pageCount: 0,
      formRules: {
        codeSuffix: [{ required: true, message: "请填写储藏柜编码", trigger: "blur" }],
        name: [{ required: true, message: "请填写储藏柜名称", trigger: "blur" }],
        roomCode: [{ required: true, message: "请选择所属库房", trigger: "change" }],
        shelfType: [{ required: true, message: "请选择储藏柜类型", trigger: "change" }]
      }
    };
  },
  computed: {
    volumeText() {
      const { length, width, height } = this.form;
      if (length === null || width === null || height === null || length === "" || width === "" || height === "") {
        return "";
      }
      return (Number(length) * Number(width) * Number(height)).toFixed(2);
    }
  },
  mounted() {
    this.loadRoomOptions().finally(() => {
      this.listQuery();
    });
  },
  methods: {
    roomName(code) {
      const room = this.roomOptions.find((item) => String(item.code) === String(code));
      return room ? room.name : "";
    },
    loadRoomOptions() {
      return warehouseList({ pageNum: 1, pageSize: 1000 }).then((res) => {
        this.roomOptions = (res.rows || []).map((item) => ({
          code: item.id,
          name: item.name || "",
          displayName: [item.code, item.name].filter(Boolean).join(" - ")
        }));
      }).catch(() => {
        this.roomOptions = [];
      });
    },
    normalizeRecord(item) {
      const row = item || {};
      return {
        ...row,
        code: row.cabinetCode || "",
        name: row.cabinetName || "",
        roomCode: row.warehouseId,
        roomName: row.warehouseName || this.roomName(row.warehouseId),
        locationDetail: row.locationDesc || "",
        shelfType: row.cabinetType || "",
        controlContent: row.controlDesc || "",
        layers: row.layerGridCount || "",
        capacity: row.estimatedCollectionCount,
        vendor: row.manufacturer || "",
        vendorPhone: row.manufacturerPhone || "",
        contactPerson: row.manufacturerContact || "",
        collectionStats: row.layerGridCount || "--",
        utilization: row.estimatedCollectionCount === null || row.estimatedCollectionCount === undefined ? "--" : row.estimatedCollectionCount
      };
    },
    fullCode(suffix) {
      return suffix ? `CCG${String(suffix).trim()}` : "";
    },
    listQuery() {
      const data = {
        pageNum: this.currentPage,
        pageSize: this.pageSize,
        warehouseId: this.filters.roomCode || undefined,
        cabinetType: this.filters.shelfType || undefined,
        functionType: this.filters.functionType || undefined
      };
      storageCabinetList(data).then((res) => {
        this.records = (res.rows || []).map((item) => this.normalizeRecord(item));
        this.pageCount = res.total || 0;
      });
    },
    handleSearch() {
      this.currentPage = 1;
      this.listQuery();
    },
    resetFilters() {
      this.filters = {
        roomCode: "",
        shelfType: "",
        functionType: ""
      };
      this.currentPage = 1;
      this.listQuery();
    },
    handleCurrentChange(page) {
      this.currentPage = page;
      this.listQuery();
    },
    handleSizeChange(size) {
      this.pageSize = size;
      this.currentPage = 1;
      this.listQuery();
    },
    fetchDetail(id) {
      return storageCabinetDetail({ id }).then((res) => {
        const detail = this.normalizeRecord(res.data || {});
        const code = String(detail.code || "");
        this.editingId = detail.id || id;
        this.form = {
          codeSuffix: code.replace(/^CCG/i, ""),
          name: detail.name || "",
          roomCode: detail.roomCode || "",
          locationDetail: detail.locationDetail || "",
          shelfType: detail.shelfType || "",
          length: toNumberOrNull(detail.length),
          width: toNumberOrNull(detail.width),
          height: toNumberOrNull(detail.height),
          functionType: detail.functionType || "",
          controlContent: detail.controlContent || "",
          layers: detail.layers || "",
          capacity: toNumberOrNull(detail.capacity),
          vendor: detail.vendor || "",
          model: detail.model || "",
          vendorPhone: detail.vendorPhone || "",
          contactPerson: detail.contactPerson || "",
          contactPhone: detail.contactPhone || ""
        };
        this.dialogVisible = true;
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
      this.$nextTick(() => {
        if (this.$refs.shelvesForm) {
          this.$refs.shelvesForm.clearValidate();
        }
      });
    },
    closeDialog() {
      this.dialogVisible = false;
    },
    handleDialogClosed() {
      this.editingId = "";
      this.form = createEmptyForm();
      if (this.$refs.shelvesForm) {
        this.$refs.shelvesForm.clearValidate();
      }
    },
    async validateForm() {
      const valid = await new Promise((resolve) => {
        if (!this.$refs.shelvesForm) {
          resolve(true);
          return;
        }
        this.$refs.shelvesForm.validate((result) => resolve(result));
      });
      if (!valid) {
        return false;
      }
      const code = this.fullCode(this.form.codeSuffix);
      if (this.records.some((item) => item.id !== this.editingId && item.code === code)) {
        this.$message.error("储藏柜编码不允许重复");
        return false;
      }
      return true;
    },
    async saveRecord() {
      const valid = await this.validateForm();
      if (!valid) {
        return;
      }

      const currentRoom = this.roomOptions.find((item) => String(item.code) === String(this.form.roomCode));

      const payload = {
        cabinetCode: this.fullCode(this.form.codeSuffix),
        cabinetName: this.form.name,
        warehouseId: this.form.roomCode || null,
        warehouseName: currentRoom ? currentRoom.name : "",
        locationDesc: this.form.locationDetail || "",
        cabinetType: this.form.shelfType,
        volume: this.volumeText ? Number(this.volumeText) : null,
        functionType: this.form.functionType || "普通/无控制设备",
        length: toNumberOrNull(this.form.length),
        width: toNumberOrNull(this.form.width),
        height: toNumberOrNull(this.form.height),
        controlDesc: this.form.controlContent || "",
        layerGridCount: this.form.layers || "",
        estimatedCollectionCount: toNumberOrNull(this.form.capacity),
        manufacturer: this.form.vendor || "",
        model: this.form.model || "",
        manufacturerPhone: this.form.vendorPhone || "",
        manufacturerContact: this.form.contactPerson || "",
        contactPhone: this.form.contactPhone || ""
      };

      const request = this.editingId
        ? storageCabinetUpdate({ ...payload, id: this.editingId })
        : storageCabinetSave(payload);

      request.then(() => {
        this.$message.success(this.editingId ? "储藏柜信息已修改" : "储藏柜信息已新增");
        this.dialogVisible = false;
        this.listQuery();
      });
    },
    removeRecord(id) {
      this.$confirm("是否确认删除当前储藏柜?", "提示", {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => storageCabinetDelete({ id }))
        .then(() => {
          this.$message.success("删除成功");
          this.listQuery();
        })
        .catch(() => {});
    }
  }
};
</script>

<style scoped>
.shelves-page {
  min-height: 100%;
  padding: 20px 16px;
  background: #edf3fb;
}

.shelves-filter-card,
.shelves-table-card {
  margin-bottom: 12px;
  border: 1px solid #d9e1ec;
  border-radius: 10px;
  background: #ffffff;
}

.shelves-filter-card :deep(.el-card__body),
.shelves-table-card :deep(.el-card__body) {
  padding: 12px 14px;
}

.shelves-filter-form :deep(.el-form-item) {
  margin-bottom: 0;
}

.shelves-filter-form :deep(.el-form-item__label) {
  color: #17365d;
  font-weight: 600;
}

.shelves-filter-row {
  flex-wrap: nowrap;
  align-items: center;
}

.shelves-filter-actions-col {
  margin-left: auto;
}

.shelves-filter-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
  height: 40px;
}

.full-width {
  width: 100%;
}

.amber-action {
  background: #f0a84a;
  border-color: #f0a84a;
  color: #fff;
}

.amber-action:hover,
.amber-action:focus {
  background: #da8e1d;
  border-color: #da8e1d;
  color: #fff;
}

.ocean-action {
  background: #4c9dff;
  border-color: #4c9dff;
  color: #fff;
}

.ocean-action:hover,
.ocean-action:focus {
  background: #2f87ff;
  border-color: #2f87ff;
  color: #fff;
}

.shelves-table-wrap {
  overflow-x: auto;
}

.shelves-table :deep(.el-table__header-wrapper th) {
  background: #f6f9fe;
  color: #395374;
  font-weight: 700;
}

.shelves-table :deep(.el-table td),
.shelves-table :deep(.el-table th) {
  padding: 10px 0;
}

.shelves-table :deep(.el-table::before) {
  background: #dfe7f2;
}

.table-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.action-link {
  color: #31445e;
}

.action-link--danger {
  color: #f56c6c;
}

.shelves-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 14px;
}

.shelves-form {
  display: flex;
  flex-direction: column;
  max-height: 78vh;
}

.shelves-form__body {
  flex: 1;
  overflow-y: auto;
  padding: 8px 8px 0;
}

.shelves-detail-form :deep(.el-form-item) {
  margin-bottom: 18px;
}

.shelves-detail-form :deep(.el-form-item__label) {
  color: #4d5d73;
  white-space: nowrap;
}

.shelves-detail-form :deep(.el-input__inner),
.shelves-detail-form :deep(.el-select .el-input__inner),
.shelves-detail-form :deep(.el-input-number),
.shelves-detail-form :deep(.el-input-number .el-input__inner) {
  height: 36px;
  line-height: 36px;
}

.shelves-code-row {
  display: grid;
  grid-template-columns: 560px minmax(0, 1fr);
  align-items: center;
  gap: 20px;
}

.shelves-code-row__item {
  margin-bottom: 0 !important;
}

.shelves-code-input {
  display: grid;
  grid-template-columns: 68px minmax(0, 1fr);
}

.shelves-code-prefix {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  border: 1px solid #d9dee8;
  border-right: 0;
  border-radius: 6px 0 0 6px;
  background: #f7f9fc;
  color: #748399;
  font-weight: 700;
}

.shelves-code-input :deep(.el-input__inner) {
  border-radius: 0 6px 6px 0;
}

.shelves-helper {
  color: #97a1b1;
  font-size: 13px;
  line-height: 1.6;
}

.volume-inputs {
  display: grid;
  grid-template-columns: 100px 18px 16px 100px 18px 16px 100px 18px 100px auto;
  align-items: center;
  gap: 8px;
}

.volume-inputs__field {
  width: 100%;
}

.measure-suffix,
.volume-operator,
.volume-unit {
  color: #7d8a9f;
  font-size: 13px;
}

.shelves-form__footer {
  display: flex;
  justify-content: center;
  gap: 14px;
  padding: 20px 0 8px;
  border-top: 1px solid #eef2f7;
  margin-top: 14px;
}

.shelves-modal :deep(.el-dialog) {
  border-radius: 12px;
  overflow: hidden;
}

.shelves-modal :deep(.el-dialog__header) {
  padding: 18px 22px 14px;
  border-bottom: 1px solid #eef2f7;
}

.shelves-modal :deep(.el-dialog__body) {
  padding: 18px 20px 20px;
}

@media (max-width: 1540px) {
  .shelves-filter-row {
    flex-wrap: wrap;
  }

  .shelves-filter-actions-col {
    margin-left: 0;
  }

  .shelves-filter-actions {
    justify-content: flex-start;
    margin-top: 4px;
  }

  .shelves-code-row {
    grid-template-columns: minmax(0, 1fr);
  }

  .volume-inputs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 992px) {
  .shelves-page {
    padding: 16px 10px;
  }

  .volume-inputs {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
