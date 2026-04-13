<template>
    <div class="compact-form-page person-access-form-page" style="padding: 20px;">
      <PageHeaderCard
        title="人员进出库申请"
        description="填写人员进出库申请信息，补充进库、离库时间和事由后进入审批流程。"
      />
  
      <a-card class="page-card" :bordered="false">
        <a-steps :current="activeStep" size="small">
          <a-step v-for="item in steps" :key="item" :title="item" />
        </a-steps>
      </a-card>
  
      <a-card class="page-card" :bordered="false">
        <a-row :gutter="16">
          <a-col :xl="6" :md="12">
            <div class="field-block field-block--stack">
              <label>单号</label>
              <a-input v-model="form.recordNo" disabled placeholder="系统自动生成" />
            </div>
          </a-col>
  
          <a-col :xl="6" :md="12">
            <div class="field-block field-block--stack">
              <label>入库人员</label>
              <a-input v-model="form.personName" placeholder="入库人员" />
            </div>
          </a-col>
  
          <a-col :xl="6" :md="12">
            <div class="field-block field-block--stack">
              <label>进库时间</label>
              <a-input v-model="form.entryTime" placeholder="进库时间" />
            </div>
          </a-col>
  
          <a-col :xl="6" :md="12">
            <div class="field-block field-block--stack">
              <label>离库时间</label>
              <a-input v-model="form.leaveTime" placeholder="离库时间" />
            </div>
          </a-col>
  
          <a-col :span="24">
            <div class="field-block field-block--stack">
              <label>事由</label>
              <a-textarea v-model="form.reason" :rows="8" placeholder="事由" />
            </div>
          </a-col>
        </a-row>
      </a-card>
  
      <div class="form-page-footer">
        <a-button class="soft-action" @click="goBack">取消</a-button>
        <a-button type="primary" class="ocean-action" @click="saveAndNext">下一步</a-button>
      </div>
    </div>
  </template>
  
  <script>
  import PageHeaderCard from "@/component/PageHeaderCard.vue";
  import { createPersonAccessForm, getPersonAccessApplication, savePersonAccessApplication } from "../../mock/personnelAccessData";
  
  export default {
    name: "PersonAccessApplyForm",
    components: {
      PageHeaderCard
    },
    data() {
      return {
        steps: ["填写申请表", "审批流程", "打印并上传审批表"],
        activeStep: 0,
        form: createPersonAccessForm()
      };
    },
    created() {
      this.syncRecord();
    },
    watch: {
      $route() {
        this.syncRecord();
      }
    },
    methods: {
      syncRecord() {
        const recordNo = this.$route.query.recordNo;
        if (!recordNo) {
          this.form = createPersonAccessForm();
          this.activeStep = 0;
          return;
        }
  
        const record = getPersonAccessApplication(recordNo);
        if (record) {
          this.form = { ...record };
        } else {
          this.form = createPersonAccessForm();
        }
        this.activeStep = 0;
      },
      goBack() {
        this.$router.push("/personnel/apply");
      },
      saveAndNext() {
        if (!this.form.personName) {
          this.$message.warning("请先填写入库人员");
          return;
        }
        if (!this.form.entryTime) {
          this.$message.warning("请先填写进库时间");
          return;
        }
        if (!this.form.leaveTime) {
          this.$message.warning("请先填写离库时间");
          return;
        }
        if (!this.form.reason) {
          this.$message.warning("请先填写事由");
          return;
        }
  
        savePersonAccessApplication({
          ...this.form,
          status: "新增"
        });
        this.$message.success("申请表已保存，可继续进入审批流程");
        this.$router.push("/personnel/apply");
      }
    }
  };
  </script>
  
  <style scoped>
  .person-access-form-page .page-card {
    margin-bottom: 16px;
  }
  
  .form-page-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }
  </style>
  