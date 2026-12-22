import api from "./axios.js";


export const createProject = async ({ name }) => {
    const response = await api.post("/api/projects/create", {
        name
    });

    return response.data;
};


export const getAllProjects = async () => {
    const response = await api.get("/api/projects/all");

    return response.data;
};