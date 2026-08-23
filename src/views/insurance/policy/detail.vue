<template>
  <div class="page-container">
    <div class="page-header">
      <el-button link type="primary" @click="$router.back()">← 返回</el-button>
      <span class="title">保单详情</span>
      <span class="sub">ID：{{ id }}</span>
    </div>

    <el-card class="mt-12" shadow="always">
      <el-tabs v-model="activeTab">
        <!-- 基本信息 -->
        <el-tab-pane label="基本信息" name="base">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-descriptions v-if="form" :column="1" :border="true">
                <el-descriptions-item label="车牌">
                  {{ form.licensePlate || "-" }}
                </el-descriptions-item>
                <el-descriptions-item label="被保人">
                  {{ form.insuredPerson || "-" }}
                </el-descriptions-item>
                <el-descriptions-item label="证件号码">
                  {{ form.idNumber || "-" }}
                </el-descriptions-item>
                <el-descriptions-item label="联系电话">
                  {{ form.contactPhone || "-" }}
                </el-descriptions-item>
                <el-descriptions-item label="商业起保日">
                  {{ formatDate(form.commercialStartDate) }}
                </el-descriptions-item>
                <el-descriptions-item label="交强起保日">
                  {{ formatDate(form.mandatoryStartDate) }}
                </el-descriptions-item>
                <el-descriptions-item label="车辆种类">
                  {{ formatDate(form.vehicleType) }}
                </el-descriptions-item>
              </el-descriptions>
              <el-empty v-else description="暂无数据" />
            </el-col>

            <!-- 车辆信息 -->
            <el-col :span="8">
              <el-descriptions v-if="form" :column="1" :border="true">
                <el-descriptions-item label="车架号">
                  {{ form.vehicleVin || "-" }}
                </el-descriptions-item>
                <el-descriptions-item label="发动机号">
                  {{ form.engineNumber || "-" }}
                </el-descriptions-item>
                <el-descriptions-item label="车型">
                  {{ form.vehicleModel || "-" }}
                </el-descriptions-item>
                <el-descriptions-item label="初登日期">
                  {{ formatDate(form.registrationDate) }}
                </el-descriptions-item>
                <el-descriptions-item label="座位数">
                  {{ form.seatingCapacity ?? "-" }}
                </el-descriptions-item>
                <el-descriptions-item label="核定载质量">
                  {{ form.payloadCapacity ?? "-" }}
                </el-descriptions-item>
                <el-descriptions-item label="整备质量">
                  {{ form.curbWeight ?? "-" }}
                </el-descriptions-item>
                <el-descriptions-item label="排量">
                  {{ form.engineDisplacement ?? "-" }}
                </el-descriptions-item>
                <el-descriptions-item label="功率">
                  {{ form.enginePower ?? "-" }}
                </el-descriptions-item>
              </el-descriptions>
            </el-col>

            <!-- 年份信息 -->
            <el-col :span="8">
              <el-descriptions v-if="form" :column="1" :border="true">
                <el-descriptions-item :label="getYearLabel('thisYearStatus')">
                  {{ form.thisYearStatus || "-" }}
                </el-descriptions-item>
                <el-descriptions-item :label="getYearLabel('lastYearStatus')">
                  {{ form.lastYearStatus || "-" }}
                </el-descriptions-item>
                <el-descriptions-item :label="getYearLabel('yearBeforeLastStatus')">
                  {{ form.yearBeforeLastStatus || "-" }}
                </el-descriptions-item>
                <el-descriptions-item label="业务员1">
                  {{ form?.businessman1 }}
                </el-descriptions-item>
                <el-descriptions-item label="业务员2">
                  {{ form?.businessman2 }}
                </el-descriptions-item>
              </el-descriptions>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 其他信息 -->
        <el-tab-pane label="其他信息" name="other">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-descriptions v-if="form" :column="1" :border="true">
                <el-descriptions-item label="是否报价">
                  {{ form.quoteStatus === "yes" ? "是" : "否" }}
                </el-descriptions-item>
                <el-descriptions-item label="车龄">
                  {{ form.vehicleAge ?? "-" }}
                </el-descriptions-item>
                <el-descriptions-item label="备注">
                  {{ form.remark || form.specialRemark || "-" }}
                </el-descriptions-item>
              </el-descriptions>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 影像资料 -->
        <el-tab-pane label="影像资料" name="media">
          <el-table v-loading="loading.media" :data="mediaList" size="small" :border="true">
            <el-table-column label="预览" width="80">
              <template #default="{ row }">
                <el-image
                  v-if="isImage(row.mime, row.ext)"
                  :src="row.url"
                  fit="cover"
                  style="width: 60px; height: 40px; border-radius: 4px"
                />
                <el-tag v-else size="small">{{ row.ext || row.mime || "文件" }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="名称" min-width="200" show-overflow-tooltip />
            <el-table-column prop="size" label="大小(B)" width="120" />
            <el-table-column prop="mime" label="MIME" width="160" show-overflow-tooltip />
            <el-table-column prop="createdAt" label="上传时间" width="180" />
            <el-table-column fixed="right" label="操作" width="100">
              <template #default="{ row }">
                <el-button link type="primary" @click="openUrl(row.url)">打开</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, computed } from "vue";
