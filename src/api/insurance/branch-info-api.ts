import request from "@/utils/request";
import { saveAs } from "file-saver"; // 引入 file-saver 库
const BRANCH_INFO_BASE_URL = "/api/v1/branch-info";

const BranchInfoAPI = {
  /** 获取网点信息分页数据 */
  async getPage(queryParams?: BranchInfoPageQuery) {
    return request<any, PageResult<BranchInfoPageVO[]>>({
      url: `${BRANCH_INFO_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },

  /** 获取网点信息列表 */
  async getList() {
    return request<any, BranchInfoPageVO[]>({
      url: `${BRANCH_INFO_BASE_URL}/list`,
      method: "get",
    });
  },

  /** 获取网点信息表单数据 */
  async getFormData(id: string) {
    return request<any, BranchInfoForm>({
      url: `${BRANCH_INFO_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /** 新增网点信息 */
  async create(data: BranchInfoForm) {
    return request({ url: `${BRANCH_INFO_BASE_URL}`, method: "post", data });
  },

  /** 修改网点信息 */
  async update(id: string, data: BranchInfoForm) {
    return request({ url: `${BRANCH_INFO_BASE_URL}/${id}`, method: "put", data });
  },

  /** 删除网点信息 */
  async deleteById(id: string) {
    return request<any, boolean>({ url: `${BRANCH_INFO_BASE_URL}/${id}`, method: "delete" });
  },

  /** 导入网点信息 */
  async importData(file: FormData) {
    return request({
      url: `${BRANCH_INFO_BASE_URL}/import`,
      method: "post",
      data: file,
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  /** 导出网点信息 */
  async exportData() {
    try {
      const response = await request({
        url: `${BRANCH_INFO_BASE_URL}/export`,
        method: "get",
        responseType: "blob", // 处理文件导出
      });
      const contentDisposition = response.headers["content-disposition"];
      let fileName = "网点信息.xlsx"; // 默认文件名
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

export default BranchInfoAPI;

export interface BranchInfoPageQuery extends PageQuery {
  keywords?: string;
}

export interface BranchInfoForm {
  id?: string;
  branchName: string;
  branchAddress: string;
}

export interface BranchInfoPageVO {
  id?: string;
  branchName: string;
  branchAddress: string;
}
