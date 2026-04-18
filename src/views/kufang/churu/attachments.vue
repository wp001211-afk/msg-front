<template>
    <div class="attach-page">
        <!-- 过滤栏 -->
        <el-card class="attach-filter-card" shadow="never">
            <el-form :inline="true" :model="filters" class="attach-filter-form" @submit.native.prevent>
                <el-form-item label="单号">
                    <el-input v-model.trim="filters.number" clearable placeholder="单号 / 关键字"
                        @keyup.enter.native="handleSearch" />
                </el-form-item>
                <el-form-item label="状态">
                    <el-select v-model="filters.status" clearable placeholder="状态">
                        <el-option v-for="item in statusOptions" :key="item" :label="item" :value="item" />
                    </el-select>
                </el-form-item>
                <el-form-item label="接收单位">
                    <el-input v-model.trim="filters.receiveOrg" clearable placeholder="接收单位"
                        @keyup.enter.native="handleSearch" />
                </el-form-item>
                <el-form-item class="attach-filter-form__submit">
                    <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <!-- 数据表格 -->
        <el-card class="attach-table-card" shadow="never">
            <div class="attach-table-card__toolbar">
                <div class="attach-table-card__summary">当前总共 {{ filteredRows.length }} 条记录。</div>
            </div>
            <div class="attach-table-wrap">
                <el-table ref="listTable" :data="pagedRows" class="attach-table" empty-text="暂无数据"
                    style="height:calc(100vh - 340px)" highlight-current-row
                    @current-change="row => currentRow = row">
                    <el-table-column label="序号" type="index" width="70" align="center" fixed="left" />
                    <el-table-column prop="number" label="单号" min-width="180" show-overflow-tooltip />
                    <el-table-column label="出/入库" width="90" align="center">
                        <template slot-scope="s">
                            <el-tag type="warning" size="small" effect="plain">出库</el-tag>
                        </template>
                    </el-table-column>
                    <el-table-column label="类型" width="80" align="center">
                        <template slot-scope="s">
                            <el-tag :type="typeTag(s.row.type)" size="small" effect="plain">{{ s.row.type }}</el-tag>
                        </template>
                    </el-table-column>
                    <el-table-column prop="transferOrg" label="移交单位" min-width="130" show-overflow-tooltip />
                    <el-table-column prop="receiveOrg" label="接收单位" min-width="120" show-overflow-tooltip />
                    <el-table-column prop="receivePerson" label="接收人" width="90" align="center" />
                    <el-table-column prop="transferPerson" label="经办人" width="90" align="center" />
                    <el-table-column prop="reason" label="原因" min-width="200" show-overflow-tooltip />
                    <el-table-column prop="outDate" label="时间" width="110" align="center" />
                    <el-table-column label="状态" width="100" align="center">
                        <template slot-scope="s">
                            <el-tag :type="statusTag(s.row.status)" size="small" effect="plain">{{ s.row.status }}</el-tag>
                        </template>
                    </el-table-column>
                    <el-table-column label="操作" width="90" align="center" fixed="right">
                        <template slot-scope="s">
                            <el-button size="mini" type="primary" @click="openEditDialog(s.row)">修改</el-button>
                        </template>
                    </el-table-column>
                </el-table>
            </div>
            <div class="attach-pagination">
                <el-pagination :current-page="pagination.page" :page-size="pagination.pageSize"
                    :page-sizes="pageSizes" :total="filteredRows.length" background
                    layout="total, sizes, prev, pager, next, jumper"
                    @current-change="handlePageChange"
                    @size-change="handleSizeChange" />
            </div>
        </el-card>

        <el-dialog title="修改" :visible.sync="dialogVisible" width="1050px" top="4vh"
            :close-on-click-modal="false" @closed="resetDialog">
            <el-form :model="form" label-width="90px" size="small" class="edit-form">
                <el-row :gutter="16">
                    <el-col :span="6"><el-form-item label="出库单号"><el-input v-model="form.number" disabled /></el-form-item></el-col>
                    <el-col :span="6">
                        <el-form-item label="单位/个人">
                            <el-select v-model="form.orgType" style="width:100%">
                                <el-option label="单位" value="单位" /><el-option label="个人" value="个人" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="6"><el-form-item label="移交单位"><el-input v-model="form.transferOrg" /></el-form-item></el-col>
                    <el-col :span="6"><el-form-item label="移交人"><el-input v-model="form.transferPerson" /></el-form-item></el-col>
                </el-row>
                <el-row :gutter="16">
                    <el-col :span="6"><el-form-item label="接收单位"><el-input v-model="form.receiveOrg" /></el-form-item></el-col>
                    <el-col :span="6">
                        <el-form-item label="出库时间">
                            <el-date-picker v-model="form.outDate" type="date" value-format="yyyy-MM-dd" placeholder="请选择" style="width:100%" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="6">
                        <el-form-item label="预计入库时间">
                            <el-date-picker v-model="form.expectedInDate" type="date" value-format="yyyy-MM-dd" placeholder="请选择" style="width:100%" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row><el-col :span="24"><el-form-item label="出库原因"><el-input v-model="form.reason" /></el-form-item></el-col></el-row>
                <el-row><el-col :span="24"><el-form-item label="备注"><el-input v-model="form.remark" /></el-form-item></el-col></el-row>
            </el-form>

            <div class="sub-title">出库单明细</div>
            <el-table :data="dialogDetails" border size="small" empty-text="暂无数据" max-height="200">
                <el-table-column type="selection" width="40" align="center" />
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="name" label="藏品名称" min-width="140" />
                <el-table-column prop="year" label="创作年代" width="90" />
                <el-table-column prop="size" label="尺寸" min-width="160" show-overflow-tooltip />
                <el-table-column prop="quantity" label="实际数量" width="75" align="center" />
                <el-table-column prop="code" label="藏品登记号" width="90" />
                <el-table-column prop="form" label="形态形制" width="80" />
                <el-table-column label="图片" width="75" align="center">
                    <template slot="header">图片 <el-checkbox checked disabled /></template>
                    <template slot-scope="s">
                        <div v-if="s.row.imgColor" class="mock-img" :style="{background:s.row.imgColor}"></div>
                    </template>
                </el-table-column>
                <el-table-column prop="statusNote" label="现状备注" min-width="90" />
                <el-table-column prop="storageArea" label="库存区域" width="90" />
            </el-table>

            <div class="file-bar">
                <el-button size="mini" plain icon="el-icon-printer" class="btn-blue">打印藏品出库交接表</el-button>
                <el-button size="mini" plain icon="el-icon-upload2" class="btn-blue">上传藏品出库交接表</el-button>
            </div>
            <el-table :data="transferFiles" border size="small" empty-text="暂无数据">
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="typeDesc" label="类型说明" width="120" />
                <el-table-column prop="name" label="文件名称" min-width="200" />
                <el-table-column prop="ext" label="后缀名" width="80" align="center" />
                <el-table-column prop="size" label="大小" width="80" align="center" />
                <el-table-column prop="remark" label="备注" min-width="100" />
                <el-table-column label="操作" width="100" align="center">
                    <template slot-scope="s">
                        <el-button type="text" icon="el-icon-download" />
                        <el-button type="text" icon="el-icon-document" />
                        <el-button type="text" icon="el-icon-delete" class="btn-red" @click="transferFiles.splice(s.$index,1)" />
                    </template>
                </el-table-column>
            </el-table>

            <div class="file-bar mt10">
                <el-button size="mini" plain icon="el-icon-printer" class="btn-blue">打印要藏品交接现状描述表</el-button>
                <el-button size="mini" plain icon="el-icon-upload2" class="btn-blue">上传要藏品交接现状描述表</el-button>
            </div>
            <el-table :data="conditionFiles" border size="small" empty-text="暂无数据">
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="typeDesc" label="类型说明" width="120" />
                <el-table-column prop="name" label="文件名称" min-width="200" />
                <el-table-column prop="ext" label="后缀名" width="80" align="center" />
                <el-table-column prop="size" label="大小" width="80" align="center" />
                <el-table-column prop="remark" label="备注" min-width="100" />
                <el-table-column label="操作" width="100" align="center">
                    <template slot-scope="s">
                        <el-button type="text" icon="el-icon-download" />
                        <el-button type="text" icon="el-icon-document" />
                        <el-button type="text" icon="el-icon-delete" class="btn-red" @click="conditionFiles.splice(s.$index,1)" />
                    </template>
                </el-table-column>
            </el-table>

            <div class="file-bar mt10">
                <el-button size="mini" plain icon="el-icon-upload2" class="btn-blue">上传单位介绍信</el-button>
            </div>
            <el-table :data="introFiles" border size="small" empty-text="暂无数据">
                <el-table-column type="index" label="序" width="50" align="center" />
                <el-table-column prop="typeDesc" label="类型说明" width="120" />
                <el-table-column prop="name" label="文件名称" min-width="200" />
                <el-table-column prop="ext" label="后缀名" width="80" align="center" />
                <el-table-column prop="size" label="大小" width="80" align="center" />
                <el-table-column prop="remark" label="备注" min-width="100" />
                <el-table-column label="操作" width="100" align="center">
                    <template slot-scope="s">
                        <el-button type="text" icon="el-icon-download" />
                        <el-button type="text" icon="el-icon-document" />
                        <el-button type="text" icon="el-icon-delete" class="btn-red" @click="introFiles.splice(s.$index,1)" />
                    </template>
                </el-table-column>
            </el-table>

            <div class="file-bar mt10">
                <el-button size="mini" plain icon="el-icon-upload2" class="btn-blue">上传常用人身份证</el-button>
            </div>
            <div class="id-card-area">
                <div v-for="(img, i) in idCards" :key="i" class="id-card-placeholder">
                    <div class="id-card-inner">
                        <i class="el-icon-user id-card-icon"></i>
                    </div>
                </div>
                <div v-if="!idCards.length" class="id-card-empty">暂无身份证图片</div>
            </div>

            <div slot="footer">
                <el-button size="small" @click="dialogVisible=false">取消</el-button>
                <el-button type="primary" size="small" @click="handleSave">保存</el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script>
