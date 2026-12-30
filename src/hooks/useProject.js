import { useContext } from "react";
import { ProjectContext } from "../context/ProjectContext.jsx";
import {
    createProject,
    getAllProjects,
    addUsersToProject,
    getProjectById,
    updateFileTree,
    renameProject,
    deleteProject
} from "../services/project.api.js";


export const useProject = () => {
    const {
        projects,
        setProjects,
        loading,
        setLoading,
        project,
        setProject
    } = useContext(ProjectContext);


    // Create new project
    const handleCreateProject = async ({ name }) => {
        setLoading(true);

        try {
            const data = await createProject({ name });

            // adds newly created project to the existing project array.
            setProjects((prev) => [...prev, data.project]);

            return data;
        }
        catch (error) {
            console.log(`handleCreateProject error: ${error}`);

            throw error;
        }
        finally {
            setLoading(false);
        }
    };


    // Fetch all projects
    const fetchProjects = async () => {
        setLoading(true);

        try {
            const data = await getAllProjects();

            setProjects(data.projects);
        }
        catch (error) {
            console.log(`fetchProjects error: ${error}`);
        }
        finally {
            setLoading(false);
        }
    };


    // Add users to project
    const handleAddUsersToProject = async ({ projectId, users }) => {
        setLoading(true);

        try {
            await addUsersToProject({ projectId, users });

            const data = await getProjectById(projectId);

            setProject(data.project);

            setProjects((prev) => prev.map((item) =>
                item._id === projectId ? data.project : item
            ));

            return data;
        }
        catch (error) {
            console.log(`handleAddUsersToProject error: ${error}`);

            throw error;
        }
        finally {
            setLoading(false);
        }
    };


    // Fetch project by ID
    const fetchProjectById = async (projectId) => {
        setLoading(true);
        setProject(null);

        try {
            const data = await getProjectById(projectId);

            setProject(data.project);

            return data;
        }
        catch (error) {
            console.log(`fetchProjectById error: ${error}`);

            throw error;
        }
        finally {
            setLoading(false);
        }
    };


    // Update file tree
    const handleUpdateFileTree = async ({ projectId, fileTree }) => {
        setLoading(true);

        try {
            const data = await updateFileTree({
                projectId,
                fileTree
            });

            setProject((prev) => prev?._id === projectId ? { ...prev, fileTree: data.project.fileTree } : prev);

            return data;
        }
        catch (error) {
            console.log(`handleUpdateFileTree error: ${error}`);

            throw error;
        }
        finally {
            setLoading(false);
        }
    };

    // Rename project and keep the current project state in sync.
    const handleRenameProject = async ({ projectId, name }) => {
        setLoading(true);
        try {
            const data = await renameProject({ projectId, name });
            setProjects(prev => prev.map(item => item._id === projectId
                ? { ...item, name: data.project.name, updatedAt: data.project.updatedAt }
                : item));
            setProject(prev => prev?._id === projectId
                ? { ...prev, name: data.project.name, updatedAt: data.project.updatedAt }
                : prev);
            return data;
        } catch (error) {
            console.log(`handleRenameProject error: ${error}`);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // Remove the deleted project from the shared state.
    const handleDeleteProject = async (projectId) => {
        setLoading(true);
        try {
            const data = await deleteProject(projectId);
            setProjects(prev => prev.filter(item => item._id !== projectId));
            setProject(prev => prev?._id === projectId ? null : prev);
            return data;
        } catch (error) {
            console.log(`handleDeleteProject error: ${error}`);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    return {
        projects,
        project,
        setProject,
        loading,
        fetchProjects,
        handleCreateProject,
        handleAddUsersToProject,
        fetchProjectById,
        handleUpdateFileTree,
        handleRenameProject,
        handleDeleteProject
    };
};  