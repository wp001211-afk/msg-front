<template>
  <div id="app">
    <a-locale-provider :locale="zhCN">
    <router-view />
  </a-locale-provider>
    <theme-picker />
  </div>
</template>

<script>
import ThemePicker from "@/components/ThemePicker"
import zhCN from "ant-design-vue/lib/locale-provider/zh_CN";

export default {
  name: "App",
  components: { ThemePicker },
  data() {
    return {
      zhCN
    };
  }
}
</script>
<style scoped>
#app .theme-picker {
  display: none;
}
</style>

