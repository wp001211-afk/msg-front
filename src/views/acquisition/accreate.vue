<template>
    <div class="compact-form-page"  style="padding: 20px;">
      <PageHeaderCard
        title="征集项目申请"
        description="围绕征集流程重建项目申请，先组建征集档案，再根据征集方式进入对应审批与归档链路。"
      >
        <template slot="extra">
          <a-button class="soft-action" @click="resetForm">重置</a-button>
          <a-button class="violet-action" @click="saveDraftProject">保存草稿</a-button>
          <a-button type="primary" class="ocean-action" @click="submitProject">提交申请</a-button>
        </template>
      </PageHeaderCard>
  
      <a-row :gutter="16" class="summary-row">
        <a-col v-for="card in summaryCards" :key="card.label" :xl="6" :md="12" :xs="24">
          <a-card class="page-card summary-card" :bordered="false">
            <div class="summary-label">{{ card.label }}</div>
            <div class="summary-value">{{ card.value }}</div>
            <div class="summary-meta">{{ card.meta }}</div>
          </a-card>
        </a-col>
      </a-row>
  
      <a-row :gutter="16">
        <a-col :xl="17" :lg="24">
          <a-card class="page-card" :bordered="false">
            <a-steps :current="0" size="small" class="apply-steps">
              <a-step v-for="step in workflowSteps" :key="step" :title="step" />
            </a-steps>
  
            <a-row :gutter="14" class="form-grid">
              <a-col :xl="12" :md="24">
                <div class="field-label">项目名称</div>
                <a-input v-model="form.name" placeholder="请输入项目名称" />
              </a-col>
              <a-col :xl="12" :md="24">
                <div class="field-label">项目编号</div>
                <a-input v-model="form.code" placeholder="电脑自动选择" />
              </a-col>
              <a-col :xl="12" :md="24">
                <div class="field-label">项目负责人</div>
                <a-input v-model="form.manager" placeholder="请输入项目负责人" />
              </a-col>
              <a-col :xl="12" :md="24">
                <div class="field-label">征集方式</div>
                <a-select v-model="form.method" style="width: 100%" placeholder="请选择征集方式">
                  <a-select-option v-for="item in methodOptions" :key="item" :value="item">{{ item }}</a-select-option>
                </a-select>
              </a-col>
              <a-col :span="24">
                <div class="field-label">项目简介</div>
                <a-textarea v-model="form.projectIntro" :rows="3" placeholder="请输入项目简介" />
              </a-col>
              <a-col :span="24">
                <div class="field-label">拟捐赠单位/人简介</div>
                <a-textarea v-model="form.donorIntro" :rows="3" placeholder="请输入拟捐赠单位/人简介" />
              </a-col>
              <a-col :span="24">
                <div class="field-label">征集方案</div>
                <a-textarea
                  v-model="form.plan"
                  :rows="3"
                  :disabled="isFreeMethod"
                  :placeholder="isFreeMethod ? '无偿捐赠流程下可不填写征集方案' : '请输入征集方案'"
                />
              </a-col>
            </a-row>
          </a-card>
  
          <a-card class="page-card" :bordered="false">
            <div class="page-toolbar">
              <div class="page-toolbar-left">
                <div class="page-section-title">拟征集作品清单</div>
              </div>
              <div class="page-toolbar-right table-toolbar">
                <a-button class="ocean-action" @click="addArtwork">录入</a-button>
                <a-button class="soft-action" :disabled="!artworks.length" @click="duplicateArtwork">复制</a-button>
                <a-button class="sunset-action" :disabled="!artworks.length" @click="removeLastArtwork">删除</a-button>
              </div>
            </div>
  
            <a-table
              row-key="key"
              :data-source="artworks"
              :columns="artworkColumns"
              :pagination="false"
              :scroll="{ x: 1320 }"
              size="small"
            >
              <template slot="image" slot-scope="text">
                <a-tag :color="text === '有' ? 'green' : 'default'">{{ text }}</a-tag>
              </template>
              <template slot="artworkAction" slot-scope="text, record">
                <div class="table-actions">
                  <a-button size="small" class="soft-action table-button" @click="fillSample(record)">填充样例</a-button>
                  <a-button size="small" class="amber-action table-button" @click="removeArtwork(record.key)">删除</a-button>
                </div>
              </template>
            </a-table>
          </a-card>
  
          <a-card class="page-card" :bordered="false">
            <div class="page-toolbar">
              <div class="page-toolbar-left">
                <div class="page-section-title">上传拟征集作品附件</div>
              </div>
              <div class="page-toolbar-right">
                <a-button class="violet-action" @click="addAttachment">新增附件</a-button>
              </div>
            </div>
  
            <a-table row-key="key" :data-source="attachments" :columns="attachmentColumns" :pagination="false" size="small">
              <template slot="status" slot-scope="text">
                <a-tag :color="attachmentStatusColor(text)">{{ text }}</a-tag>
              </template>
              <template slot="attachmentAction" slot-scope="text, record">
                <div class="table-actions">
                  <a-button size="small" class="mint-action table-button" @click="mockUpload(record)">上传</a-button>
                  <a-button size="small" class="soft-action table-button" @click="renameAttachment(record)">重命名</a-button>
                </div>
              </template>
            </a-table>
          </a-card>
        </a-col>
  
        <a-col :xl="7" :lg="24">
          <a-card class="page-card flow-card" :bordered="false">
            <div class="page-section-title">流程理解</div>
            <div class="flow-legend">已根据流程图区分公共准备环节与征集分支。</div>
  
            <div class="flow-group">
              <div class="flow-group-title">公共准备</div>
              <div v-for="item in flowBlueprint.common" :key="item" class="flow-node flow-node--common">{{ item }}</div>
            </div>
  
            <div class="flow-group">
              <div class="flow-group-title">{{ isFreeMethod ? "无偿捐赠流程" : "有偿捐赠 / 购买 / 其他流程" }}</div>
              <div v-for="item in currentBranchFlow" :key="item" class="flow-node" :class="isFreeMethod ? 'flow-node--free' : 'flow-node--paid'">
                {{ item }}
              </div>
            </div>
          </a-card>
  
          <a-card class="page-card" :bordered="false">
            <div class="page-section-title">本次申请提醒</div>
            <div v-for="tip in currentTips" :key="tip.title" class="tip-row">
              <div class="tip-row__title">{{ tip.title }}</div>
              <div class="tip-row__desc">{{ tip.desc }}</div>
            </div>
          </a-card>
        </a-col>
      </a-row>
    </div>
  </template>
  
  <script>
  import PageHeaderCard from "@/component/PageHeaderCard.vue";
  import {
    acquisitionWorkflowSteps,
    acquisitionMethodOptions,
    acquisitionFlowBlueprints,
    createAcquisitionProjectDraft,
    saveAcquisitionProject
  } from "../../mock/acquisitionData";
  
  function createProjectCode() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const seed = String(now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()).padStart(5, "0");
    return `ZJMSGJ${year}${month}${day}${seed}`;
  }
  
  function createArtwork(key) {
    return {
      key,
      name: "",
      category: "",
      author: "",
      size: "",
      year: "",
      form: "",
      source: "",
      quantity: 1,
      image: "无"
    };
  }
  
  function createAttachment(key) {
    return {
      key,
      type: "拟征集作品附件",
      name: `待上传附件-${key}.pdf`,
      ext: "pdf",
      size: "--",
      status: "待上传"
    };
  }
  
  export default {
    name: "AcquisitionProjectForm",
    components: {
      PageHeaderCard
    },
    data() {
      return {
        workflowSteps: acquisitionWorkflowSteps,
        methodOptions: acquisitionMethodOptions,
        flowBlueprint: acquisitionFlowBlueprints,
        form: {
          name: "浙江近现代书画专题征集项目",
          code: createProjectCode(),
          manager: "王丽",
          method: "无偿捐赠",
          projectIntro: "面向近现代书画专题补充馆藏缺环，重点征集可形成系列研究价值的代表作品。",
          donorIntro: "拟由艺术家家属及合作研究机构联合提供作品与相关文献。",
          plan: ""
        },
        artworks: [
          {
            key: 1,
            name: "江南清夏图",
            category: "中国画",
            author: "周沧米",
            size: "68cm x 138cm",
            year: "1991",
            form: "立轴",
            source: "家属捐赠",
            quantity: 1,
            image: "有"
          },
          {
            key: 2,
            name: "花鸟写生稿",
            category: "中国画",
            author: "周沧米",
            size: "48cm x 69cm",
            year: "1992",
            form: "镜片",
            source: "家属捐赠",
            quantity: 2,
            image: "有"
          }
        ],
        attachments: [
          { key: 1, type: "拟征集作品附件", name: "拟征集作品清单.pdf", ext: "pdf", size: "0.8 MB", status: "已上传" },
          { key: 2, type: "证明材料", name: "捐赠人说明.docx", ext: "docx", size: "0.2 MB", status: "待上传" }
        ],
        artworkColumns: [
          { title: "序", dataIndex: "key", width: 50 },
          { title: "作品名称", dataIndex: "name", width: 180 },
          { title: "类别", dataIndex: "category", width: 120 },
          { title: "作者", dataIndex: "author", width: 120 },
          { title: "尺寸(cm)", dataIndex: "size", width: 150 },
          { title: "创作年代", dataIndex: "year", width: 100 },
          { title: "形态形式", dataIndex: "form", width: 110 },
          { title: "来源", dataIndex: "source", width: 120 },
          { title: "实际数量", dataIndex: "quantity", width: 90 },
          { title: "图片", dataIndex: "image", width: 80, scopedSlots: { customRender: "image" } },
          { title: "操作", key: "artworkAction", width: 170, fixed: "right", scopedSlots: { customRender: "artworkAction" } }
        ],
        attachmentColumns: [
          { title: "序", dataIndex: "key", width: 50 },
          { title: "类型说明", dataIndex: "type", width: 180 },
          { title: "文件名称", dataIndex: "name" },
          { title: "后缀名", dataIndex: "ext", width: 90 },
          { title: "大小", dataIndex: "size", width: 90 },
          { title: "状态", dataIndex: "status", width: 100, scopedSlots: { customRender: "status" } },
          { title: "操作", key: "attachmentAction", width: 160, scopedSlots: { customRender: "attachmentAction" } }
        ]
      };
    },
    computed: {
      isFreeMethod() {
        return this.form.method === "无偿捐赠";
      },
      currentBranchFlow() {
        return this.isFreeMethod ? this.flowBlueprint.free : this.flowBlueprint.paid;
      },
      currentTips() {
        if (this.isFreeMethod) {
          return [
            { title: "无偿捐赠重点", desc: "专家意见表和无偿捐赠审批表是当前分支的核心材料。" },
            { title: "证书节点", desc: "捐赠证书需在后续阶段录入系统并完成签收留档。" },
            { title: "入库前置", desc: "项目归档后再通知库房管理员安排作品入库。" }
          ];
        }
        return [
          { title: "有偿流程重点", desc: "需先完成立项申请、专家评估和申报文本审批，再签署协议。" },
          { title: "协议材料", desc: "协议书签章扫描件会作为归档前的关键节点材料。" },
          { title: "入库衔接", desc: "归档完成后统一向库房管理员移交纸质和电子档案。" }
        ];
      },
      summaryCards() {
        return [
          { label: "当前方式", value: this.form.method, meta: "切换征集方式后，右侧流程分支会自动变化。" },
          { label: "拟征集作品", value: this.artworks.length, meta: "建议先完善作品清单，再进入专家评估环节。" },
          { label: "附件数量", value: this.attachments.length, meta: "附件包括作品清单、证明材料和后续审批材料。" },
          { label: "下一节点", value: "上传专家意见表", meta: "提交后将进入审核链路，并可在审核列表中查看。" }
        ];
      }
    },
    methods: {
      resetForm() {
        this.form = {
          name: "",
          code: createProjectCode(),
          manager: "",
          method: "无偿捐赠",
          projectIntro: "",
          donorIntro: "",
          plan: ""
        };
        this.artworks = [createArtwork(1)];
        this.attachments = [createAttachment(1)];
      },
      addArtwork() {
        this.artworks = [...this.artworks, createArtwork(this.artworks.length + 1)];
      },
      duplicateArtwork() {
        if (!this.artworks.length) {
          return;
        }
        const last = this.artworks[this.artworks.length - 1];
        this.artworks = [...this.artworks, { ...last, key: this.artworks.length + 1, name: `${last.name || "新作品"}（复制）` }];
      },
      removeArtwork(key) {
        this.artworks = this.artworks.filter((item) => item.key !== key).map((item, index) => ({ ...item, key: index + 1 }));
      },
      removeLastArtwork() {
        if (!this.artworks.length) {
          return;
        }
        this.removeArtwork(this.artworks[this.artworks.length - 1].key);
      },
      fillSample(record) {
        record.name = record.name || "拟征集作品";
        record.category = record.category || "中国画";
        record.author = record.author || "待填写";
        record.size = record.size || "待填写";
        record.year = record.year || "待填写";
        record.form = record.form || "镜片";
        record.source = record.source || "征集项目";
        record.image = "有";
      },
      addAttachment() {
        this.attachments = [...this.attachments, createAttachment(this.attachments.length + 1)];
      },
      mockUpload(record) {
        record.status = "已上传";
        record.size = record.size === "--" ? "0.5 MB" : record.size;
        this.$message.success(`已完成 ${record.name} 的模拟上传`);
      },
      renameAttachment(record) {
        record.name = `${record.type}-${record.key}.pdf`;
        this.$message.success("附件名称已按规范更新");
      },
      attachmentStatusColor(status) {
        return {
          已上传: "green",
          待上传: "gold",
          待审核: "processing"
        }[status] || "default";
      },
      buildProject(approvalStatus, stage, stepIndex, currentTask) {
        return createAcquisitionProjectDraft({
          ...this.form,
          approvalStatus,
          stage,
          stepIndex,
          currentTask,
          approvalNode: stage,
          archiveStatus: approvalStatus === "草稿" ? "未归档" : "整理中",
          artworks: this.artworks,
          attachments: this.attachments
        });
      },
      saveDraftProject() {
        const project = this.buildProject("草稿", "组建征集档案", 0, "等待补充申请信息");
        saveAcquisitionProject(project);
        this.$message.success("征集项目草稿已保存");
        this.$router.push({ path: "/acquisition/detail", query: { code: project.code, from: "create" } });
      },
      submitProject() {
        const project = this.buildProject("待审核", "上传专家意见表", 1, "等待上传专家意见表并提交审核");
        saveAcquisitionProject(project);
        this.$message.success("征集项目已提交，已进入审核列表");
        this.$router.push({ path: "/acquisition/detail", query: { code: project.code, from: "create" } });
      }
    }
  };
  </script>
  
  <style scoped>
  .summary-row {
    margin-bottom: 16px;
  }
  
  .summary-card {
    overflow: hidden;
    border-radius: 9px;
    background:
      radial-gradient(circle at top right, rgba(79, 150, 255, 0.16), transparent 32%),
      linear-gradient(145deg, #ffffff 0%, #f5faff 100%);
  }
  
  .summary-label {
    color: #6f8099;
    font-size: 13px;
  }
  
  .summary-value {
    margin-top: 10px;
    color: #173b67;
    font-size: 26px;
    font-weight: 700;
  }
  
  .summary-meta {
    margin-top: 8px;
    color: #7f8fa8;
    line-height: 1.6;
  }
  
  .apply-steps {
    margin-bottom: 16px;
  }
  
  .form-grid {
    row-gap: 12px;
  }
  
  .field-label {
    margin-bottom: 6px;
    color: #4f607a;
    font-size: 13px;
    font-weight: 600;
  }
  
  .table-toolbar {
    display: flex;
    gap: 8px;
  }
  
  .flow-card {
    background:
      radial-gradient(circle at top right, rgba(255, 183, 77, 0.16), transparent 28%),
      linear-gradient(180deg, #fffdfa 0%, #fff8ef 100%);
  }
  
  .flow-legend {
    margin-bottom: 14px;
    color: #7f725d;
    line-height: 1.6;
  }
  
  .flow-group + .flow-group {
    margin-top: 18px;
  }
  
  .flow-group-title {
    margin-bottom: 10px;
    color: #705948;
    font-size: 13px;
    font-weight: 700;
  }
  
  .flow-node {
    margin-bottom: 8px;
    padding: 10px 12px;
    border: 1px solid #e9d9ca;
    border-radius: 7px;
    background: rgba(255, 255, 255, 0.9);
    color: #5f5248;
    line-height: 1.6;
  }
  
  .flow-node--common {
    border-color: #d8e5f8;
    background: #f7fbff;
    color: #45628a;
  }
  
  .flow-node--free {
    border-color: #ffe0b6;
  }
  
  .flow-node--paid {
    border-color: #d9dcff;
    background: #fbfbff;
  }
  
  .tip-row + .tip-row {
    margin-top: 12px;
  }
  
  .tip-row__title {
    color: #27466f;
    font-weight: 700;
  }
  
  .tip-row__desc {
    margin-top: 4px;
    color: #73839b;
    line-height: 1.6;
  }
  
  .table-actions {
    display: flex;
    gap: 8px;
    flex-wrap: nowrap;
    white-space: nowrap;
  }
  
  .table-button {
    border: 0;
  }
  </style>
  