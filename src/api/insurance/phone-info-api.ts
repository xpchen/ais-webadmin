import request from "@/utils/request";
import { saveAs } from "file-saver";
const PHONE_INFO_BASE_URL = "/api/v1/phone-info";

const PhoneInfoAPI = {
  /** 获取电话信息分页数据 */
  async getPage(queryParams?: PhoneInfoPageQuery) {
    return request<any, PageResult<PhoneInfoPageVO[]>>({
      url: `${PHONE_INFO_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },

  /** 获取电话信息列表 */
  async getList() {
    return request<any, PhoneInfoPageVO[]>({
      url: `${PHONE_INFO_BASE_URL}/list`,
      method: "get",
    });
  },

  /** 获取电话信息表单数据 */
  async getFormData(id: string) {
    return request<any, PhoneInfoForm>({
      url: `${PHONE_INFO_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /** 新增电话信息 */
  async create(data: PhoneInfoForm) {
    return request({ url: `${PHONE_INFO_BASE_URL}`, method: "post", data });
  },

  /** 修改电话信息 */
  async update(id: string, data: PhoneInfoForm) {
    return request({ url: `${PHONE_INFO_BASE_URL}/${id}`, method: "put", data });
  },

  /** 删除电话信息 */
  async deleteById(id: string) {
    return request({ url: `${PHONE_INFO_BASE_URL}/${id}`, method: "delete" });
  },

  /** 导入电话信息 */
  async importData(file: FormData) {
    return request({
      url: `${PHONE_INFO_BASE_URL}/import`,
      method: "post",
      data: file,
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  /** 导出网点信息 */
  async exportData() {
    try {
      const response = await request({
        url: `${PHONE_INFO_BASE_URL}/export`,
        method: "get",
        responseType: "blob", // 处理文件导出
      });
      const contentDisposition = response.headers["content-disposition"];
      let fileName = "电话信息.xlsx"; // 默认文件名
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="(.+)"/);
        if (match && match[1]) {
          fileName = match[1];
        }
      }
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      saveAs(blob, fileName); // 调用 file-saver 下载文件
    } catch (error) {
      console.error("导出失败：", error);
      ElMessage.error("数据导出失败");
    }
  },
};

export default PhoneInfoAPI;

export interface PhoneInfoPageQuery extends PageQuery {
  keywords?: string;
}

export interface PhoneInfoForm {
  id?: string;
  phoneNumber: string;
  insuranceCompany: string;
}

export interface PhoneInfoPageVO {
  id?: string;
  phoneNumber: string;
  insuranceCompany: string;
}
