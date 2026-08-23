// src/api/insurance-policy.ts
import request from "@/utils/request";
import { saveAs } from "file-saver"; // 引入 file-saver 库
/** 内部工具：优先走 /media，404/405 时回退到 /media/bind */
async function bindMediaWithFallback(
  policyId: string | number,
  items: {
    name: string;
    url: string;
    size?: number;
    mime?: string;
    ext?: string;
    remark?: string;
  }[]
) {
  try {
    // 首选：POST /policy/{policyId}/media
    await request.post(`${INSURANCE_BASE_URL}/policy/${policyId}/media`, items);
  } catch (err: any) {
    const status = err?.response?.status;
    if (status === 404 || status === 405) {
      // 回退：POST /policy/{policyId}/media/bind
      await request.post(`${INSURANCE_BASE_URL}/policy/${policyId}/media/bind`, items);
    } else {
      throw err;
    }
  }
}

const INSURANCE_BASE_URL = "/api/v1/insurance";
export type MediaBindItem = {
  name: string;
  url: string;
  size?: number;
  mime?: string;
  ext?: string;
};
const InsurancePolicyAPI = {
  /** 车险保单分页列表 */
  getPage(queryParams?: InsurancePolicyPageQuery) {
    return request<any, PageResult<InsurancePolicyVO[]>>({
      url: `${INSURANCE_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },

  updateQuoteStatus(id: string | number, status: string | number) {
    return request({
      url: `${INSURANCE_BASE_URL}/${id}/quote-status`,
      method: "put",
      data: {
        quoteStatus: status,
      },
    });
  },

  /** 获取车险保单表单数据 */
  getFormData(id: string | number) {
    return request<any, InsurancePolicyForm>({
      url: `${INSURANCE_BASE_URL}/${id}/form`,
      method: "get",
    });
  },
  /** 获取车险保单表单数据 */
  getDetailView(id: string | number) {
    return request<any, InsurancePolicyVO>({
      url: `${INSURANCE_BASE_URL}/${id}/details`,
      method: "get",
    });
  },

  batchAssign(data: any) {
    return request({
      url: `${INSURANCE_BASE_URL}/batchAssign`,
      method: "post",
      data,
    });
  },

  resetAssignBatch(data: any) {
    return request({
      url: `${INSURANCE_BASE_URL}/resetAssignBatch`,
      method: "post",
      data,
    });
  },

  /** 新增车险保单 */
  async create(data: InsurancePolicyForm) {
    return request({
      url: `${INSURANCE_BASE_URL}`,
      method: "post",
      data,
    });
  },
  async exportData(queryParams: InsurancePolicyPageQuery) {
    try {
      // 发起 POST 请求，获取文件流
      const response = await request.post("/api/v1/insurance/dataExport", queryParams, {
        responseType: "blob", // 设置返回类型为 blob，用于文件下载
      });
      // 获取文件名（从响应头中提取）
      const contentDisposition = response.headers["content-disposition"];
      let fileName = "insurance_policy_export.xlsx"; // 默认文件名
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="(.+)"/);
        if (match && match[1]) {
          fileName = match[1];
        }
      }

      // 使用 file-saver 库保存文件到本地
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      saveAs(blob, fileName); // 调用 file-saver 下载文件
    } catch (error) {
      console.error("导出失败：", error);
      alert("导出数据失败，请稍后重试！");
    }
  },
  /** 修改车险保单 */
  update(id: string | number, data: InsurancePolicyForm) {
    return request({
      url: `${INSURANCE_BASE_URL}/${id}`,
      method: "put",
      data,
    });
  },

  /** 删除车险保单 */
  deleteById(id: string | number) {
    return request({
      url: `${INSURANCE_BASE_URL}/${id}`,
      method: "delete",
    });
  },

  /** 导入车险保单数据（Excel/CSV），replaceExistingData 对应后端 @RequestParam */
  async importData(file: File | Blob, replaceExistingData = false) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("replaceExistingData", String(replaceExistingData));
    return request<any, { taskId: string }>({
      url: `${INSURANCE_BASE_URL}/dataImport/async`,
      method: "post",
      data: formData,
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  /** 查询导入进度 */
  async getImportProgress(taskId: string) {
    // 你的 request 通常会在拦截器里把 Result<T> 直接解包为 T
    return request<any, ProgressStatus>({
      url: `${INSURANCE_BASE_URL}/dataImport/progress/${taskId}`,
      method: "get",
    });
  },
  getSalesmanOptions() {
    return request<any, Option[]>({
      url: `${INSURANCE_BASE_URL}/salesman/options`,
      method: "get",
    });
  },

  getVehicleTypesOptions() {
    return request<any, Option[]>({
      url: `${INSURANCE_BASE_URL}/vehicleType/options`,
      method: "get",
    });
  },
  /** 统计卡片数据 */
  getStats() {
    return request.get<any, StatsVO>(`${INSURANCE_BASE_URL}/stats`);
  },
  // ... 原有方法

  // 获取保单的影像资料列表
  /** 影像列表（GET /policy/{policyId}/media）*/
  getMediaList(policyId: string | number) {
    return request.get<any, Array<MediaItem>>(`${INSURANCE_BASE_URL}/policy/${policyId}/media`);
  },

  /** 绑定影像（文件已上传至文件中心；POST /policy/{policyId}/media，必要时自动回退至 /media/bind） */
  bindMedia(
    policyId: string | number,
    items: {
      name: string;
      url: string;
      size?: number;
      mime?: string;
      ext?: string;
      remark?: string;
    }[]
  ) {
    return bindMediaWithFallback(policyId, items);
  },

  // 删除某条影像资料
  deleteMedia(policyId: string | number, mediaId: string | number): Promise<void> {
    return request.delete(`${INSURANCE_BASE_URL}/policy/${policyId}/media/${mediaId}`);
  },
};

export default InsurancePolicyAPI;
// ============ 影像资料 ============
export interface StatsVO {
  totalCount: number;
  expiringIn30Days: number;
  newThisMonth: number;
  needQuoteCount: number;
}
export type MediaItem = {
  id: number | string;
  name: string;
  url: string;
  size?: number;
  mime?: string; // e.g. "image/png"
  ext?: string; // e.g. "png"
  createdAt?: string; // "YYYY-MM-DD HH:mm:ss"
};

export interface Option {
  label: string;
  value: string;
}
/* ======================== Types ======================== */

export interface InsurancePolicyPageQuery extends PageQuery {
  /** 无需报价人员（后端 List<String>） */
  noQuotePersons?: string[];
  /** 需要报价人员（后端 List<String>） */
  quotePersons?: string[];
  /** 车牌号 */
  licensePlate?: string;
  /** 被保人 */
  insuredPerson?: string;
  /** 是否报价/报价状态 */
  quoteStatus?: string;
  /** 起始日期：yyyy-MM-dd */
  commercialStartDate?: string;
  /** 截止日期：yyyy-MM-dd */
  commercialEndDate?: string;
  mandatoryStartDate?: string | Date;
  mandatoryEndDate?: string | Date;
  vehicleType?: string;
  yearType?: YearType;
  yearTypeValue?: string;
  policyYear?: number;
  remindMode?: boolean;
  assigneeId?: number;
  assigned?: boolean;
  sortField?: string;
  sortOrder?: string;
}
export type YearType = "yearBeforeLastStatus" | "lastYearStatus" | "thisYearStatus";
export interface InsurancePolicyForm {
  /** 主键（用于编辑时） */
  id?: number | string;

  /** 2023/2024/2025 年是否签约 */
  // year2023?: string;
  // year2024?: string;
  // year2025?: string;

  /** 报价状态 */
  quoteStatus?: string;

  /** 特殊情况备注 */
  specialRemark?: string;

  /** 车龄 */
  vehicleAge?: number;

  /** 商业险起保日 */
  commercialStartDate?: string | Date;

  /** 交强险起保日 */
  mandatoryStartDate?: string | Date;

  /** 车牌号 */
  licensePlate?: string;

  /** 被保人 */
  insuredPerson?: string;

  /** 联系电话 */
  contactPhone?: string;

  /** 车架号(VIN) */
  vehicleVin?: string;

  /** 发动机号 */
  engineNumber?: string;

  /** 车型 */
  vehicleModel?: string;

  /**车辆种类 */
  vehicleType?: string;

  /** 座位数 */
  seatingCapacity?: number;

  /** 以下为可选扩展字段（VO 里你也给了） */
  payloadCapacity?: number; // 核定载质量
  curbWeight?: number; // 整备质量
  engineDisplacement?: number; // 排量
  enginePower?: number; // 功率
  remark?: string; // 备注
  status?: string;
  businessman1?: string; //业务员1
  businessman2?: string; //业务员2
  registrationDate?: string | Date;

  idNumber?: string; //证件号码
}

export interface InsurancePolicyVO {
  id?: number; // 保单ID
  thisYearStatus?: string; // 今年是否签约
  lastYearStatus?: string; // 去年是否签约
  yearBeforeLastStatus?: string; // 前年是否签约
  quoteStatus?: string; // 报价状态
  specialRemark?: string; // 特殊情况备注
  vehicleAge?: number; // 车龄
  commercialStartDate?: Date; // 商业保险起保日
  mandatoryStartDate?: Date; // 交强险起保日
  licensePlate?: string; // 车牌号
  insuredPerson?: string; // 被保人
  contactPhone?: string; // 联系电话
  vehicleVin?: string; // 车架号
  engineNumber?: string; // 发动机号
  vehicleModel?: string; // 车型
  seatingCapacity?: number; // 座位数
  payloadCapacity?: number; // 核定载质量
  curbWeight?: number; // 整备质量
  engineDisplacement?: number; // 排量
  enginePower?: number; // 功率
  remark?: string; // 备注
  businessman1?: string; // 业务员1
  businessman2?: string; // 业务员2
  vehicleType?: string; // 车辆种类
  registrationDate?: Date; // 初登日期
  imageData?: string; // 影像资料
  idNumber?: string; // 证件号码
  createdTime?: Date; // 创建时间
  createBy?: number; // 创建人
  updateBy?: number; // 更新人
  updatedTime?: Date; // 更新时间
  isDeleted?: number; // 是否删除标记：0为未删除，1为已删除
  policyYear?: number; // 保单年份
  customerId?: number; // 客户编号
  vehicleId?: number; // 车辆编号
}

/** 导入进度模型（与后端 ProgressStatus 对齐） */
export interface ProgressStatus {
  /** 当前进度百分比（0-100） */
  completedPercentage?: number;
  /** 总项数 */
  totalItems?: number;
  /** 已处理项数 */
  processedItems?: number;
}
