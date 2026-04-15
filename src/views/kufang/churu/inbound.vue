<template>
    <div class="storage-page">

        <el-card shadow="never" class="list-card">
            <div class="toolbar">
                <div class="toolbar-left">
                    <el-button size="small" @click="handleAction('create')">新增</el-button>
                    <el-button size="small" @click="handleAction('view')">查看</el-button>
                    <el-button size="small" @click="handleAction('edit')">修改</el-button>
                    <el-button size="small" @click="handleAction('delete')">删除</el-button>
                </div>
                <div class="toolbar-right">
                    <el-form :inline="true" :model="filters" size="small" class="inline-filter-form">
                        <el-form-item label="类型">
                            <el-select v-model="filters.type" placeholder="请选择" style="width: 150px" clearable>
                                <el-option label="调用" value="调用" />
                                <el-option label="修复" value="修复" />
                            </el-select>
                        </el-form-item>
                        <el-form-item>
                            <el-button type="primary" @click="onSearch">查询</el-button>
                        </el-form-item>
                    </el-form>
                </div>
            </div>

            <el-table :data="pagedRows"  size="small" class="storage-table"
                @selection-change="handleSelectionChange" height="calc(100vh - 240px)">
                <el-table-column type="selection" width="45" align="center" fixed="left" />
                <el-table-column type="index" label="序" width="50" align="center" fixed="left" />
                <el-table-column prop="number" label="入库单号" min-width="170" fixed="left" />
                <el-table-column prop="type" label="类型" width="70" align="center" />
                <el-table-column prop="transferOrg" label="移交单位" min-width="120" />
                <el-table-column prop="transferPerson" label="移交人" width="100" />
                <el-table-column prop="receiveOrg" label="接收单位" min-width="120" />
                <el-table-column prop="receivePerson" label="接收人" width="100" />
                <el-table-column prop="reason" label="入库原因" min-width="260" show-overflow-tooltip />
                <el-table-column prop="manager" label="库房管理员" width="100" align="center" />
                <el-table-column prop="inDate" label="入库时间" width="110" align="center" />
                <el-table-column prop="remark" label="备注" min-width="200" show-overflow-tooltip />
                <el-table-column prop="status" label="状态" width="80" align="center" fixed="right" />
            </el-table>

            <div class="pagination-bar">
                <el-pagination background layout="sizes, total, prev, pager, next, jumper"
                    :current-page="pagination.page" :page-size="pagination.pageSize" :page-sizes="[20, 50, 100]"
                    :total="filteredRows.length" @size-change="handleSizeChange" @current-change="handlePageChange" />
            </div>
        </el-card>

        <!-- 主表单弹框: 入库申请 (Image 2) -->
        <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="1300px" top="4vh"
            :close-on-click-modal="false" class="apply-dialog parent-dialog">
            <div class="dialog-content">
                <div class="dialog-top-actions" v-if="dialogMode !== 'view'">
                    <el-button type="primary" plain size="small" @click="callDialogVisible = true">调用入库</el-button>
                    <el-button type="primary" plain size="small"
                        @click="restorationDialogVisible = true">修复入库</el-button>
                </div>

                <el-form :model="dialogForm" label-width="100px" size="small" class="detail-form">
                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="入库单号">
                                <el-input v-model="dialogForm.number" placeholder="系统自动生成" disabled />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="移交单位">
                                <el-input v-model="dialogForm.transferOrg" placeholder="请输入移交单位" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="移交人">
                                <el-input v-model="dialogForm.transferPerson" placeholder="请输入移交人" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="接收部门">
                                <el-input v-model="dialogForm.receiveDept" placeholder="请输入接收部门" />
                            </el-form-item>
                        </el-col>
                    </el-row>
                    <el-row :gutter="24">
                        <el-col :span="6">
                            <el-form-item label="接收人">
                                <el-input v-model="dialogForm.receivePerson" placeholder="请输入接收人" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="6">
                            <el-form-item label="入库时间">
                                <el-date-picker v-model="dialogForm.inDate" type="date" placeholder="请选择入库时间"
                                    style="width: 100%" />
                            </el-form-item>
                        </el-col>
                    </el-row>
                    <el-row :gutter="24">
                        <el-col :span="24">
                            <el-form-item label="入库原因">
                                <el-input v-model="dialogForm.reason" placeholder="请输入入库原因" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="24">
                            <el-form-item label="备注">
                                <el-input v-model="dialogForm.remark" placeholder="请输入备注" />
                            </el-form-item>
                        </el-col>
                    </el-row>
                </el-form>

                <div class="sub-table-header-block">入库单明细</div>
                <el-table :data="dialogDetails"  size="small" class="detail-table" empty-text="暂无数据"
                    max-height="250">
                    <el-table-column type="selection" width="45" align="center" />
                    <el-table-column type="index" label="序" width="50" align="center" />
                    <el-table-column prop="name" label="藏品名称" min-width="150" />
                    <el-table-column prop="year" label="创作年代" width="100" />
                    <el-table-column prop="size" label="尺寸" min-width="120" />
                    <el-table-column prop="quantity" label="实际数量" width="80" align="center" />
                    <el-table-column prop="code" label="藏品登记号" width="100" />
                    <el-table-column prop="form" label="形态形制" width="90" />
                    <el-table-column label="图片" width="80" align="center">
                        <template slot="header">图片 <el-checkbox checked disabled /></template>
                        <template slot-scope="{ row }">
                            <div v-if="row.hasImg" class="mock-img-box"></div>
                        </template>
                    </el-table-column>
                    <el-table-column prop="statusNote" label="现状备注" min-width="100" />
                    <el-table-column prop="storageArea" label="库存区域" min-width="100" />
                </el-table>

                <div class="sub-table-toolbar upload-toolbar">
                    <el-button size="mini" type="primary" plain icon="el-icon-printer">打印藏品入库交接表</el-button>
                    <el-button size="mini" type="primary" plain icon="el-icon-upload2">上传藏品入库交接表</el-button>
                </div>
                <el-table :data="[]"  size="small" empty-text="暂无数据">
                    <el-table-column type="index" label="序" width="50" align="center" />
                    <el-table-column prop="type" label="类型说明" width="120" />
                    <el-table-column prop="name" label="文件名称" min-width="200" />
                    <el-table-column prop="ext" label="后缀名" width="80" align="center" />
                    <el-table-column prop="size" label="大小" width="80" align="center" />
                    <el-table-column prop="note" label="备注" min-width="100" />
                    <el-table-column label="操作" width="80" align="center" />
                </el-table>

                <div class="sub-table-toolbar upload-toolbar mt-16">
                    <el-button size="mini" type="primary" plain icon="el-icon-printer">打印藏品交接现状描述表</el-button>
                    <el-button size="mini" type="primary" plain icon="el-icon-upload2">上传藏品交接现状描述表</el-button>
                </div>
                <el-table :data="[]"  size="small" empty-text="暂无数据">
                    <el-table-column type="index" label="序" width="50" align="center" />
                    <el-table-column prop="type" label="类型说明" width="120" />
                    <el-table-column prop="name" label="文件名称" min-width="200" />
                    <el-table-column prop="ext" label="后缀名" width="80" align="center" />
                    <el-table-column prop="size" label="大小" width="80" align="center" />
                    <el-table-column prop="note" label="备注" min-width="100" />
                    <el-table-column label="操作" width="80" align="center" />
                </el-table>
            </div>

            <div slot="footer" class="dialog-footer">
                <el-button size="small" @click="dialogVisible = false">取消</el-button>
                <el-button v-if="dialogMode !== 'view'" type="primary" size="small" @click="handleSave">保存</el-button>
            </div>
        </el-dialog>

        <!-- 弹框: 藏品调用入库单 (Image 3) -->
        <el-dialog title="藏品调用入库单" :visible.sync="callDialogVisible" width="1200px" append-to-body
            class="nested-dialog">
            <div class="nested-dialog-filters">
                <el-input placeholder="请输入关键字" size="small" style="width: 150px">
                    <template slot="prepend">单号</template>
                </el-input>
                <div class="filter-group">
                    <span class="filter-label">调用单</span>
                    <el-select value="本人" placeholder="请选择" size="small" style="width: 100px"></el-select>
                </div>
                <div class="filter-group">
                    <span class="filter-label">馆内/外调用</span>
                    <el-select value="" placeholder="请选择" size="small" style="width: 100px"></el-select>
                </div>
                <el-input placeholder="请输入关键字" size="small" style="width: 150px">
                    <template slot="prepend">调用人</template>
                </el-input>
                <el-button type="primary" size="small" plain>查询</el-button>
            </div>
            <el-table :data="mockCallMaster"  size="small" highlight-current-row style="margin-bottom:10px"
                @current-change="val => callMasterSelected = val">
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="number" label="出库单号" width="150" />
                <el-table-column prop="type" label="类型" width="70" />
                <el-table-column prop="transferOrg" label="移交单位" width="100" />
                <el-table-column prop="transferDept" label="移交部门" width="100" />
                <el-table-column prop="transferPerson" label="移交人" width="80" />
                <el-table-column prop="receiveOrg" label="接收单位" width="100" />
                <el-table-column prop="receivePerson" label="接收人" width="80" />
                <el-table-column prop="reason" label="出库原因" min-width="120" show-overflow-tooltip />
                <el-table-column prop="outDate" label="出库时间" width="100" />
                <el-table-column prop="inDate" label="预计入库时间" width="100" />
                <el-table-column prop="remark" label="备注" width="100" show-overflow-tooltip />
            </el-table>

            <div class="pagination-bar" style="margin-bottom: 12px; padding: 0;">
                <el-pagination layout="sizes, total, prev, pager, next" :current-page="1" :page-size="20"
                    :page-sizes="[20]" :total="2" size="small" background />
            </div>

            <div class="splitter-title"><i class="el-icon-document"></i> 清单详情</div>
            <el-table :data="mockCallDetails"  size="small" empty-text="暂无数据"
                @selection-change="val => callDetailsSelected = val">
                <el-table-column type="selection" width="45" align="center" />
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="name" label="藏品名称" min-width="120" />
                <el-table-column prop="category1" label="类别一级" width="90" />
                <el-table-column prop="category2" label="类别二级" width="110" />
                <el-table-column prop="category3" label="类别三级" width="90" />
                <el-table-column prop="year" label="创作年代" width="100" />
                <el-table-column prop="material" label="质地" width="70" />
                <el-table-column prop="size" label="尺寸" min-width="150" show-overflow-tooltip />
                <el-table-column prop="quantity" label="实际数量" width="80" />
                <el-table-column prop="code" label="藏品登记号" width="100" />
                <el-table-column prop="author" label="作者" width="80" />
                <el-table-column prop="form" label="形态形制" width="90" />
                <el-table-column prop="valueLevel" label="价值级别" width="90" />
                <el-table-column label="图片" width="80" align="center">
                    <template>
                        <div class="mock-img-box mock-img-box--blue"></div>
                    </template>
                </el-table-column>
                <el-table-column prop="storageStatus" label="库存状态" width="90" />
            </el-table>
            <div slot="footer">
                <el-button size="small" @click="callDialogVisible = false">取消</el-button>
                <el-button type="primary" size="small" @click="confirmCall">确定</el-button>
            </div>
        </el-dialog>

        <!-- 弹框: 藏品修复入库单 (Image 4) -->
        <el-dialog title="藏品修复入库单" :visible.sync="restorationDialogVisible" width="1200px" append-to-body
            class="nested-dialog">
            <div class="nested-dialog-filters">
                <el-input placeholder="请输入关键字" size="small" style="width: 160px">
                    <template slot="prepend">单号</template>
                </el-input>
                <div class="filter-group">
                    <span class="filter-label">库管员</span>
                    <el-select value="本人" size="small" style="width: 120px"></el-select>
                </div>
                <el-button type="primary" size="small" plain>查询</el-button>
            </div>
            <el-table :data="mockRestorationMaster"  size="small" highlight-current-row style="margin-bottom:10px"
                @current-change="val => restMasterSelected = val">
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="number" label="出库单号" width="120" />
                <el-table-column prop="type" label="类型" width="70" />
                <el-table-column prop="transferOrg" label="移交单位" width="100" />
                <el-table-column prop="transferPerson" label="移交人" width="80" />
                <el-table-column prop="receiveDept" label="接收部门" width="100" />
                <el-table-column prop="receivePerson" label="接收人" width="80" />
                <el-table-column prop="reason" label="出库原因" min-width="120" show-overflow-tooltip />
                <el-table-column prop="manager" label="库房管理员" width="90" />
                <el-table-column prop="outDate" label="出库时间" width="100" />
                <el-table-column prop="inDate" label="预计入库时间" width="100" />
                <el-table-column prop="remark" label="备注" min-width="100" />
            </el-table>

            <div class="pagination-bar" style="margin-bottom: 12px; padding: 0;">
                <el-pagination layout="sizes, total, prev, pager, next" :current-page="1" :page-size="20"
                    :page-sizes="[20]" :total="1" size="small" background />
            </div>

            <div class="splitter-title"><i class="el-icon-picture-outline"></i> 藏品详情</div>
            <el-table :data="mockRestorationDetails"  size="small" empty-text="暂无数据">
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="position" label="图片位置" min-width="150" align="center" />
                <el-table-column prop="code" label="图片编号" min-width="150" align="center" />
                <el-table-column label="图片" min-width="150" align="center">
                    <template>
                        <div class="mock-img-box mock-img-box--blue"></div>
                    </template>
                </el-table-column>
            </el-table>
            <div slot="footer">
                <el-button size="small" @click="restorationDialogVisible = false">取消</el-button>
                <el-button type="primary" size="small" @click="confirmRestoration">保存</el-button>
            </div>
        </el-dialog>

    </div>
