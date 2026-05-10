<template>
  <div class="archive-page">

    <!-- 筛选栏 -->
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" inline class="filter-form">
        <!-- <el-form-item label="">
          <el-button size="small" @click="resetFilters">查看</el-button>
        </el-form-item> -->
        <el-form-item label="单号">
          <el-input v-model="filters.requestNo" placeholder="请输入关键字" size="small" style="width:180px" clearable />
        </el-form-item>
        <el-form-item label="馆内/外调用">
          <el-select v-model="filters.callType" placeholder="请选择" size="small" style="width:130px" clearable>
            <el-option label="馆内" value="馆内" />
            <el-option label="馆外" value="馆外" />
          </el-select>
        </el-form-item>
        <el-form-item label="年代">
          <el-select v-model="filters.year" placeholder="请选择" size="small" style="width:120px" clearable>
            <el-option v-for="y in yearOptions" :key="y" :label="y" :value="y" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="small" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据表格 -->
    <el-card shadow="never" class="table-card">
      <el-table :data="pagedRecords"  highlight-current-row row-key="requestNo" class="archive-table"
        header-row-class-name="table-header-row" @row-click="handleRowClick" style="cursor:pointer">
        <el-table-column type="index" label="序" width="50" align="center" />
        <el-table-column prop="requestNo" label="申请编号" min-width="180">
          <template slot-scope="{ row }">
            <span class="link-text" @click.stop="openDetail(row)">{{ row.requestNo }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="unitName" label="申请单位" min-width="130" />
        <el-table-column prop="department" label="申请部门" width="90" align="center" />
        <el-table-column prop="applicant" label="申请人" width="80" align="center" />
        <el-table-column prop="callType" label="馆内/外" width="75" align="center" />
        <el-table-column prop="reason" label="调用事由" min-width="260" show-overflow-tooltip />
        <el-table-column prop="manager" label="图像数据管理员" width="120" align="center" />
        <el-table-column prop="expectedAt" label="预计办理调用手续时间" width="150" align="center" />
      </el-table>

      <!-- 分页 -->
      <div class="pagination-bar">
        <el-pagination :current-page="currentPage" :page-size="pageSize" :page-sizes="[20, 50, 100]"
          :total="filteredRecords.length" layout="sizes, total, prev, pager, next, jumper"
          @size-change="handleSizeChange" @current-change="handlePageChange" />
      </div>
    </el-card>

    <!-- 详情弹框 -->
    <el-dialog title="查看" :visible.sync="dialogVisible" width="1200px" top="4vh" :close-on-click-modal="false"
      append-to-body class="detail-dialog">
      <div v-if="currentRecord" class="detail-content">
        <!-- 基本信息 -->
        <el-form :model="currentRecord" label-width="90px" class="detail-form" size="small">
          <el-row :gutter="16">
            <el-col :span="6">
              <el-form-item label="调用单号">
                <el-input :value="currentRecord.requestNo" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="调用单位">
                <el-input :value="currentRecord.unitName" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="调用部门">
                <el-input :value="currentRecord.department" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="申请人">
                <el-input :value="currentRecord.applicant" disabled />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="16">
            <el-col :span="24">
              <el-form-item label="调用事由">
                <el-input :value="currentRecord.reason" disabled type="textarea" :rows="2" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>

        <!-- 审批流程节点 -->
        <div class="approval-section">
          <div v-for="(node, idx) in approvalNodes" :key="idx" class="approval-row">
            <el-form label-width="90px" class="detail-form" size="small" inline>
              <el-form-item :label="'流程节点'">
                <el-input :value="node.nodeName" disabled style="width:100px" />
              </el-form-item>
              <el-form-item label="审批人">
                <el-input :value="node.approver" disabled style="width:80px" />
              </el-form-item>
              <el-form-item label="审批状态">
                <el-select :value="node.status" disabled style="width:110px">
                  <el-option label="拟同意" value="拟同意" />
                  <el-option label="同意" value="同意" />
                  <el-option label="不同意" value="不同意" />
                </el-select>
              </el-form-item>
              <el-form-item label="审批意见">
                <el-input :value="node.opinion" disabled style="width:180px" />
              </el-form-item>
              <el-form-item label="审批时间">
                <el-date-picker :value="node.time" type="date" disabled style="width:130px" placeholder="" />
              </el-form-item>
            </el-form>
          </div>
        </div>

        <!-- 图像数据管理员 & 拟定调用时间 -->
        <el-form label-width="120px" class="detail-form" size="small" style="margin-top:6px">
          <el-row :gutter="16">
            <el-col :span="8">
              <el-form-item label="图像数据管理员">
                <el-input :value="currentRecord.manager" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="拟定调用时间">
                <el-input :value="currentRecord.expectedAt" disabled />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>

        <!-- 藏品明细表 -->
        <div class="detail-block-title">藏品明细</div>
        <el-table :data="currentRecord.items || []" border size="small" class="detail-table">
          <el-table-column type="index" label="序" width="50" align="center" />
          <el-table-column prop="name" label="藏品名称" min-width="200" />
          <el-table-column prop="creationYear" label="创作年代" width="100" />
          <el-table-column prop="size" label="尺寸" min-width="260" />
          <el-table-column prop="actualCount" label="实际数量" width="80" align="center" />
          <el-table-column prop="registerNo" label="藏品登记号" width="110" align="center" />
          <el-table-column prop="form" label="形态形制" width="90" align="center" />
          <el-table-column prop="storageStatus" label="库存状态" width="90" align="center" />
          <el-table-column label="图片" width="100" align="center">
            <template slot="header">
              图片 <el-checkbox checked disabled />
            </template>
            <template slot-scope="{ row }">
              <div v-if="row.thumbTone" :class="['thumb-box', 'thumb-box--' + row.thumbTone]"></div>
            </template>
          </el-table-column>
        </el-table>

        <!-- 附件表 -->
        <div class="detail-block-title" style="margin-top:12px">附件材料</div>
        <el-table :data="currentRecord.attachments || []" border size="small" class="detail-table">
          <el-table-column type="index" label="序" width="50" align="center" />
          <el-table-column prop="typeName" label="类型说明" min-width="160" />
          <el-table-column prop="fileName" label="文件名称" min-width="280" />
          <el-table-column prop="ext" label="后缀名" width="90" align="center" />
          <el-table-column prop="size" label="大小" width="90" align="center" />
          <el-table-column label="操作" width="120" align="center">
            <template>
              <el-button type="text" size="mini" icon="el-icon-download" />
              <el-button type="text" size="mini" icon="el-icon-view" />
            </template>
          </el-table-column>
        </el-table>
      </div>

      <span slot="footer">
        <el-button size="small" @click="dialogVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="dialogVisible = false">确定</el-button>
      </span>
    </el-dialog>

  </div>
</template>

<script>
const mockRecords = [
  {
    requestNo: "ZJMSGTX20251215001",
    unitName: "浙江美术馆",
    department: "典藏部",
    applicant: "蔡荣",
    callType: "馆内",
    reason: "该词诞辰130周年，其家属捐赠橄榄出版纪念画集中需调用",
    manager: "杨鉴",
    expectedAt: "2026-01-08",
    year: "2025",
    items: [
      { name: "沈定庵行书王羲之兰亭序", creationYear: "2011XXXX", size: "画心：长，33厘米；宽，245厘米 外边：长，39厘米；宽，783厘米", actualCount: 1, registerNo: "5351", form: "长卷", storageStatus: "在库", thumbTone: "gold" },
      { name: "沈定庵书书'墨华'并录墨华亭额题跋", creationYear: "2011XXXX", size: "画心：长，35厘米，宽，138厘米 外边：长，53厘米；宽，158厘米", actualCount: 1, registerNo: "5352", form: "镜片", storageStatus: "申请中", thumbTone: "jade" }
    ],
    attachments: [
      { typeName: "高清图像调用·合约", fileName: "福建福江出版社未署相图片申请函", ext: "pdf", size: "427kb" }
    ]
  },
  {
    requestNo: "ZJMSGTX20250722001",
    unitName: "福建福江出版社有...",
    department: "典藏部",
    applicant: "张黛儿",
    callType: "馆外",
    reason: "庆祝中国人民抗日战争胜利80周年出版抗战期间福建木刻版画作品及相关史料的《零夜破...",
    manager: "杨鉴",
    expectedAt: "2025-09-17",
    year: "2025",
    items: [],
    attachments: []
  },
  {
    requestNo: "ZJMSGTX20250702001",
    unitName: "辽宁省博物馆",
    department: "典藏部",
    applicant: "张黛儿",
    callType: "馆外",
    reason: "穿越浓水海洋——旅美华人艺术来张书旅绘画作品展'调用15M左右中图",
    manager: "杨鉴",
    expectedAt: "2025-09-17",
    year: "2025",
    items: [],
    attachments: []
  },
  {
    requestNo: "ZJMSGTX20250624001",
    unitName: "浙江美术馆",
    department: "典藏部",
    applicant: "蔡荣",
    callType: "馆内",
    reason: "编辑沈定庵徐生翁展览导览手册用",
    manager: "杨鉴",
    expectedAt: "2025-06-30",
    year: "2025",
    items: [
      { name: "沈定庵行书王羲之兰亭序", creationYear: "2011XXXX", size: "画心：长，33厘米；宽，245厘米 外边：长，39厘米；宽，783厘米", actualCount: 1, registerNo: "5351", form: "长卷", storageStatus: "在库", thumbTone: "forest" },
      { name: "沈定庵书书'墨华'并录墨华亭额题跋", creationYear: "2011XXXX", size: "画心：长，35厘米，宽，138厘米 外边：长，53厘米；宽，158厘米", actualCount: 1, registerNo: "5352", form: "镜片", storageStatus: "申请中", thumbTone: "rose" }
    ],
    attachments: [
      { typeName: "高清图像调用·合约", fileName: "福建福江出版社未署相图片申请函", ext: "pdf", size: "427kb" }
    ]
  },
  {
    requestNo: "ZJMSGTX20250623001",
    unitName: "浙江美术馆",
    department: "典藏部",
    applicant: "罗骁亮",
    callType: "馆内",
    reason: "百年雕塑作品集",
    manager: "张黛儿",
    expectedAt: "2025-06-28",
    year: "2025",
    items: [],
    attachments: []
  },
  {
    requestNo: "ZJMSGTX20250616002",
    unitName: "何香凝美术馆",
    department: "典藏部",
    applicant: "张黛儿",
    callType: "馆外",
    reason: "'来自人民的艺术——纪念抗日战争胜利80周年木刻版画、漫画等专题展'展览配套出书和宣",
    manager: "杨鉴",
    expectedAt: "2025-07-07",
    year: "2025",
    items: [],
    attachments: []
  },
  {
    requestNo: "ZJMSGTX20250425004",
    unitName: "中国美术学院中国...",
    department: "典藏部",
    applicant: "张黛儿",
    callType: "馆外",
    reason: "'中国动画的学脉与精神研究展'展览需要",
    manager: "杨鉴",
    expectedAt: "2025-05-13",
    year: "2025",
    items: [],
    attachments: []
  },
  {
    requestNo: "ZJMSGTX20250425003",
    unitName: "中共杭州市富阳区...",
    department: "典藏部",
    applicant: "张黛儿",
    callType: "馆外",
    reason: "为推进海峡两岸交流基地——费公望路是能建设提升，富阳区策划'公望两岸交流馆'展陈设...",
    manager: "杨鉴",
    expectedAt: "2025-05-13",
    year: "2025",
    items: [],
    attachments: []
  },
  {
    requestNo: "ZJMSGTX20240911001",
    unitName: "温州大典研究院藏...",
    department: "典藏部",
    applicant: "吴创锋",
    callType: "馆外",
    reason: "《》温州大典》编辑",
    manager: "杨鉴",
    expectedAt: "2024-09-27",
    year: "2024",
    items: [],
    attachments: []
  },
  {
    requestNo: "ZJMSGTX20240516001",
    unitName: "浙江美术馆",
    department: "典藏部",
    applicant: "吴创锋",
    callType: "馆内",
    reason: "茶月书展览",
    manager: "杨鉴",
    expectedAt: "2024-05-28",
    year: "2024",
    items: [],
    attachments: []
  },
  {
    requestNo: "ZJMSGTX20240429001",
    unitName: "浙江美术馆",
    department: "典藏部",
    applicant: "吴创锋",
    callType: "馆内",
    reason: "冯远候展览创作",
    manager: "张黛儿",
    expectedAt: "2024-04-29",
    year: "2024",
    items: [],
    attachments: []
  },
  {
    requestNo: "ZJMSGTX20240426001",
    unitName: "浙江美术馆",
    department: "典藏部",
    applicant: "蔡荣",
    callType: "馆内",
    reason: "主席潘家华主合签批理主席资料，中落调用",
    manager: "杨鉴",
    expectedAt: "2025-08-15",
    year: "2024",
    items: [],
    attachments: []
  },
  {
    requestNo: "ZJMSGTX20240304001",
    unitName: "浙江美术馆",
    department: "典藏部",
    applicant: "吴创锋",
    callType: "馆内",
    reason: "制作书展展画册",
    manager: "杨鉴",
    expectedAt: "2024-03-22",
    year: "2024",
    items: [],
    attachments: []
  },
  {
    requestNo: "ZJMSGTX20231225001",
    unitName: "浙江人美出版社",
    department: "典藏部",
    applicant: "吴创锋",
    callType: "馆外",
    reason: "制作书展展画册",
    manager: "杨鉴",
    expectedAt: "2023-12-26",
    year: "2023",
    items: [],
    attachments: []
  }
];

const approvalNodesTemplate = [
  { nodeName: "典藏部意见", approver: "刘颖", status: "拟同意", opinion: "拟同意，请领导审定", time: "20250625" },
  { nodeName: "典藏部分管领导审批", approver: "杜群", status: "拟同意", opinion: "拟同意", time: "20250626" },
  { nodeName: "馆长审批", approver: "应全飞", status: "同意", opinion: "同意", time: "20250630" }
];

export default {
  name: "ImageCallArchive",
  data() {
    return {
      filters: {
        requestNo: "",
        callType: "",
        year: ""
      },
      currentPage: 1,
      pageSize: 20,
      dialogVisible: false,
      currentRecord: null,
      approvalNodes: approvalNodesTemplate,
      tableData: mockRecords
    };
  },
  computed: {
    yearOptions() {
      const years = [...new Set(mockRecords.map((r) => r.year))].sort((a, b) => b - a);
      return years;
    },
    filteredRecords() {
      return this.tableData.filter((item) => {
        return (
          (!this.filters.requestNo ||
            [
              item.requestNo,
              item.unitName,
              item.department,
              item.applicant,
              item.manager,
              item.reason
            ].some((field) => String(field || "").includes(this.filters.requestNo))) &&
          (!this.filters.callType || item.callType === this.filters.callType) &&
          (!this.filters.year || item.year === this.filters.year)
        );
      });
    },
    pagedRecords() {
      const start = (this.currentPage - 1) * this.pageSize;
      return this.filteredRecords.slice(start, start + this.pageSize);
    }
  },
  methods: {
    handleSearch() {
      this.currentPage = 1;
    },
    resetFilters() {
      this.filters = { requestNo: "", callType: "", year: "" };
      this.currentPage = 1;
    },
    handlePageChange(page) {
      this.currentPage = page;
    },
    handleSizeChange(size) {
      this.pageSize = size;
      this.currentPage = 1;
    },
    handleRowClick(row) {
      this.openDetail(row);
    },
    openDetail(row) {
      this.currentRecord = row;
      this.dialogVisible = true;
    }
  }
};
</script>

<style scoped>
.archive-page {
  padding: 16px;
  background: #eef4fb;
  min-height: 100%;
}

.filter-card {
  margin-bottom: 14px;
  border: 1px solid #dbe7f6;
  border-radius: 8px;
}

.filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
}