function makeRows() {
    return [
        { id:1, number:"ZJMSGCk20260309002", type:"调用", transferOrg:"浙江美术馆", transferPerson:"张黛儿", receiveDept:"", receiveOrg:"刘海莱美术馆", receivePerson:"张黛儿", reason:"刘海莱与顾文掘艺术大展调用", outDate:"2026-03-11", expectedInDate:"2026-05-10", remark:"藏品4件", status:"已完成" },
        { id:2, number:"ZJMSGCk20260309001", type:"调用", transferOrg:"浙江美术馆", transferPerson:"张黛儿", receiveDept:"", receiveOrg:"浙江文学院", receivePerson:"张黛儿", reason:"永恒的黄金时代——丰子恺文学展调用", outDate:"2026-04-16", expectedInDate:"", remark:"", status:"已完成" },
        { id:3, number:"ZJMSGCk20260206001", type:"调用", transferOrg:"浙江美术馆", transferPerson:"张黛儿", receiveDept:"", receiveOrg:"杭州国画院", receivePerson:"张黛儿", reason:"滴堂春色·丙午新春中堂楹联展调用", outDate:"2026-02-08", expectedInDate:"2026-03-03", remark:"1件", status:"已完成" },
        { id:4, number:"ZJMSGCk20260126001", type:"调用", transferOrg:"浙江美术馆", transferPerson:"张黛儿", receiveDept:"展览部", receiveOrg:"浙江美术馆", receivePerson:"任书溶", reason:"澄明之境·马耳他与荷兰展调用甲2", outDate:"", expectedInDate:"2026-07-31", remark:"", status:"新增" },
        { id:5, number:"ZJMSGCk20260121001", type:"调用", transferOrg:"浙江美术馆", transferPerson:"张黛儿", receiveDept:"展览部", receiveOrg:"浙江美术馆", receivePerson:"任书溶", reason:"澄明之境·马耳他与荷兰展调用甲1", outDate:"2026-01-25", expectedInDate:"2026-07-31", remark:"", status:"新增" },
        { id:6, number:"ZJMSGCk20260104003", type:"调用", transferOrg:"浙江美术馆", transferPerson:"张黛儿", receiveDept:"", receiveOrg:"杭州国画院", receivePerson:"张黛儿", reason:"取消借展，未出入库。", outDate:"2026-01-03", expectedInDate:"2026-02-08", remark:"", status:"已完成" },
        { id:7, number:"ZJMSGCk20260104002", type:"调用", transferOrg:"浙江美术馆", transferPerson:"张黛儿", receiveDept:"", receiveOrg:"浙江省文史研究馆", receivePerson:"张黛儿", reason:"青山行不尽·唐诗之路艺术展第五回：大运河诗路艺术展调用", outDate:"2025-12-26", expectedInDate:"2026-01-20", remark:"9件，14924未出", status:"已完成" },
        { id:8, number:"ZJMSGCk20260104001", type:"调用", transferOrg:"浙江美术馆", transferPerson:"张黛儿", receiveDept:"", receiveOrg:"中国美术学院", receivePerson:"张黛儿", reason:"烽火艺路·国立艺专西迁作品文献展调用", outDate:"2025-12-26", expectedInDate:"2026-03-20", remark:"2件", status:"已完成" },
        { id:9, number:"ZJMSGCk20251203001", type:"调用", transferOrg:"浙江美术馆", transferPerson:"张黛儿", receiveDept:"", receiveOrg:"中国国家画院", receivePerson:"张黛儿", reason:"中国百年豪儒——学术邀请展（第一回）调用", outDate:"2025-11-27", expectedInDate:"2025-12-19", remark:"", status:"已完成" },
        { id:10, number:"ZJMSGCk20251107005", type:"调用", transferOrg:"浙江美术馆", transferPerson:"黄松清", receiveDept:"公共拓展部", receiveOrg:"浙江美术馆", receivePerson:"黄松清", reason:"流动美术馆馆义乌美术馆钱贵彩作品展", outDate:"2025-11-20", expectedInDate:"2025-12-21", remark:"15139连环画174", status:"已完成" },
        { id:11, number:"ZJMSGCk20251107004", type:"调用", transferOrg:"浙江美术馆", transferPerson:"黄松清", receiveDept:"公共拓展部", receiveOrg:"浙江美术馆", receivePerson:"黄松清", reason:"流动美术馆馆温州美术馆张书鸡作品展", outDate:"2025-11-10", expectedInDate:"2025-11-25", remark:"藏品30件", status:"已完成" },
        { id:12, number:"ZJMSGCk20251107003", type:"调用", transferOrg:"浙江美术馆", transferPerson:"张黛儿", receiveDept:"", receiveOrg:"方增先书画馆", receivePerson:"张黛儿", reason:"艺路花开——方增先书画捐赠浙院三十周年藏品展调用", outDate:"2025-11-10", expectedInDate:"2025-11-30", remark:"2件", status:"已完成" },
        { id:13, number:"ZJMSGCk20251107002", type:"调用", transferOrg:"浙江美术馆", transferPerson:"黄松清", receiveDept:"公共拓展部", receiveOrg:"浙江美术馆", receivePerson:"黄松清", reason:"流动美术馆馆衢州美术馆张书鸡和吴菊之的作品", outDate:"2025-11-10", expectedInDate:"2025-12-14", remark:"张书鸡35+吴菊之…", status:"已完成" },
        { id:14, number:"ZJMSGCk20251107001", type:"调用", transferOrg:"浙江美术馆", transferPerson:"张黛儿", receiveDept:"", receiveOrg:"安徽省美术馆", receivePerson:"张黛儿", reason:"吴先生作品展展用", outDate:"2025-11-07", expectedInDate:"2026-01-05", remark:"3件", status:"已完成" },
        { id:15, number:"ZJMSGCk20251010001", type:"调用", transferOrg:"浙江美术馆", transferPerson:"张黛儿", receiveDept:"研究策划部", receiveOrg:"浙江美术馆", receivePerson:"张海云", reason:"向道互鉴——中韩书法艺术展调用", outDate:"2025-10-09", expectedInDate:"2025-10-26", remark:"藏品45件+书法23", status:"已完成" },
        { id:16, number:"ZJMSGCk20251009002", type:"调用", transferOrg:"浙江美术馆", transferPerson:"张黛儿", receiveDept:"", receiveOrg:"中国美术学院", receivePerson:"张黛儿", reason:"从这里——中外人士陆、刘江、吕洪仁、陆枝先生的艺术与文献展调用", outDate:"2025-09-23", expectedInDate:"2025-10-30", remark:"藏品52件+吕洪仁", status:"已完成" },
        { id:17, number:"ZJMSGCk20251009001", type:"调用", transferOrg:"浙江美术馆", transferPerson:"张黛儿", receiveDept:"", receiveOrg:"台州市黄岩区美术馆", receivePerson:"张黛儿", reason:"书文兰速写艺术作品展调用", outDate:"2025-09-25", expectedInDate:"2025-10-31", remark:"81件", status:"已完成" }
    ];
}

