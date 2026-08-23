<template>
  <div class="app-container">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>车险保单 · 数据导入</span>
        </div>
      </template>

      <el-form label-width="120px">
        <el-form-item label="导入文件">
          <el-upload
            ref="uploadRef"
            drag
            :auto-upload="false"
            :limit="1"
            :on-change="onFileChange"
            :on-remove="onFileRemove"
            :disabled="importing"
            :accept="'.xlsx,.xls,.csv'"
            class="upload-area"
          >
            <el-icon class="el-icon--upload"><upload-filled /></el-icon>
            <div class="el-upload__text">
              将文件拖到此处，或
              <em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">支持 .xlsx / .xls / .csv；一次仅选择 1 个文件。</div>
            </template>
          </el-upload>
        </el-form-item>

        <el-form-item label="覆盖现有数据">
          <el-switch v-model="replaceExistingData" :disabled="importing" />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            :loading="importing"
            :disabled="!fileToImport || importing || hasUnfinishedTask"
            @click="handleImport"
          >
            {{ importing ? "正在导入…" : "开始导入" }}
          </el-button>
          <el-button :disabled="importing" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-divider content-position="left">导入进度</el-divider>

      <div class="progress-row">
        <el-progress
          :percentage="progress.completedPercentage || 0"
          :stroke-width="16"
          :status="progressStatus"
          style="flex: 1"
        />
        <div class="progress-info">
          <div>
            <b>{{ progress.processedItems ?? 0 }}</b>
            / {{ progress.totalItems ?? 0 }}
          </div>
          <div class="muted">已处理/总数</div>
        </div>
      </div>

      <el-alert v-if="finished" title="导入已完成" type="success" show-icon class="mt-12" />
      <el-alert
        v-else-if="importing"
        :title="`正在导入（${progress.completedPercentage ?? 0}%）`"
        type="info"
        show-icon
        class="mt-12"
      />

      <div class="actions mt-16">
        <el-button v-if="importing" text @click="stopPolling">暂停刷新</el-button>
        <el-button v-if="!importing && hasStarted && !finished" text @click="startPolling">
          继续刷新
        </el-button>
        <el-button text @click="refreshOnce">手动刷新一次</el-button>
      </div>
    </el-card>
    <el-alert
      v-if="hasUnfinishedTask"
      title="检测到上次未完成的导入任务，已自动恢复进度"
      type="warning"
      show-icon
      class="mt-12"
    />
  </div>
</template>
<script setup lang="ts">
defineOptions({ name: "InsuranceDataImport" });
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch } from "vue";
import InsurancePolicyAPI, { ProgressStatus } from "@/api/insurance/insurance-api";

/** ====== 本地缓存 Key 与结构 ====== */
const STORAGE_KEY = "insurance_import_task";
type CachedTask = {
  taskId: string;
  importing: boolean;
  finished: boolean;
  progress: ProgressStatus;
  startedAt?: number;
  /** 进度签名：processed|total|percent */
  lastProgressSig?: string;
  /** 最后一次进度发生变化的时间戳（ms） */
  lastProgressChangeAt?: number;
};

const STALL_MS = 10_000; // 10 秒卡死阈值

/** ====== refs & state ====== */
const uploadRef = ref();
const fileToImport = ref<File | null>(null);
const replaceExistingData = ref(false);

const importing = ref(false);
const finished = ref(false);
const hasStarted = ref(false);
const taskId = ref<string>("");

const progress = reactive<ProgressStatus>({
  completedPercentage: 0,
  totalItems: 0,
  processedItems: 0,
});

const lastProgressSig = ref<string | null>(null);
const lastProgressChangeAt = ref<number>(0);
const isStalled = ref(false); // 卡死标记

let timer: number | null = null;
const pollingBusy = ref(false);

/** ====== computed ====== */
const hasUnfinishedTask = computed(() => !!taskId.value && !finished.value && !isStalled.value);
const progressStatus = computed<"success" | "exception" | "warning" | undefined>(() => {
  if ((progress.completedPercentage ?? 0) >= 100) return "success";
  return undefined;
});

/** ====== upload events ====== */
function onFileChange(file: any) {
  fileToImport.value = file?.raw ?? null;
  finished.value = false;
}
function onFileRemove() {
  fileToImport.value = null;
}

