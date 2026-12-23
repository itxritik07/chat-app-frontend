import api from "./axios.js";


export const getAllUsers = async () => {
    const response = await api.get("/api/users/all");

    return response.data;
};