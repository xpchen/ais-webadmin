<template>
  <div class="app-container">
    <!-- 搜索区域 -->
    <div class="search-container">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item label="关键字" prop="keywords">
          <el-input
            v-model="queryParams.keywords"
            placeholder="请输入电话号码或保险公司名称"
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
          <el-button type="success" icon="plus" @click="handleOpenDialog()">新增电话信息</el-button>
          <el-button type="primary" icon="upload" @click="handleExport">导出</el-button>
          <el-button type="warning" icon="download" @click="handleImportClick">导入</el-button>
        </div>
      </div>

      <!-- 电话信息表格 -->
      <el-table
        ref="dataTableRef"
        v-loading="loading"
        :data="phoneData"
        highlight-current-row
        class="data-table__content"
        :border="true"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column key="phoneNumber" label="电话号码" prop="phoneNumber" min-width="100" />
        <el-table-column
          key="insuranceCompany"
          label="保险公司"
          prop="insuranceCompany"
          min-width="100"
        />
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

    <!-- 电话信息表单弹窗 -->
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
        <el-form-item label="电话号码" prop="phoneNumber">
          <el-input v-model="formData.phoneNumber" placeholder="请输入电话号码" :maxlength="20" />
        </el-form-item>
        <el-form-item label="保险公司" prop="insuranceCompany">
          <el-input
            v-model="formData.insuranceCompany"
            placeholder="请输入保险公司名称"
            :maxlength="100"
          />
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
import PhoneInfoAPI, { PhoneInfoPageVO } from "@/api/insurance/phone-info-api";
import { ElMessage, ElMessageBox } from "element-plus";

const loading = ref(false);
const total = ref(0);
const phoneData = ref<PhoneInfoPageVO[]>([]);
const dialog = reactive({
  title: "",
  visible: false,
});
const importFileInput = ref();
const formData = reactive({
  id: undefined,
  phoneNumber: "",
  insuranceCompany: "",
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
  phoneNumber: [{ required: true, message: "请输入电话号码", trigger: "blur" }],
  insuranceCompany: [{ required: true, message: "请输入保险公司", trigger: "blur" }],
});

const fetchData = async () => {
  loading.value = true;
  const { pageNum, pageSize, keywords } = queryParams;
  const response = await PhoneInfoAPI.getPage({
    pageNum,
    pageSize,
    keywords,
  });
  phoneData.value = response.list;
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
    dialog.title = "修改电话信息";
    PhoneInfoAPI.getFormData(id).then((data) => {
      Object.assign(formData, data);
    });
  } else {
    dialog.title = "新增电话信息";
    formData.id = undefined;
    formData.phoneNumber = "";
    formData.insuranceCompany = "";
  }
};

const handleSubmit = async () => {
  if (formData.id) {
    await PhoneInfoAPI.update(formData.id, formData);
    ElMessage.success("修改成功");
  } else {
    await PhoneInfoAPI.create(formData);
    ElMessage.success("新建成功");
  }
  handleCloseDialog();
  fetchData();
};

const handleDelete = async (id: string) => {
  ElMessageBox.confirm("确认删除该电话信息?", "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(async () => {
    await PhoneInfoAPI.deleteById(id);
    ElMessage.success("删除成功");
    fetchData();
  });
};

const handleExport = async () => {
  await PhoneInfoAPI.exportData();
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
    await PhoneInfoAPI.importData(formData); // 调用后端接口进行导入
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