function getDetails(row) {
    if (row.id === 1) return [
        { name:"关良中国画三打祝家庄", year:"XXXXXXXX", size:"画心：长，52厘米；宽，42厘米", quantity:1, code:"2663", form:"托片", imgColor:"#c8d8b0", statusNote:"", storageArea:"2-3-2-10" },
        { name:"吴昌之·诸东三中国画媚市图", year:"1936XXXX", size:"画心：长，140厘米；宽，34厘米 外边：长，252厘米；宽，46.5厘米", quantity:1, code:"5493", form:"立轴", imgColor:"#d4b483", statusNote:"", storageArea:"2-11-1-B-A-3" }
    ];
    return [];
}

function getTransferFiles(row) {
    if (row.id === 1) return [{ typeDesc:"藏品出库单-交接表", name:"刘海莱美术馆4件出库交接和介绍信", ext:"pdf", size:"532kb", remark:"" }];
    return [];
}

function getIntroFiles(row) {
    if (row.id === 1) return [{ typeDesc:"藏品出库单-单位介绍信", name:"刘海莱美术馆4件出库交接和介绍信", ext:"pdf", size:"532kb", remark:"" }];
    return [];
}

export default {
    name: "StorageOutboundAttachments",
    data() {
        return {
            typeOptions: ["调用","修复","展览","征集"],
            statusOptions: ["新增","已完成"],
            pageSizes: [9, 20, 50, 100],
            filters: { number:"", status:"", receiveOrg:"" },
            pagination: { page:1, pageSize:9 },
            rows: makeRows(),
            currentRow: null,
            dialogVisible: false,
            form: {},
            dialogDetails: [],
            transferFiles: [],
            conditionFiles: [],
            introFiles: [],
            idCards: [{ label:"身份证正面" }]
        };
    },
    computed: {
        filteredRows() {
            return this.rows.filter(r => {
                const kw = this.filters.number;
                const matchStatus = !this.filters.status || r.status === this.filters.status;
                const matchOrg = !this.filters.receiveOrg || String(r.receiveOrg||"").includes(this.filters.receiveOrg);
                const matchKw = !kw || [r.number, r.transferOrg, r.receiveOrg, r.reason].some(v => String(v||"").includes(kw));
                return matchStatus && matchOrg && matchKw;
            });
        },
        pagedRows() { const s=(this.pagination.page-1)*this.pagination.pageSize; return this.filteredRows.slice(s,s+this.pagination.pageSize); }
    },
    methods: {
        handleSearch() { this.pagination.page=1; },
        handlePageChange(val) { this.pagination.page=val; },
        handleSizeChange(val) { this.pagination.pageSize=val; this.pagination.page=1; },
        typeTag(t) { return {调用:"primary",修复:"warning",展览:"success",征集:""}[t]||"info"; },
        statusTag(s) { return {新增:"info",审批中:"warning",已完成:"success"}[s]||"info"; },
        openEditDialog(row) {
            if (!row) { this.$message.warning("请先选择一条记录"); return; }
            this.form = { ...row, orgType: "单位" };
            this.dialogDetails = getDetails(row);
            this.transferFiles = getTransferFiles(row);
            this.conditionFiles = [];
            this.introFiles = getIntroFiles(row);
            this.idCards = [{ label:"身份证" }];
            this.dialogVisible = true;
        },
        resetDialog() { this.form={}; this.dialogDetails=[]; this.transferFiles=[]; this.conditionFiles=[]; this.introFiles=[]; this.idCards=[]; },
        handleSave() {
            const idx = this.rows.findIndex(r=>r.id===this.form.id);
            if (idx!==-1) this.$set(this.rows, idx, {...this.rows[idx],...this.form});
            this.$message.success("保存成功");
            this.dialogVisible=false;
        }
    }
};
</script>