</template>

<script>
export default {
    name: "StorageInbound",
    data() {
        return {
            filters: { type: "" },
            pagination: { page: 1, pageSize: 20 },
            rows: [
                { id: 1, number: "ZJMSGLK20260414001", type: "调用", transferOrg: "中国美术学院美术馆", transferPerson: "蔡可成", receiveOrg: "浙江美术馆", receivePerson: "张黛儿", reason: "烽火之路—国立艺专西迁作品文献展", manager: "", inDate: "2026-04-14", remark: "2件", status: "新增" },
                { id: 2, number: "ZJMSGLK20260402002", type: "调用", transferOrg: "杭州国家版本馆", transferPerson: "张黛儿", receiveOrg: "浙江美术馆", receivePerson: "张黛儿", reason: "杭州国家版本馆大展增加借展作品微展二", manager: "", inDate: "2026-04-03", remark: "藏品6件", status: "已完成" },
                { id: 3, number: "ZJMSGLK20260402001", type: "调用", transferOrg: "杭州国家版本馆", transferPerson: "张黛儿", receiveOrg: "浙江美术馆", receivePerson: "张黛儿", reason: "杭州国家版本馆大展微展一", manager: "", inDate: "2026-04-03", remark: "藏品17件", status: "已完成" },
                { id: 4, number: "ZJMSGLK20260304002", type: "调用", transferOrg: "杭州国画院", transferPerson: "张黛儿", receiveOrg: "浙江美术馆", receivePerson: "张黛儿", reason: "满堂春色...", manager: "", inDate: "2026-03-04", remark: "1件", status: "已完成" },
                { id: 10, number: "ZJMSGLK20260106001", type: "调用", transferOrg: "杭州国画院", transferPerson: "张黛儿", receiveOrg: "浙江美术馆", receivePerson: "张黛儿", reason: "取消借展，未出入库", manager: "", inDate: "2026-02-08", remark: "", status: "已完成" }
            ],
            selectedRows: [],

            // Create Dialog
            dialogVisible: false,
            dialogMode: "create",
            dialogTitle: "入库申请",
            dialogForm: {
                number: "", transferOrg: "", transferPerson: "", receiveDept: "", receivePerson: "", inDate: "", reason: "", remark: ""
            },
            dialogDetails: [], // Inbound detail list

            // Call Dialog
            callDialogVisible: false,
            callMasterSelected: null,
            callDetailsSelected: [],
            mockCallMaster: [
                { number: "ZJMSGCK20260309002", type: "调用", transferOrg: "浙江美术馆", transferDept: "典藏部", transferPerson: "张黛儿", receiveOrg: "刘海粟美术馆", receivePerson: "张黛儿", reason: "刘海粟与颜文樑艺术大展调用", outDate: "2026-03-11", inDate: "2026-05-10", remark: "藏品4件" },
                { number: "ZJMSGCK20260309001", type: "调用", transferOrg: "浙江美术馆", transferDept: "典藏部", transferPerson: "张黛儿", receiveOrg: "浙江文学院", receivePerson: "张黛儿", reason: "永恒的黄金时代调用", outDate: "2026-01-12", inDate: "2026-04-16", remark: "6件" }
            ],
            mockCallDetails: [
                { name: "关良中国画三打祝家庄", category1: "绘画", category2: "中国画含水墨画", category3: "人物", year: "XXXXXXXX", material: "纸本", size: "画心: 长, 52厘米; 宽, 42厘米", quantity: 1, code: "2663", author: "关良", form: "托片", valueLevel: "", storageStatus: "" },
                { name: "吴弗之、潘天寿中国画博古图", category1: "绘画", category2: "中国画含水墨画", category3: "花鸟", year: "1936XXXXX", material: "纸本", size: "画心: 长, 140厘米; 宽, 34.5", quantity: 1, code: "5493", author: "吴弗之、潘天寿", form: "立轴", valueLevel: "", storageStatus: "" },
                { name: "姜丹书、王个簃合作画", category1: "绘画", category2: "中国画含水墨画", category3: "花鸟", year: "1942XXXXX", material: "纸本", size: "画心: 长, 103.5厘米; 宽", quantity: 1, code: "13222", author: "姜丹书等", form: "片", valueLevel: "", storageStatus: "" },
                { name: "莫朴油画分地", category1: "绘画", category2: "油画含丙烯画", category3: "人物", year: "1948XXXXX", material: "布面", size: "画心: 长, 47.5厘米; 宽", quantity: 1, code: "16055", author: "莫朴", form: "带框", valueLevel: "", storageStatus: "" }
            ],

            // Restoration Dialog
            restorationDialogVisible: false,
            restMasterSelected: null,
            mockRestorationMaster: [
                { number: "ZJMSGXF20260401001", type: "修复", transferOrg: "浙江美术馆典藏部", transferPerson: "李四", receiveDept: "修复中心", receivePerson: "王五", reason: "纸本发黄修复", manager: "张黛儿", outDate: "2026-04-01", inDate: "2026-05-01", remark: "处理紧急" }
            ],
            mockRestorationDetails: [
                { position: "局部（左下角）", code: "IMG-20260401-01" },
                { position: "全图", code: "IMG-20260401-02" }
            ]
        };
    },
    computed: {
        filteredRows() {
            return this.rows.filter(row => {
                return !this.filters.type || row.type === this.filters.type;
            });
        },
        pagedRows() {
            const start = (this.pagination.page - 1) * this.pagination.pageSize;
            return this.filteredRows.slice(start, start + this.pagination.pageSize);
        }
    },
    methods: {
        handleSelectionChange(val) {
            this.selectedRows = val;
        },
        onSearch() {
            this.pagination.page = 1;
        },
        handleSizeChange(val) {
            this.pagination.pageSize = val;
            this.pagination.page = 1;
        },
        handlePageChange(val) {
            this.pagination.page = val;
        },
        handleAction(action) {
            if (action === 'delete') {
                if (this.selectedRows.length === 0) {
                    this.$message.warning("请至少选择一条记录进行删除");
                    return;
                }
                this.$confirm("将永久删除这些入库库表数据, 是否继续?", "提示", {
                    confirmButtonText: "确定",
                    cancelButtonText: "取消",
                    type: "warning"
                }).then(() => {
                    const ids = this.selectedRows.map(r => r.id);
                    this.rows = this.rows.filter(r => !ids.includes(r.id));
                    this.$message.success("删除成功");
                }).catch(() => { });
                return;
            }

            if (action === 'view' || action === 'edit') {
                if (this.selectedRows.length !== 1) {
                    this.$message.warning("请选择单条记录进行操作");
                    return;
                }
                this.dialogMode = action;
                this.dialogTitle = action === 'view' ? '查看入库申请' : '修改入库申请';
                const record = this.selectedRows[0];
                this.dialogForm = Object.assign({
                    number: "", transferOrg: "", transferPerson: "", receiveDept: "", receivePerson: "", inDate: "", reason: "", remark: ""
                }, record);

                // Mock detailed data
                this.dialogDetails = [
                    { name: "模拟加载关联藏品", year: "清", size: "32x200", quantity: 1, code: "MOCK01", form: "托片", hasImg: true, statusNote: "", storageArea: "A1区" }
                ];
                this.dialogVisible = true;
                return;
            }

            if (action === 'create') {
                this.dialogMode = 'create';
                this.dialogTitle = "入库申请";
                this.dialogForm = {
                    number: `AUTO${String(Date.now()).slice(-6)}`,
                    transferOrg: "", transferPerson: "", receiveDept: "", receivePerson: "", inDate: "", reason: "", remark: ""
                };
                this.dialogDetails = [];
                this.dialogVisible = true;
            }
        },
        handleSave() {
            this.dialogVisible = false;
            this.$message.success("保存成功");
        },
        confirmCall() {
            // 确定后把清单详情的数据内容(由选中获取)反显到外面的出库单明细里面
            if (this.callDetailsSelected.length > 0) {
                this.dialogDetails = this.callDetailsSelected.map(item => ({
                    name: item.name,
                    year: item.year,
                    size: item.size,
                    quantity: item.quantity,
                    code: item.code,
                    form: item.form,
                    hasImg: true,
                    statusNote: "",
                    storageArea: ""
                }));
                this.$message.success("已成功带入勾选的清单详情");
            } else {
                this.$message.warning("未勾选任何清单详情，或全量带入");
                // Alternative behavior: map everything if nothing selected
                this.dialogDetails = this.mockCallDetails.map(item => ({
                    name: item.name,
                    year: item.year,
                    size: item.size,
                    quantity: item.quantity,
                    code: item.code,
                    form: item.form,
                    hasImg: true,
                    statusNote: "",
                    storageArea: ""
                }));
            }
            this.callDialogVisible = false;
        },
        confirmRestoration() {
            // 修复入库时没有具体清单详情列表，一般是把主表的关联信息拆解回填，这里模拟
            if (!this.restMasterSelected) {
                this.dialogDetails = [
                    {
                        name: "修复关联藏品01",
                        year: "未知",
                        size: "已核准尺寸",
                        quantity: 1,
                        code: "REST-001",
                        form: "卷轴",
                        hasImg: true,
                        statusNote: "",
                        storageArea: ""
                    }
                ];
            } else {
                this.dialogDetails = [
                    {
                        name: this.restMasterSelected.number + " 关联件",
                        year: "未知",
                        size: "已核准尺寸",
                        quantity: 1,
                        code: "REST-" + this.restMasterSelected.number.slice(-3),
                        form: "卷轴",
                        hasImg: true,
                        statusNote: "修复完毕",
                        storageArea: "库C"
                    }
                ];
            }
            this.$message.success("修复单内容已关联");
            this.restorationDialogVisible = false;
        }
    }
};
</script>

