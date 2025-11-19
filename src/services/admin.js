import api from "./api";

export const getAdminStatistics = async () => {
    return (await api.get("/admin/statistics")).data;
};

export const getStatisticsByMonth = async (month) => {
    return (await api.get(`/admin/statistics/month/${month}`)).data;
};

export const getStatisticsByWeek = async (week) => {
    return (await api.get(`/admin/statistics/week/${week}`)).data;
};