import api from "./axios.js";

// Create project
export const createProject = async ({ name }) => {
    const response = await api.post("/api/projects/create", {
        name
    });

    return response.data;
};


// Get all projects
export const getAllProjects = async () => {
    const response = await api.get("/api/projects/all");

    return response.data;
};


// Add users to project
export const addUsersToProject = async ({ projectId, users }) => {
    const response = await api.put("/api/projects/add-user", {
        projectId,
        users
    });

    return response.data;
};


// Get project by ID
export const getProjectById = async (projectId) => {
    const response = await api.get(`/api/projects/get-project/${projectId}`);

    return response.data;
};


// Update file tree
export const updateFileTree = async ({ projectId, fileTree }) => {
    const response = await api.put("/api/projects/update-file-tree", {
        projectId,
        fileTree
    });

    return response.data;
};

// Rename project
export const renameProject = async ({ projectId, name }) => {
    const response = await api.put(`/api/projects/rename/${projectId}`, { name });
    return response.data;
};

// Delete project
export const deleteProject = async (projectId) => {
    const response = await api.delete(`/api/projects/delete/${projectId}`);
    return response.data;
};