import { useRoute } from "vue-router";
import dayjs from "dayjs";
import InsurancePolicyAPI, {
  InsurancePolicyVO,
  MediaItem,
  StatsVO,
  YearType,
} from "@/api/insurance/insurance-api";
// 如有权限指令/工具，可替换为实际实现
// const hasPerm = (_p: string) => true;
function getYearLabel(yearType: YearType) {
  const currentYear = new Date().getFullYear();
  const yearLabels = {
    yearBeforeLastStatus: `${currentYear - 2}年`, // 今年的前两年
    lastYearStatus: `${currentYear - 1}年`, // 去年
    thisYearStatus: `${currentYear}年`, // 今年
  };
  return yearLabels[yearType] || "";
}
const route = useRoute();
const id = computed(() => route.params.id as string);

const activeTab = ref<"base" | "media">("base");
const form = ref<InsurancePolicyVO | null>(null);
const stats = ref<StatsVO | null>(null);

const mediaList = ref<MediaItem[]>([]);
const loading = reactive({ base: false, media: false });

onMounted(async () => {
  await Promise.all([fetchBase(), fetchStats(), fetchMedia()]);
});

async function fetchBase() {
  loading.base = true;
  try {
    form.value = await InsurancePolicyAPI.getDetailView(id.value);
  } finally {
    loading.base = false;
  }
}

async function fetchStats() {
  try {
    stats.value = await InsurancePolicyAPI.getStats().catch(() => null as any);
  } catch {
    /* empty */
  }
}

async function fetchMedia() {
  loading.media = true;
  try {
    mediaList.value = await InsurancePolicyAPI.getMediaList(id.value);
  } finally {
    loading.media = false;
  }
}

function isImage(mime?: string, ext?: string) {
  if (!mime && !ext) return false;
  return (
    mime?.startsWith("image/") ||
    ["jpg", "jpeg", "png", "gif", "webp", "bmp"].includes((ext || "").toLowerCase())
  );
}

function openUrl(url?: string) {
  if (url) window.open(url, "_blank");
}

function formatDate(v?: string | Date) {
  if (!v) return "-";
  return dayjs(v).format("YYYY-MM-DD");
}
</script>

<style scoped>
.page-container {
  padding: 12px;
}
.page-header {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 8px;
}
.page-header .title {
  font-size: 18px;
  font-weight: 600;
}
.page-header .sub {
  color: var(--el-text-color-secondary);
}
.stat-row {
  margin-bottom: 12px;
}
.stat {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
}
.stat .label {
  color: var(--el-text-color-regular);
}
.stat .val {
  font-weight: 600;
}
.mt-12 {
  margin-top: 12px;
}
.media-toolbar {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 8px;
}
.tip {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
</style>
