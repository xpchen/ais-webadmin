<!-- 车险保单管理 -->
<template>
  <div class="app-container">
    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover" class="stats-card">
          <div class="stats-title">总数量</div>
          <div class="stats-number stats-blue">{{ stats.totalCount ?? 0 }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stats-card">
          <div class="stats-title">30天内到期</div>
          <div class="stats-number stats-orange">{{ total }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stats-card">
          <div class="stats-title">本月新增</div>
          <div class="stats-number stats-green">{{ stats.newThisMonth ?? 0 }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stats-card">
          <div class="stats-title">需要报价</div>
          <div class="stats-number stats-cyan">{{ needToQuoteTotalCount ?? 0 }}</div>
        </el-card>
      </el-col>
    </el-row>

    <div class="search-container">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-row :gutter="16">
          <!-- 需要报价的业务员 -->
          <el-col :span="4">
            <el-form-item label="无需报价" prop="noQuotePersons">
              <el-select
                v-model="queryParams.noQuotePersons"
                placeholder="请选择要排除的业务员"
                clearable
                filterable
                multiple
                @keyup.enter="handleQuery"
              >
                <el-option
                  v-for="op in salemanOptions"
                  :key="op.value"
                  :label="op.label"
                  :value="op.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <!-- 需要报价的业务员 -->
          <el-col :span="4">
            <el-form-item label="需要报价" prop="quotePersons">
              <el-select
                v-model="queryParams.quotePersons"
                placeholder="请选择报价的业务员"
                filterable
                multiple
                clearable
                @keyup.enter="handleQuery"
              >
                <el-option
                  v-for="op in salemanOptions"
                  :key="op.value"
                  :label="op.label"
                  :value="op.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <!-- 车辆种类 -->
          <el-col :span="4">
            <el-form-item label="车辆种类" prop="vehicleType">
              <el-input
                v-model="queryParams.vehicleType"
                placeholder="请输入车辆种类"
                clearable
                @keyup.enter="handleQuery"
              />
            </el-form-item>
          </el-col>

          <!-- 车牌号 -->
          <el-col :span="4">
            <el-form-item label="车牌号" prop="licensePlate">
              <el-input
                v-model="queryParams.licensePlate"
                placeholder="请输入车牌号"
                clearable
                @keyup.enter="handleQuery"
              />
            </el-form-item>
          </el-col>
          <!-- 被保人 -->
          <el-col :span="4">
            <el-form-item label="被保人" prop="insuredPerson">
              <el-input
                v-model="queryParams.insuredPerson"
                placeholder="请输入被保人"
                clearable
                @keyup.enter="handleQuery"
              />
            </el-form-item>
          </el-col>

          <!-- 报价状态 -->
          <el-col :span="4">
            <el-form-item label="报价状态" prop="quoteStatus">
              <el-select
                v-model="queryParams.quoteStatus"
                placeholder="请选择"
                clearable
                style="width: 160px"
              >
                <el-option label="未报价" value="no" />
                <el-option label="已报价" value="yes" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="12">
          <!-- 商业险起保日 -->
          <el-col :span="6">
            <el-form-item label="商业险起保日" prop="dateRange">
              <el-date-picker
                v-model="commercialDateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="YYYY-MM-DD"
                clearable
              />
            </el-form-item>
          </el-col>

          <!-- 交强险起保日 -->
          <el-col :span="6">
            <el-form-item label="交强险起保日" prop="dateRange">
              <el-date-picker
                v-model="mandatoryDateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="YYYY-MM-DD"
                clearable
              />
            </el-form-item>
          </el-col>

          <!-- 年份 -->
          <el-col :span="4">
            <el-form-item label="年份" prop="yearType">
              <el-select
                v-model="queryParams.yearType"
                placeholder="请选择"
                clearable
                style="width: 160px"
              >
                <el-option :label="getYearLabel('thisYearStatus')" value="thisYearStatus" />
                <el-option :label="getYearLabel('lastYearStatus')" value="lastYearStatus" />
                <el-option
                  :label="getYearLabel('yearBeforeLastStatus')"
                  value="yearBeforeLastStatus"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <!-- 保单状态 -->
          <el-col :span="4">
            <el-form-item label="保单状态" prop="yearTypeValue">
              <el-input v-model="queryParams.yearTypeValue" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="已指派" prop="assigned">
              <el-select v-model="queryParams.assigned" clearable style="width: 115px">
                <el-option label="是" :value="true" />
                <el-option label="否" :value="false" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="指派给" prop="assigneeId">
              <el-select
                v-model="queryParams.assigneeId"
                placeholder="请选择业务员"
                filterable
                clearable
                style="width: 100%"
              >
                <el-option
                  v-for="op in userOptions"
                  :key="op.value"
                  :label="op.label"
                  :value="op.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <!-- 搜索按钮 -->
          <el-col :span="4">
            <el-form-item class="search-buttons">
              <el-button type="primary" icon="search" @click="handleQuery">搜索</el-button>
              <el-button icon="refresh" @click="handleResetQuery">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <el-card shadow="hover" class="data-table">
      <div class="data-table__toolbar">
        <div class="data-table__toolbar--actions">
          <el-button
            v-hasPerm="['sys:policy:add']"
            type="success"
            icon="plus"
            @click="handleOpenDialog()"
          >
            新增
          </el-button>
          <el-button
            v-hasPerm="['sys:policy:dataExport']"
            type="primary"
            icon="Download"
            @click="exportData()"
          >
            导出
          </el-button>
          <el-button
            type="warning"
            icon="User"
            :disabled="selectIds.length === 0"
            @click="openAssignDialog"
          >
            指派
          </el-button>
          <el-button
            type="danger"
            icon="RefreshLeft"
            :disabled="selectIds.length === 0"
            @click="handleResetAssign"
          >
            重置指派
          </el-button>
        </div>
      </div>

      <el-table
        ref="dataTableRef"
        v-loading="loading"
        :data="pageData"
        highlight-current-row
        class="data-table__content"
        :border="true"
        @sort-change="handleSortChange"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="90">
          <template #header>
            <div class="sel-header" @click.stop>
              <el-checkbox
                :model-value="isAllSelected"
                :indeterminate="isIndeterminate"
                @change="onToggleAll"
              />
              <el-button link size="small" @click.stop="handleInvertSelection">反选</el-button>
              <el-button link size="small" @click.stop="handleClearSelection">清空</el-button>
            </div>
          </template>
        </el-table-column>
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column
          key="commercialStartDate"
          label="商业险起保日"
          prop="commercialStartDate"
          min-width="140"
          sortable
        >
          <template #default="{ row }">
            {{ formatDate(row.commercialStartDate) }}
          </template>
        </el-table-column>
        <el-table-column
          key="mandatoryStartDate"
          label="交强险起保日"
          prop="mandatoryStartDate"
          min-width="140"
          sortable
        >
          <template #default="{ row }">
            {{ formatDate(row.mandatoryStartDate) }}
          </template>
        </el-table-column>
        <el-table-column key="licensePlate" label="车牌号" prop="licensePlate" min-width="120" />
        <el-table-column key="insuredPerson" label="被保人" prop="insuredPerson" min-width="120" />
        <el-table-column key="businessman1" label="业务员" prop="businessman1" min-width="100" />
        <el-table-column key="businessman2" label="业务员2" prop="businessman2" min-width="100" />
        <el-table-column
          key="yearBeforeLastStatus"
          :label="getYearLabel('yearBeforeLastStatus')"
          prop="yearBeforeLastStatus"
          width="100"
        />
        <el-table-column
          key="lastYearStatus"
          :label="getYearLabel('lastYearStatus')"
          prop="lastYearStatus"
          width="100"
        />
        <el-table-column
          key="thisYearStatus"
          :label="getYearLabel('thisYearStatus')"
          prop="thisYearStatus"
          width="100"
        />
        <el-table-column key="quoteStatus" label="报价状态" prop="quoteStatus" min-width="100">
          <template #default="{ row }">
            <el-switch
              v-model="row.quoteStatus"
              :active-value="'yes'"
              :inactive-value="'no'"
              @change="handleQuoteStatusChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column key="vehicleType" label="车辆种类" prop="vehicleType" min-width="100" />
        <el-table-column key="seatingCapacity" label="座位数" prop="seatingCapacity" width="80" />
        <el-table-column key="vehicleAge" label="车龄" prop="vehicleAge" width="80" />

        <el-table-column
          key="specialRemark"
          label="特殊情况备注"
          prop="specialRemark"
          min-width="160"
          show-overflow-tooltip
        />
        <el-table-column
          key="assigneeNicknames"
          label="指派给"
          prop="assigneeNicknames"
          width="80"
        />
        <el-table-column fixed="right" label="操作" width="200">
          <template #default="scope">
            <el-button
              v-hasPerm="['sys:policy:view']"
              type="primary"
              size="small"
              link
              icon="edit"
              @click="viewDetail(scope.row.id)"
            >
              详情
            </el-button>
            <el-button
              type="primary"
              size="small"
              link
              icon="Picture"
              @click="openMediaDialog(scope.row)"
            >
              影像资料
            </el-button>
            <el-button
              v-hasPerm="['sys:policy:update']"
              type="primary"
              size="small"
              link
              icon="edit"
              @click="handleOpenDialog(scope.row.id)"
            >
              编辑
            </el-button>
            <el-button
              v-hasPerm="['sys:policy:delete']"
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

      <pagination
        v-if="total > 0"
        v-model:total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="fetchData"
      />
    </el-card>
    <!-- 影像资料弹窗 -->
    <el-dialog
      v-model="mediaDialog.visible"
      :title="`影像资料 - ${mediaDialog.headTitle}`"
      width="760px"
      destroy-on-close
      @close="closeMediaDialog"
    >
      <div style="margin-bottom: 10px">
        <el-upload
          ref="mediaUploadRef"
          :auto-upload="false"
          :limit="5"
          :on-change="onMediaFileChange"
          :file-list="mediaUploadFiles"
          multiple
          drag
        >
          <i class="el-icon--upload"></i>
          <div class="el-upload__text">
            拖拽文件到此或
            <em>点击选择</em>
          </div>
          <template #tip>
            <div class="el-upload__tip">
              支持常见图片/文档（jpg/png/pdf/docx/xlsx等），单次最多5个
            </div>
          </template>
        </el-upload>

        <div style="margin-top: 8px; text-align: right">
          <el-button type="primary" :loading="mediaUploading" @click="submitMediaUpload">
            上传
          </el-button>
        </div>
      </div>

      <el-table
        v-loading="mediaLoading"
        :data="mediaList"
        size="small"
        :border="true"
        :header-cell-style="{ fontWeight: 700 }"
      >
        <el-table-column label="#" type="index" width="60" />
        <el-table-column label="预览" width="100">
          <template #default="{ row }">
            <el-image
              v-if="row.mime?.startsWith('image/')"
              :src="row.url"
              :preview-src-list="[row.url]"
              :preview-teleported="true"
              fit="cover"
              style="width: 64px; height: 48px; border-radius: 6px"
            />
            <el-tag v-else type="info" size="small">{{ row.ext?.toUpperCase() || "FILE" }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="文件名" prop="name" min-width="180" show-overflow-tooltip />
        <el-table-column label="大小" width="100">
          <template #default="{ row }">{{ formatSize(row.size) }}</template>
        </el-table-column>
        <el-table-column label="上传时间" min-width="160">
          <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button size="small" link icon="View" @click="previewMedia(row)">预览</el-button>
            <el-button size="small" link icon="Download" @click="downloadMedia(row)">
              下载
            </el-button>
            <el-button size="small" link type="danger" icon="Delete" @click="removeMedia(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="closeMediaDialog">关闭</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="assignDialog.visible" title="批量指派" width="520px" destroy-on-close>
      <el-form label-width="100px">
        <el-form-item label="指派给" required>
          <el-select
            v-model="assignDialog.assigneeId"
            placeholder="请选择业务员"
            filterable
            clearable
            style="width: 100%"
          >
            <el-option
              v-for="op in userOptions"
              :key="op.value"
              :label="op.label"
              :value="op.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="已选数量">
          <el-tag type="info">{{ selectIds.length }} 条</el-tag>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="assignDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="assignDialog.loading" @click="submitAssign">
          确认指派
        </el-button>
      </template>
    </el-dialog>
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="700px"
      @close="handleCloseDialog"
    >
      <el-form
        ref="dataFormRef"
        :model="formData"
        :rules="rules"
        label-suffix=":"
        :inline="false"
        label-width="120px"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="车牌" prop="licensePlate">
              <el-input v-model="formData.licensePlate" placeholder="请输入车牌号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="被保人" prop="insuredPerson">
              <el-input v-model="formData.insuredPerson" placeholder="请输入被保人" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="车架号(VIN)" prop="vehicleVin">
              <el-input v-model="formData.vehicleVin" placeholder="请输入车架号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="证件号码" prop="idNumber">
              <el-input v-model="formData.idNumber" placeholder="请输入证件号码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发动机号" prop="engineNumber">
              <el-input v-model="formData.engineNumber" placeholder="请输入发动机号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="contactPhone">
              <el-input v-model="formData.contactPhone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="车型" prop="vehicleModel">
              <el-input v-model="formData.vehicleModel" placeholder="请输入车型" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="车辆种类" prop="vehicleModel">
              <el-input v-model="formData.vehicleType" placeholder="请输入车辆种类" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="初登日期" prop="registrationDate">
              <el-date-picker
                v-model="formData.registrationDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="选择日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="商业险起保日" prop="commercialStartDate">
              <el-date-picker
                v-model="formData.commercialStartDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="选择日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="座位数" prop="seatingCapacity">
              <el-input-number
                v-model="formData.seatingCapacity"
                :min="1"
                :max="99"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="交强险起保日" prop="mandatoryStartDate">
              <el-date-picker
                v-model="formData.mandatoryStartDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="选择日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="核定载质量" prop="payloadCapacity">
              <el-input v-model="formData.payloadCapacity" placeholder="请输入核定载质量" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="业务员1" prop="businessman1">
              <el-select
                v-model="formData.businessman1"
                placeholder="请选择业务员"
                filterable
                clearable
              >
                <el-option
                  v-for="op in salemanOptions"
                  :key="op.value"
                  :label="op.label"
                  :value="op.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="整备质量" prop="curbWeight">
              <el-input v-model="formData.curbWeight" placeholder="请输入整备质量" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="业务员2" prop="businessman2">
              <el-select
                v-model="formData.businessman2"
                placeholder="请选择业务员"
                filterable
                clearable
              >
                <el-option
                  v-for="op in salemanOptions"
                  :key="op.value"
                  :label="op.label"
                  :value="op.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="排量" prop="engineDisplacement">
              <el-input v-model="formData.engineDisplacement" placeholder="请输入排量" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="报价状态" prop="quoteStatus">
              <el-select
                v-model="formData.quoteStatus"
                placeholder="请选择"
                clearable
                style="width: 100%"
              >
                <el-option label="未报价" value="no" />
                <el-option label="已报价" value="yes" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="功率" prop="enginePower">
              <el-input v-model="formData.enginePower" placeholder="请输入功率" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="签约状态" prop="status">
              <el-input v-model="formData.status" placeholder="请输入签约状态" clearable />
            </el-form-item>
          </el-col>

          <!-- 排量、核定载质量、整备质量、功率 -->
          <el-col :span="24">
            <el-form-item label="特殊情况备注" prop="specialRemark">
              <el-input
                v-model="formData.specialRemark"
                :rows="3"
                type="textarea"
                placeholder="请输入备注"
              />
            </el-form-item>
          </el-col>
        </el-row>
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
import type { CheckboxValueType } from "element-plus";
import dayjs from "dayjs";
defineOptions({ name: "InsurancePolicy", inheritAttrs: false });

import { ElMessage, ElMessageBox } from "element-plus";
// import { useDebounceFn } from "@vueuse/core";
import { ref, reactive, onMounted, watch } from "vue";

const router = useRouter();

/** 打开详情页 */
function viewDetail(id: number | string) {
  const sid = String(id);
  if (!/^\d+$/.test(sid)) return; // 可选：防御
  router.push({
    name: "policyDetail",
    params: { id: sid },
  });
}

import { computed } from "vue";

// 选择行（用于反选/全选状态计算）
const selectedRows = ref<any[]>([]);

function handleSelectionChange(selection: any[]) {
  selectedRows.value = selection || [];
  selectIds.value = (selection || []).map((item: any) => item.id);
}

// 头部 checkbox 状态（按“当前页数据”计算）
const isAllSelected = computed(() => {
  return pageData.value.length > 0 && selectedRows.value.length === pageData.value.length;
});

const isIndeterminate = computed(() => {
  return selectedRows.value.length > 0 && selectedRows.value.length < pageData.value.length;
});

function onToggleAll(val: CheckboxValueType) {
  const checked = Boolean(val);
  const table = dataTableRef.value;
  if (!table) return;

  if (checked) {
    if (!isAllSelected.value) table.toggleAllSelection();
  } else {
    table.clearSelection();
  }
}

function handleClearSelection() {
  const table = dataTableRef.value;
  if (!table) return;
  table.clearSelection();
}

function handleInvertSelection() {
  const table = dataTableRef.value;
  if (!table) return;

  const selectedSet = new Set(selectIds.value);
  pageData.value.forEach((row: any) => {
    table.toggleRowSelection(row, !selectedSet.has(row.id));
  });
}

// 指派弹窗
const assignDialog = reactive({
  visible: false,
  assigneeId: undefined as any,
  loading: false,
});

async function handleResetAssign() {
  if (!selectIds.value.length) {
    ElMessage.warning("请先勾选要重置的保单");
    return;
  }

  await ElMessageBox.confirm(
    `确认重置已选 ${selectIds.value.length} 条保单的指派信息？（将清空所有历史指派记录）`,
    "提示",
    { type: "warning" }
  );

  await InsurancePolicyAPI.resetAssignBatch({ policyIds: selectIds.value });

  ElMessage.success("重置指派成功");
  handleClearSelection();
  fetchData();
  fetchStats();
}

const userOptions = ref<OptionType[]>([]);

function openAssignDialog() {
  if (!selectIds.value.length) {
    ElMessage.warning("请先勾选要指派的保单");
    return;
  }
  assignDialog.assigneeId = undefined;
  assignDialog.visible = true;
}

async function submitAssign() {
  if (!assignDialog.assigneeId) {
    ElMessage.warning("请选择指派人");
    return;
  }
  assignDialog.loading = true;
  try {
    // 你后端按你之前的 insurance_policy_assignee_tasks 表，建议提供一个批量指派接口
    // 例如：POST /insurance/policy/assign/batch
    // body: { policyIds: number[], assigneeId: number }
    await InsurancePolicyAPI.batchAssign({
      policyIds: selectIds.value,
      assigneeId: assignDialog.assigneeId,
    });

    ElMessage.success("指派成功");
    assignDialog.visible = false;

    // 可选：指派后清空勾选并刷新
    handleClearSelection();
    fetchData();
    fetchStats();
  } finally {
    assignDialog.loading = false;
  }
}

const needToQuoteTotalCount = ref<number>(0);
const quotedTotalCount = ref<number>(0);

import InsurancePolicyAPI, {
  InsurancePolicyVO,
  InsurancePolicyForm,
  InsurancePolicyPageQuery,
  Option,
  MediaItem,
  MediaBindItem,
  YearType,
} from "@/api/insurance/insurance-api";
import FileAPI from "@/api/file-api";
import * as UserAPI from "@/api/system/user-api";

// 统计数据
const stats = reactive({
  totalCount: 0,
  expiringIn30Days: 0,
  newThisMonth: 0,
  needQuoteCount: 0,
});
const mediaDialog = reactive({
  visible: false,
  policyId: undefined as number | string | undefined,
  headTitle: "",
});
const mediaList = ref<MediaItem[]>([]);
const mediaLoading = ref(false);

const mediaUploadRef = ref();
const mediaUploadFiles = ref<any[]>([]);
const mediaUploading = ref(false);

// 动态获取年份列标签
function getYearLabel(yearType: YearType) {
  const currentYear = new Date().getFullYear();
  const yearLabels = {
    yearBeforeLastStatus: `${currentYear - 2}签约`, // 今年的前两年
    lastYearStatus: `${currentYear - 1}签约`, // 去年
    thisYearStatus: `${currentYear}签约`, // 今年
  };
  return yearLabels[yearType] || "";
}
function handleSortChange({ prop, order }: { prop: string; order: string }) {
  // 获取排序字段（prop）和排序方式（order，'ascending' 或 'descending'）
  console.log(`排序字段: ${prop}, 排序方式: ${order}`);

  // 构建查询参数
  // queryParams.sortField = prop; // 排序字段
  // queryParams.sortOrder = order === "ascending" ? "asc" : "desc"; // 排序方式
  queryParams.sortField = prop;
  queryParams.sortOrder = order === "ascending" ? "asc" : "desc"; // 排序方式
  // 调用后端 API 获取排序后的数据
  fetchData();
}

function openMediaDialog(row: any) {
  mediaDialog.policyId = row.id;
  mediaDialog.headTitle = `${row.licensePlate || row.insuredPerson || row.id}`;
  mediaDialog.visible = true;
  fetchMediaList();
}

function closeMediaDialog() {
  mediaDialog.visible = false;
  mediaDialog.policyId = undefined;
  mediaList.value = [];
  mediaUploadFiles.value = [];
}

async function fetchMediaList() {
  if (!mediaDialog.policyId) return;
  mediaLoading.value = true;
  try {
    const list = await InsurancePolicyAPI.getMediaList(mediaDialog.policyId);
    mediaList.value = list || [];
  } finally {
    mediaLoading.value = false;
  }
}

function onMediaFileChange(file: any, fileList: any[]) {
  mediaUploadFiles.value = fileList; // el-upload 自带的结构
}

async function submitMediaUpload() {
  if (!mediaDialog.policyId) return;
  if (!mediaUploadFiles.value?.length) {
    ElMessage.warning("请先选择文件");
    return;
  }
  mediaUploading.value = true;
  try {
    // 1) 先把文件传到文件中心
    const raws: File[] = mediaUploadFiles.value.map((f) => f.raw).filter(Boolean);
    const uploadedInfos = await Promise.all(raws.map((f) => FileAPI.uploadFile(f)));
    // 2) 组装 bind 参数
    const items: MediaBindItem[] = uploadedInfos.map((info, i) => {
      const f = raws[i];
      const name = info?.name || f.name;
      const ext = name.includes(".") ? name.split(".").pop() : undefined;
      return { name, url: info.url, size: f.size, mime: f.type, ext };
    });
    // 3) 调后端绑定
    await InsurancePolicyAPI.bindMedia(mediaDialog.policyId!, items);

    ElMessage.success("上传并绑定成功");
    mediaUploadFiles.value = [];
    await fetchMediaList();
  } finally {
    mediaUploading.value = false;
  }
}

function previewMedia(row: MediaItem) {
  if (!row?.url) return;
  // 简单处理：图片走 el-image 的 preview；非图片直接新窗口打开
  window.open(row.url, "_blank");
}

function downloadMedia(row: MediaItem) {
  if (!row?.url) return;
  // 简单下载：window.open；如需带鉴权可改成后端流下载
  window.open(row.url + (row.url.includes("?") ? "&" : "?") + "download=1", "_blank");
}

async function removeMedia(row: MediaItem) {
  await ElMessageBox.confirm(`确认删除「${row.name}」？`, "提示", { type: "warning" });
  if (!mediaDialog.policyId) return;
  await InsurancePolicyAPI.deleteMedia(mediaDialog.policyId, row.id);
  ElMessage.success("已删除");
  fetchMediaList();
}

// 工具：格式化文件大小
function formatSize(size?: number) {
  if (!size && size !== 0) return "";
  const kb = size / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(2)} MB`;
  const gb = mb / 1024;
  return `${gb.toFixed(2)} GB`;
}
// 工具：统一日期格式显示（空值容错）
function formatDate(v?: string) {
  if (!v) return "";
  const d = dayjs(v);
  return d.isValid() ? d.format("YYYY-MM-DD") : v;
}

// 拉取统计数据
async function fetchStats() {
  try {
    const s = await InsurancePolicyAPI.getStats();
    // 期望后端返回这四个字段；若名称不同可在此处做一次字段映射
    stats.totalCount = s?.totalCount ?? 0;
    stats.expiringIn30Days = s?.expiringIn30Days ?? 0;
    stats.newThisMonth = s?.newThisMonth ?? 0;
    stats.needQuoteCount = s?.needQuoteCount ?? 0;
  } catch (e) {
    // 静默失败，不影响页面其他功能
    console.warn("fetchStats failed", e);
  }
}
// Refs
const queryFormRef = ref();
const dataFormRef = ref();
const dataTableRef = ref();

// Loading & pagination
const loading = ref(false);
const selectIds = ref<number[]>([]);
const total = ref(0);
const salemanOptions = ref<Option[]>([]);

// Query model
const queryParams = reactive<InsurancePolicyPageQuery>({
  pageNum: 1,
  pageSize: 10,
  licensePlate: "",
  insuredPerson: "",
  quoteStatus: "",
  vehicleType: "",
  commercialStartDate: undefined,
  commercialEndDate: undefined,
  mandatoryStartDate: undefined,
  mandatoryEndDate: undefined,
  noQuotePersons: [],
  quotePersons: [],
  yearType: "lastYearStatus",
  yearTypeValue: undefined,
  remindMode: true,
  assigned: undefined,
  assigneeId: undefined,
});

// Date range helper
const commercialDateRange = ref<[string, string] | undefined>(undefined);
watch(commercialDateRange, (val) => {
  queryParams.commercialStartDate = val?.[0];
  queryParams.commercialEndDate = val?.[1];
});
const mandatoryDateRange = ref<[string, string] | undefined>(undefined);
watch(mandatoryDateRange, (val) => {
  queryParams.mandatoryStartDate = val?.[0];
  queryParams.mandatoryEndDate = val?.[1];
});
// Table data
const pageData = ref<InsurancePolicyVO[]>([]);

// Dialog for form
const dialog = reactive({ title: "", visible: false });

// Form data
const formData = reactive<InsurancePolicyForm>({
  id: undefined,
  licensePlate: "",
  insuredPerson: "",
  contactPhone: "",
  vehicleModel: "",
  commercialStartDate: undefined,
  mandatoryStartDate: undefined,
  quoteStatus: "",
  seatingCapacity: undefined,
  vehicleAge: undefined,
  status: "",
  vehicleVin: "",
  engineNumber: "",
  specialRemark: "",
  businessman2: "",
  businessman1: "",
  registrationDate: undefined,
  idNumber: "",
});

// Rules
const rules = reactive({
  licensePlate: [{ required: true, message: "请输入车牌号", trigger: "blur" }],
  insuredPerson: [{ required: true, message: "请输入被保人", trigger: "blur" }],
  // commercialStartDate: [{ required: true, message: "请选择商业险起保日", trigger: "change" }],
  // mandatoryStartDate: [{ required: true, message: "请选择交强险起保日", trigger: "change" }],
});

// Fetch data
function fetchData() {
  loading.value = true;
  isFetchingData.value = true; // 开始拉取数据时设置为 true
  InsurancePolicyAPI.getPage(queryParams)
    .then((data) => {
      // 你的 request 拦截器若已解包为 { list, total }，这里直接使用
      pageData.value = data.list;
      total.value = data.total;
      console.log(data);
      needToQuoteTotalCount.value = data.extra.needToQuoteTotalCount;
      quotedTotalCount.value = data.extra.quotedTotalCount;
    })
    .finally(() => {
      loading.value = false;
      isFetchingData.value = false;
    });
}

// Query
function handleQuery() {
  //queryParams.pageNum = 1;
  fetchData();
}

// Reset query
function handleResetQuery() {
  queryFormRef.value?.resetFields?.();
  commercialDateRange.value = undefined;
  mandatoryDateRange.value = undefined;
  queryParams.pageNum = 1;
  fetchData();
}

// Selection change
// function handleSelectionChange(selection: any) {
//   selectIds.value = selection.map((item: any) => item.id);
// }

// Open dialog
function handleOpenDialog(id?: number | string) {
  dialog.visible = true;
  if (id) {
    dialog.title = "修改车险保单";
    InsurancePolicyAPI.getFormData(id).then((data) => {
      Object.assign(formData, data);
      console.log(formData);
      formData.id = id;
    });
  } else {
    dialog.title = "新增车险保单";
    resetForm();
  }
}

// Submit form
function handleSubmit() {
  dataFormRef.value.validate((valid: any) => {
    if (!valid) return;

    loading.value = true;
    const id = formData.id;
    const action = id
      ? InsurancePolicyAPI.update(id, formData)
      : InsurancePolicyAPI.create(formData);
    action
      .then(() => {
        ElMessage.success(id ? "修改成功" : "新增成功");
        handleCloseDialog();
        handleQuery();
      })
      .finally(() => (loading.value = false));
  });
}

// Reset form
function resetForm() {
  dataFormRef.value?.resetFields?.();
  dataFormRef.value?.clearValidate?.();
  Object.assign(formData, {
    id: undefined,
    licensePlate: "",
    insuredPerson: "",
    contactPhone: "",
    vehicleModel: "",
    commercialStartDate: undefined,
    mandatoryStartDate: undefined,
    quoteStatus: "",
    seatingCapacity: undefined,
    vehicleAge: undefined,
    status: "",
    vehicleVin: "",
    engineNumber: "",
    specialRemark: "",
  });
}

// Close dialog
function handleCloseDialog() {
  dialog.visible = false;
  resetForm();
}

// Delete
function handleDelete(id: number | string) {
  ElMessageBox.confirm("确认删除该车险保单?", "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(() => {
    loading.value = true;
    InsurancePolicyAPI.deleteById(id)
      .then(() => {
        ElMessage.success("删除成功");
        handleQuery();
      })
      .finally(() => (loading.value = false));
  });
}

async function exportData() {
  await InsurancePolicyAPI.exportData(queryParams);
}

onMounted(async () => {
  await fetchStats();
  userOptions.value = await UserAPI.default.getOptions();
  const salemans = await InsurancePolicyAPI.getSalesmanOptions();
  salemanOptions.value = salemans;
  handleQuery();
});
const isFetchingData = ref(false); // 标记是否正在获取数据
async function handleQuoteStatusChange(row: any) {
  if (isFetchingData.value) return; // 如果正在获取数据，直接返回
  // 更新报价状态
  const updatedQuoteStatus = row.quoteStatus;
  try {
    // 假设你有一个 API 用来更新报价状态
    await InsurancePolicyAPI.updateQuoteStatus(row.id, updatedQuoteStatus);

    // 刷新表格数据
    ElMessage.success("报价状态更新成功");
  } catch (error) {
    // 出现错误时恢复原状态
    row.quoteStatus = row.quoteStatus === "yes" ? "no" : "yes";
    ElMessage.error("更新报价状态失败");
    console.log(error);
  }
}
</script>

<style scoped>
.data-table__toolbar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}
.data-table__toolbar--actions > * + * {
  margin-left: 8px;
}
.data-table__content {
  width: 100%;
}
.search-container {
  margin-bottom: 10px;
}

.stats-cards {
  margin-bottom: 12px;
}
.stats-card {
  border-radius: 14px;
}
.stats-title {
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 700;
  color: #7d8aa2;
}
.stats-number {
  font-size: 44px;
  font-weight: 800;
  line-height: 1;
}
.stats-blue {
  color: #1e6fff;
}
.stats-orange {
  color: #ffb300;
}
.stats-green {
  color: #1a936f;
}
.stats-cyan {
  color: #00bcd4;
}
</style>
