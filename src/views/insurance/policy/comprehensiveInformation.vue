<template>
  <div class="data-management">
    <!-- Tab Navigation -->
    <el-tabs v-model="activeTab" type="card">
      <el-tab-pane label="电话信息" name="phone">
        <PhoneInfoTable></PhoneInfoTable>
      </el-tab-pane>
      <el-tab-pane label="工号密码信息" name="employee">
        <EmployeeInfoTable></EmployeeInfoTable>
      </el-tab-pane>
      <el-tab-pane label="保险公司网点" name="branch">
        <BranchInfoTable></BranchInfoTable>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import { ref } from "vue"; // 使用 Vue 3 的 Composition API
import PhoneInfoTable from "./components/PhoneInfoTable.vue";
import EmployeeInfoTable from "./components/EmployeeInfoTable.vue";
import BranchInfoTable from "./components/BranchInfoTable.vue";

export default {
  name: "ComprehensiveInformation",
  components: {
    PhoneInfoTable,
    EmployeeInfoTable,
    BranchInfoTable,
  },
  setup() {
    const activeTab = ref("phone"); // 默认激活电话信息 Tab

    return {
      activeTab,
    };
  },
};
</script>

<style scoped>
.data-management {
  padding: 20px;
}
</style>