<style scoped>
.attach-page { padding:20px; display:flex; flex-direction:column; gap:16px; }
/* 过滤卡片 */
.attach-filter-card { border-radius:8px; }
.attach-filter-card ::v-deep .el-card__body { padding:16px 20px; }
.attach-filter-form { display:flex; flex-wrap:wrap; align-items:center; }
.attach-filter-form ::v-deep .el-form-item { margin-bottom:0; margin-right:16px; }
.attach-filter-form ::v-deep .el-form-item__label { font-weight:600; color:#16375b; padding-right:10px; }
.attach-filter-form ::v-deep .el-input,
.attach-filter-form ::v-deep .el-select { width:160px; }
.attach-filter-form__submit { margin-left:auto; }
/* 表格卡片 */
.attach-table-card { border-radius:8px; flex:1; }
.attach-table-card ::v-deep .el-card__body { padding:16px 20px; display:flex; flex-direction:column; }
.attach-table-card__toolbar { display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; }
.attach-table-card__summary { font-size:13px; color:#666; }
.attach-table-wrap { flex:1; min-height:0; }
.attach-table { width:100%; }
.attach-pagination { display:flex; justify-content:flex-end; margin-top:14px; }
/* 弹框 */
.edit-form ::v-deep .el-form-item { margin-bottom:10px; }
.sub-title { font-size:13px; font-weight:700; color:#15365d; background:#f5f7fa; padding:6px 12px; border-left:3px solid #409eff; margin:14px 0 8px; }
.file-bar { display:flex; gap:8px; margin:10px 0 8px; }
.btn-blue { color:#409eff; border-color:#c6e2ff; background:#ecf5ff; }
.btn-red { color:#f56c6c !important; }
.mt10 { margin-top:10px; }
.mock-img { width:48px; height:38px; border-radius:2px; margin:0 auto; }
.id-card-area { display:flex; gap:10px; flex-wrap:wrap; margin-top:8px; }
.id-card-placeholder { width:90px; height:60px; border:1px solid #dcdfe6; border-radius:4px; background:#f5f7fa; display:flex; align-items:center; justify-content:center; }
.id-card-inner { text-align:center; }
.id-card-icon { font-size:24px; color:#c0c4cc; }
.id-card-empty { font-size:12px; color:#999; }
</style>