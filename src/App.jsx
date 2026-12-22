import { RouterProvider } from "react-router";
import { AppRoutes } from "./routes/AppRoutes.jsx";
import { AuthProvider } from "./context/AuthContext.jsx"
import "./App.css";
import { ProjectProvider } from "./context/ProjectContext.jsx";



const App = () => {
  return (
    <AuthProvider>
      <ProjectProvider>
        <RouterProvider router={AppRoutes} />
      </ProjectProvider>
    </AuthProvider>
  );
};

export default App;