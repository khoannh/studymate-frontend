import api from './api'; // axios instance có sẵn

// ✅ Lấy danh sách tài liệu trong room (có phân trang)
export const getDocumentsByRoom = async (roomId, pageNumber = 0, pageSize = 3) => {
  try {
    const res = await api.get(`/document-management/${roomId}`, {
      params: { pageNumber, pageSize },
    });
    return res.data;
  } catch (err) {
    if (err.response?.data) return err.response.data;
    if (err.request)
      return { code: -1, message: "No response from server", result: null };
    return { code: -2, message: err.message, result: null };
  }
};

// ✅ Upload tài liệu (theo Swagger)
export const uploadDocument = async (roomId, documentData) => {
  try {
    const res = await api.post(`/document-management/${roomId}`, documentData);
    return res.data;
  } catch (err) {
    console.error("Error uploading document:", err);
    return { code: 500, message: "Error uploading document" };
  }
};

// ✅ (Tùy chọn) Xóa tài liệu
export const deleteDocument = async (documentId) => {
  try {
    const res = await api.delete(`/document-management/${documentId}`);
    return res.data;
  } catch (err) {
    console.error("Error deleting document:", err);
    if (err.response && err.response.data) return err.response.data;
  }
};

// ✅ Cập nhật tài liệu (PUT)
export const updateDocument = async (documentId, documentData) => {
  try {
    const res = await api.put(`/document-management/${documentId}`, documentData);
    return res.data;
  } catch (err) {
    console.error("Error updating document:", err);
    if (err.response && err.response.data) return err.response.data;
    return { code: 500, message: "Error updating document" };
  }
};