.filter-form ::v-deep .el-form-item {
  margin-bottom: 0;
  margin-right: 12px;
}

.table-card {
  border: 1px solid #dbe7f6;
  border-radius: 8px;
}

.archive-table {
  width: 100%;
}

.archive-table ::v-deep .table-header-row th {
  background: #eef5ff;
  color: #466488;
  font-weight: 600;
  font-size: 13px;
}

.archive-table ::v-deep td,
.archive-table ::v-deep th {
  padding: 9px 0;
}

.archive-table ::v-deep .el-table__row {
  cursor: pointer;
}

.archive-table ::v-deep .el-table__row:hover td {
  background: #f0f7ff !important;
}

.archive-table ::v-deep .current-row td {
  background: #e6f0ff !important;
  color: #1c5bcc;
}

.link-text {
  color: #1c5bcc;
  cursor: pointer;
  text-decoration: none;
}

.link-text:hover {
  text-decoration: underline;
}

.pagination-bar {
  display: flex;
  justify-content: flex-end;
  padding: 12px 0 2px;
}

/* Detail Dialog */
.detail-dialog ::v-deep .el-dialog__body {
  padding: 12px 20px 8px;
  max-height: 82vh;
  overflow-y: auto;
}

.detail-form {
  margin-bottom: 4px;
}

