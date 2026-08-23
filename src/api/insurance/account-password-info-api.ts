import request from "@/utils/request";
import { saveAs } from "file-saver";
const ACCOUNT_PASSWORD_INFO_BASE_URL = "/api/v1/account-password-info";

const AccountPasswordInfoAPI = {
  /** 获取账号密码信息分页数据 */
  async getPage(queryParams?: AccountPasswordInfoPageQuery) {
    return request<any, PageResult<AccountPasswordInfoPageVO[]>>({
      url: `${ACCOUNT_PASSWORD_INFO_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },

  /** 获取账号密码信息列表 */
  async getList() {
    return request<any, AccountPasswordInfoPageVO[]>({
      url: `${ACCOUNT_PASSWORD_INFO_BASE_URL}/list`,
      method: "get",
    });
  },

  /** 获取账号密码信息表单数据 */
  async getFormData(id: string) {
    return request<any, AccountPasswordInfoForm>({
      url: `${ACCOUNT_PASSWORD_INFO_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /** 新增账号密码信息 */
  async create(data: AccountPasswordInfoForm) {
    return request({ url: `${ACCOUNT_PASSWORD_INFO_BASE_URL}`, method: "post", data });
  },

  /** 修改账号密码信息 */
  async update(id: string, data: AccountPasswordInfoForm) {
    return request({ url: `${ACCOUNT_PASSWORD_INFO_BASE_URL}/${id}`, method: "put", data });
  },

  /** 删除账号密码信息 */
  async deleteById(id: string) {
    return request({ url: `${ACCOUNT_PASSWORD_INFO_BASE_URL}/${id}`, method: "delete" });
  },

  /** 导入账号密码信息 */
  async importData(file: FormData) {
    return request({
      url: `${ACCOUNT_PASSWORD_INFO_BASE_URL}/import`,
      method: "post",
      data: file,
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  /** 导出网点信息 */
  async exportData() {
    try {
      const response = await request({
        url: `${ACCOUNT_PASSWORD_INFO_BASE_URL}/export`,
        method: "get",
        responseType: "blob", // 处理文件导出
      });
      const contentDisposition = response.headers["content-disposition"];
      let fileName = "工号密码信息.xlsx"; // 默认文件名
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

export default AccountPasswordInfoAPI;

export interface AccountPasswordInfoPageQuery extends PageQuery {
  keywords?: string;
}

export interface AccountPasswordInfoForm {
  id?: string;
  accountNumber: string;
  operatorName: string;
  password: string;
}

export interface AccountPasswordInfoPageVO {
  id?: string;
  accountNumber: string;
  operatorName: string;
  password: string;
}