/** ====== cache ====== */
function loadCache(): CachedTask | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CachedTask;
  } catch {
    return null;
  }
}
function clearCache() {
  localStorage.removeItem(STORAGE_KEY);
}
function saveCache() {
  if (!taskId.value) return;
  const payload: CachedTask = {
    taskId: taskId.value,
    importing: importing.value,
    finished: finished.value,
    progress: {
      completedPercentage: progress.completedPercentage ?? 0,
      totalItems: progress.totalItems ?? 0,
      processedItems: progress.processedItems ?? 0,
    },
    startedAt: hasStarted.value ? Date.now() : undefined,
    lastProgressSig: lastProgressSig.value ?? undefined,
    lastProgressChangeAt: lastProgressChangeAt.value || undefined,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

/** ====== actions ====== */
function handleReset() {
  if (hasUnfinishedTask.value) {
    ElMessage.warning("当前有未完成的导入任务，无法重置。请等待任务完成或联系管理员终止任务。");
    return;
  }
  stopPolling();
  importing.value = false;
  finished.value = false;
  hasStarted.value = false;
  isStalled.value = false;
  taskId.value = "";
  fileToImport.value = null;
  replaceExistingData.value = false;
  Object.assign(progress, { completedPercentage: 0, totalItems: 0, processedItems: 0 });
  lastProgressSig.value = null;
  lastProgressChangeAt.value = 0;
  clearCache();
}

async function handleImport() {
  if (hasUnfinishedTask.value) {
    ElMessage.warning("上次导入任务未完成，已为你恢复进度，暂不可再次导入。");
    return;
  }
  if (!fileToImport.value) {
    ElMessage.warning("请先选择文件");
    return;
  }

  stopPolling();
  finished.value = false;
  hasStarted.value = true;
  importing.value = true;
  isStalled.value = false;
  taskId.value = "";
  Object.assign(progress, { completedPercentage: 0, totalItems: 0, processedItems: 0 });
  lastProgressSig.value = null;
  lastProgressChangeAt.value = Date.now();
  saveCache();

  try {
    const res = await InsurancePolicyAPI.importData(fileToImport.value, replaceExistingData.value);
    taskId.value = res.taskId;
    startPolling(); // ✅ 只调用一次
    saveCache();
    ElMessage.success("导入任务已提交，开始刷新进度");
  } catch (e) {
    importing.value = false;
    saveCache();
    console.log(e);
    ElMessage.error("提交导入任务失败");
  }
}

/** ====== polling ====== */
function startPolling() {
  if (!taskId.value) return;
  stopPolling();
  refreshOnce(); // 先刷一次
  timer = window.setInterval(refreshOnce, 1200);
}
function stopPolling() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

/** 卡死判定 & 完成/失败处理 都在这里 */
async function refreshOnce() {
  if (!taskId.value || pollingBusy.value) return;
  pollingBusy.value = true;
  try {
    const p = await InsurancePolicyAPI.getImportProgress(taskId.value);

    // 1) 生成当前签名
    const sig = `${p?.processedItems ?? 0}|${p?.totalItems ?? 0}|${p?.completedPercentage ?? 0}`;

    // 2) 卡死检测：签名不变且超过 STALL_MS
    if (sig === (lastProgressSig.value ?? "")) {
      const now = Date.now();
      const lastTs = lastProgressChangeAt.value || now;
      if (now - lastTs > STALL_MS && (p?.completedPercentage ?? 0) < 100) {
        isStalled.value = true; // 卡死
        stopPolling();
        importing.value = false;
        hasStarted.value = false;
        // 解锁：清空 taskId & 缓存
        taskId.value = "";
        clearCache();
        ElMessage.warning("进度 10 秒无变化，任务可能已终止或异常，已解锁重新上传。");
        return; // 直接返回，避免覆盖 UI 状态
      }
    } else {
      lastProgressSig.value = sig;
      lastProgressChangeAt.value = Date.now();
      isStalled.value = false;
    }

    // 3) 正常更新 UI
    progress.completedPercentage = p?.completedPercentage ?? 0;
    progress.totalItems = p?.totalItems ?? 0;
    progress.processedItems = p?.processedItems ?? 0;

    // 可选：如果后端返回了状态（例如 "FAILED"），这里可以加处理
    // if ((p as any)?.extra?.includes?.("status=FAILED")) { ... }

    // 4) 完成收尾
    if ((progress.completedPercentage ?? 0) >= 100) {
      finished.value = true;
      importing.value = false;
      stopPolling();
      clearCache();
      ElMessage.success("导入完成");
    }

    saveCache();
  } catch (e) {
    console.log(e);
    stopPolling();
    importing.value = false;
    // 不清空 taskId，让用户看到“未完成提示”；也可根据需求解锁
  } finally {
    pollingBusy.value = false;
  }
}

/** ====== lifecycle ====== */
onMounted(async () => {
  const cached = loadCache();
  if (cached && cached.taskId && !cached.finished) {
    // 恢复状态
    taskId.value = cached.taskId;
    importing.value = true;
    finished.value = false;
    hasStarted.value = true;

    progress.completedPercentage = cached.progress?.completedPercentage ?? 0;
    progress.totalItems = cached.progress?.totalItems ?? 0;
    progress.processedItems = cached.progress?.processedItems ?? 0;

    lastProgressSig.value = cached.lastProgressSig ?? null;
    lastProgressChangeAt.value = cached.lastProgressChangeAt ?? Date.now();
    isStalled.value = false; // 恢复时清掉卡死标记

    await refreshOnce();
    startPolling();
    ElMessage.info("已恢复上次未完成的导入进度");
  } else {
    clearCache();
  }
});

onBeforeUnmount(() => stopPolling());

/** ====== 每次进度/状态变更写入缓存 ====== */
watch(
  [
    importing,
    finished,
    () => progress.completedPercentage,
    () => progress.totalItems,
    () => progress.processedItems,
    taskId,
  ],
  saveCache
);
</script>
