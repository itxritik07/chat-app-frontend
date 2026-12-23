import { RouterProvider } from "react-router";
import { AppRoutes } from "./routes/AppRoutes.jsx";
import { AuthProvider } from "./context/AuthContext.jsx"
import "./App.css";
import { ProjectProvider } from "./context/ProjectContext.jsx";
import { UserProvider } from "./context/UserContext.jsx";


const App = () => {
  return (
    <AuthProvider>
      <UserProvider>
        <ProjectProvider>
          <RouterProvider router={AppRoutes} />
        </ProjectProvider>
      </UserProvider>
    </AuthProvider>
  );
};

export default App;