import { createContext, useState } from "react";


export const ProjectContext = createContext();


export const ProjectProvider = ({ children }) => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(false);
    const [project, setProject] = useState(null);


    return (
        <ProjectContext.Provider value={{
            projects,
            setProjects,
            loading,
            setLoading,
            project,
            setProject
        }}>
            {children}
        </ProjectContext.Provider>
    );
};