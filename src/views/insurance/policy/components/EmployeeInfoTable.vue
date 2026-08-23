<template>
  <div class="app-container">
    <!-- 搜索区域 -->
    <div class="search-container">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item label="关键字" prop="keywords">
          <el-input
            v-model="queryParams.keywords"
            placeholder="请输入账号或操作员名称"
            clearable
            @keyup.enter="handleQuery"
          />
        </el-form-item>

        <el-form-item class="search-buttons">
          <el-button type="primary" icon="search" @click="handleQuery">搜索</el-button>
          <el-button icon="refresh" @click="handleResetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    <!-- 文件选择按钮 -->
    <input
      ref="importFileInput"
      type="file"
      style="display: none"
      accept=".xlsx,.xls,.csv"
      @change="handleFileChange"
    />
    <el-card shadow="hover" class="data-table">
      <div class="data-table__toolbar">
        <div class="data-table__toolbar--actions">
          <el-button type="success" icon="plus" @click="handleOpenDialog()">新增账号信息</el-button>
          <el-button type="primary" icon="upload" @click="handleExport">导出</el-button>
          <el-button type="warning" icon="download" @click="handleImportClick">导入</el-button>
        </div>
      </div>

      <!-- 账号信息表格 -->
      <el-table
        ref="dataTableRef"
        v-loading="loading"
        :data="accountData"
        highlight-current-row
        class="data-table__content"
        :border="true"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column key="accountNumber" label="账号" prop="accountNumber" min-width="100" />
        <el-table-column key="operatorName" label="操作员" prop="operatorName" min-width="100" />
        <el-table-column key="password" label="密码" prop="password" min-width="100" />
        <el-table-column fixed="right" label="操作" width="220">
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              link
              icon="edit"
              @click="handleOpenDialog(scope.row.id)"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              size="small"
              link
              icon="delete"
              @click="handleDelete(scope.row.id)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <pagination
        v-if="total > 0"
        v-model:total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="fetchData"
      />
    </el-card>

    <!-- 账号信息表单弹窗 -->
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="500px"
      @close="handleCloseDialog"
    >
      <el-form
        ref="dataFormRef"
        :model="formData"
        :rules="rules"
        label-suffix=":"
        label-width="100px"
      >
        <el-form-item label="账号" prop="accountNumber">
          <el-input v-model="formData.accountNumber" placeholder="请输入账号" :maxlength="50" />
        </el-form-item>
        <el-form-item label="操作员" prop="operatorName">
          <el-input v-model="formData.operatorName" placeholder="请输入操作员" :maxlength="100" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="formData.password" placeholder="请输入密码" :maxlength="100" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handleSubmit">确定</el-button>
          <el-button @click="handleCloseDialog">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from "vue";
import AccountPasswordInfoAPI, {
  AccountPasswordInfoPageVO,
} from "@/api/insurance/account-password-info-api";
import { ElMessage, ElMessageBox } from "element-plus";

const loading = ref(false);
const total = ref(0);
const accountData = ref<AccountPasswordInfoPageVO[]>([]);
const dialog = reactive({
  title: "",
  visible: false,
});
const importFileInput = ref();
const formData = reactive({
  id: undefined,
  accountNumber: "",
  operatorName: "",
  password: "",
});

const selectIds = ref<number[]>([]);

function handleSelectionChange(selection: any) {
  selectIds.value = selection.map((item: any) => item.id);
}

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  keywords: "",
});

const rules = reactive({
  accountNumber: [{ required: true, message: "请输入账号", trigger: "blur" }],
  operatorName: [{ required: true, message: "请输入操作员", trigger: "blur" }],
  password: [{ required: true, message: "请输入密码", trigger: "blur" }],
});

const fetchData = async () => {
  loading.value = true;
  const { pageNum, pageSize, keywords } = queryParams;
  const response = await AccountPasswordInfoAPI.getPage({
    pageNum,
    pageSize,
    keywords,
  });
  accountData.value = response.list;
  total.value = response.total;
  loading.value = false;
};

const handleQuery = () => {
  queryParams.pageNum = 1;
  fetchData();
};

const handleResetQuery = () => {
  queryParams.pageNum = 1;
  queryParams.keywords = "";
  fetchData();
};

const handleOpenDialog = (id?: string) => {
  dialog.visible = true;
  if (id) {
    dialog.title = "修改账号信息";
    AccountPasswordInfoAPI.getFormData(id).then((data) => {
      Object.assign(formData, data);
    });
  } else {
    dialog.title = "新增账号信息";
    formData.id = undefined;
    formData.accountNumber = "";
    formData.operatorName = "";
    formData.password = "";
  }
};

const handleSubmit = async () => {
  if (formData.id) {
    await AccountPasswordInfoAPI.update(formData.id, formData);
    ElMessage.success("修改成功");
  } else {
    await AccountPasswordInfoAPI.create(formData);
    ElMessage.success("新建成功");
  }
  handleCloseDialog();
  fetchData();
};

const handleDelete = async (id: string) => {
  ElMessageBox.confirm("确认删除该账号?", "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(async () => {
    await AccountPasswordInfoAPI.deleteById(id);
    ElMessage.success("删除成功");
    fetchData();
  });
};

const handleExport = async () => {
  await AccountPasswordInfoAPI.exportData();
};

onMounted(() => {
  fetchData();
});

function handleCloseDialog() {
  dialog.visible = false;
  console.log("关闭对话框");
}

const handleImportClick = () => {
  // 触发文件选择框点击
  const inputElement = importFileInput.value as HTMLInputElement;
  inputElement.click();
};

const handleFileChange = async (event: Event) => {
  const inputElement = event.target as HTMLInputElement;
  const file = inputElement.files?.[0];
  if (!file) {
    ElMessage.error("请选择文件");
    return;
  }
  // 如果选择了文件，执行上传操作
  const formData = new FormData();
  formData.append("file", file);
  try {
    await AccountPasswordInfoAPI.importData(formData); // 调用后端接口进行导入
    ElMessage.success("导入成功");
    fetchData(); // 刷新数据
  } catch (error) {
    console.log(error);
    ElMessage.error("导入失败");
  }
};
</script>

<style scoped>
.app-container {
  padding: 20px;
}

.search-container {
  margin-bottom: 20px;
}

.data-table__toolbar {
  margin-bottom: 20px;
}

.data-table__toolbar--actions {
  display: flex;
  gap: 10px;
}

.dialog-footer {
  text-align: right;
}
</style>