.detail-form ::v-deep .el-form-item {
  margin-bottom: 10px;
}

.detail-form ::v-deep .el-input__inner,
.detail-form ::v-deep .el-textarea__inner {
  border-color: #d7e3f3;
  background: #fbfdff;
  color: #23395d;
  font-size: 13px;
}

.approval-section {
  border: 1px solid #e4eaf5;
  border-radius: 6px;
  padding: 8px 12px 0;
  background: #f8fbff;
  margin-bottom: 10px;
}

.approval-row {
  border-bottom: 1px dashed #dbe7f6;
  padding-bottom: 2px;
}

.approval-row:last-child {
  border-bottom: none;
}

.detail-block-title {
  font-size: 13px;
  font-weight: 700;
  color: #16396a;
  margin-bottom: 8px;
  padding-left: 8px;
  border-left: 3px solid #3a84ff;
}

.detail-table {
  font-size: 12px;
}

.detail-table ::v-deep th {
  background: #eef5ff;
  color: #466488;
  font-weight: 600;
}

.thumb-box {
  width: 60px;
  height: 44px;
  border-radius: 4px;
  margin: 0 auto;
}

.thumb-box--forest {
  background: #c8e6c9;
}

.thumb-box--jade {
  background: #b2dfdb;
}

.thumb-box--rose {
  background: #f8bbd0;
}

.thumb-box--gold {
  background: #fff9c4;
}

.thumb-box--ink {
  background: #cfd8dc;
}
</style>
