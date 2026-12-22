import { useContext } from "react";
import { ProjectContext } from "../context/ProjectContext.jsx";
import { createProject, getAllProjects } from "../services/project.api.js";


export const useProject = () => {
    const { projects, setProjects, loading, setLoading } = useContext(ProjectContext);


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


    return {
        projects,
        loading,
        fetchProjects,
        handleCreateProject
    };
};