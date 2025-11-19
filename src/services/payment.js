import api from "./api";

const PAYMENT_ENDPOINT = "/api/payments";

export async function createPaymentLink(payload) {
  if (!payload || !payload.packageID || !payload.accountID) {
    throw new Error("Thiếu thông tin gói hoặc tài khoản để tạo link thanh toán");
  }

  try {
    const response = await api.post(`${PAYMENT_ENDPOINT}/create-link`, payload);
    return response.data;
  } catch (error) {
    if (error.response?.data) {
      throw error.response.data;
    }
    throw new Error(error.message || "Không thể tạo link thanh toán");
  }
}

export default {
  createPaymentLink,
};