<style scoped>
.storage-page {
    padding: 16px;
    background: #eef4fb;
    min-height: 100%;
}

.list-card {
    border: 1px solid #dbe7f6;
    border-radius: 8px;
}

.toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
}

.toolbar-left {
    display: flex;
    gap: 8px;
}

.inline-filter-form {
    display: flex;
    gap: 12px;
}

.inline-filter-form ::v-deep .el-form-item {
    margin-bottom: 0;
    margin-right: 0;
}

.storage-table ::v-deep th {
    background: #fcfdfe;
    color: #4b5b71;
    font-weight: 600;
    padding: 10px 0;
    border-bottom: 1px solid #e9edf5;
}

.storage-table ::v-deep td {
    padding: 8px 0;
}

.pagination-bar {
    display: flex;
    justify-content: flex-end;
    padding-top: 14px;
}

/* Parent Dialog */
.parent-dialog ::v-deep .el-dialog__body {
    padding: 16px 24px;
    max-height: 75vh;
    overflow-y: auto;
}

.dialog-top-actions {
    margin-bottom: 20px;
    display: flex;
    gap: 12px;
}

.detail-form ::v-deep .el-form-item {
    margin-bottom: 14px;
}

.detail-form ::v-deep .el-input__inner {
    border-radius: 4px;
    border-color: #d7e4f3;
    color: #23395d;
}

.sub-table-header-block {
    margin: 16px 0 10px 0;
    padding: 8px 12px;
    background: #f5f8fc;
    border: 1px solid #dbe8f7;
    border-bottom: none;
    font-weight: 600;
    color: #1a3258;
}

.detail-table ::v-deep th {
    background: #fdfdfe;
}

.upload-toolbar {
    margin-top: 10px;
    margin-bottom: 6px;
    display: flex;
    gap: 8px;
}

.mt-16 {
    margin-top: 16px;
}

.mock-img-box {
    width: 40px;
    height: 28px;
    background: #f0f2f5;
    border: 1px solid #d9d9d9;
    border-radius: 2px;
    margin: 0 auto;
}

.mock-img-box--blue {
    background: #e6f7ff;
    border-color: #91d5ff;
}

/* Nested Dialog */
.nested-dialog-filters {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
}

.filter-group {
    display: flex;
    align-items: center;
}

.filter-label {
    font-size: 13px;
    color: #606266;
    margin-right: 8px;
}

.splitter-title {
    margin: 16px 0 10px 0;
    font-weight: 600;
    color: #333;
    display: flex;
    align-items: center;
    gap: 6px;
    justify-content: center;
    border-top: 1px solid #eee;
    padding-top: 16px;
}
</style>