<template>
  <div class="insurance-calculator">
    <el-row gutter="20">
      <!-- 输入卡片 -->
      <el-col :span="12">
        <el-card>
          <h3>输入参数</h3>
          <el-form :model="form" label-width="120px">
            <el-form-item label="保费金额">
              <el-input
                v-model="form.premiumAmount"
                type="number"
                placeholder="请输入保费金额"
              ></el-input>
            </el-form-item>
            <el-form-item label="起保日期">
              <el-date-picker
                v-model="form.startDate"
                type="date"
                placeholder="请选择起保日期"
              ></el-date-picker>
            </el-form-item>
            <el-form-item label="点数(%)">
              <el-input v-model="form.points" type="number" placeholder="请输入点数(%)"></el-input>
            </el-form-item>
            <div>
              <el-button type="primary" @click="calculate">计算退保金额</el-button>
              <el-button @click="resetForm">重置</el-button>
            </div>
          </el-form>
        </el-card>
      </el-col>

      <!-- 结果卡片 -->
      <el-col :span="12">
        <el-card>
          <h3>计算结果</h3>
          <el-row>
            <el-col :span="12">
              <el-form-item label="大约退保金额">
                <el-input v-model="result.estimatedPremium" disabled></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="大约退保个金">
                <el-input v-model="result.estimatedRefund" disabled></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="24">
              <el-form-item label="已使用天数">
                <el-input v-model="result.usedDays" disabled></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
export default {
  data() {
    return {
      form: {
        premiumAmount: 3000, // 保费金额
        startDate: "2025-09-26", // 起保日期
        points: 25, // 点数
      },
      result: {
        estimatedPremium: 0, // 大约退保金额
        estimatedRefund: 0, // 大约退保个金
        usedDays: 0, // 已使用天数
      },
    };
  },
  methods: {
    calculate() {
      // 获取当前日期
      const today = new Date();
      const startDate = new Date(this.form.startDate);
      const premiumAmount = parseFloat(this.form.premiumAmount);
      const points = parseFloat(this.form.points);

      // 计算已使用天数
      const usedDays = Math.floor((today - startDate) / (1000 * 60 * 60 * 24));

      // 计算剩余天数
      const remainingDays = Math.max(0, 365 - usedDays);

      // 计算大约退保金额
      const estimatedPremium =
        Math.floor(((premiumAmount / 365) * (remainingDays + 1)) / 100) * 100;

      // 计算大约退保个金
      const estimatedRefund = Math.floor((estimatedPremium * points) / 100);

      this.result = {
        estimatedPremium, // 大约退保金额
        estimatedRefund, // 大约退保个金
        usedDays, // 已使用天数
      };
    },
    resetForm() {
      // 重置表单数据
      this.form = {
        premiumAmount: 3000,
        startDate: "2025-09-26",
        points: 25,
      };
      this.result = {
        estimatedPremium: 0,
        estimatedRefund: 0,
        usedDays: 0,
      };
    },
  },
};
</script>

<style scoped>
.insurance-calculator {
  padding: 20px;
}

.el-card {
  padding: 20px;
  margin-bottom: 20px;
}

h3 {
  margin-bottom: 20px;
}

.el-button {
  margin-right: 10px;
}
</style>
