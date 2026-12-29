import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useProject } from "../hooks/useProject.js";
import { useAuth } from "../hooks/useAuth.js";


const Home = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { projects, loading, fetchProjects, handleCreateProject } = useProject();
  const { user, handleLogout } = useAuth();


  // Fetch projects when Home page loads
  useEffect(() => {
    fetchProjects();
  }, []);


  // Create new project
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await handleCreateProject({
        name: projectName.trim()
      });

      setProjectName("");
      setIsModalOpen(false);
    }
    catch (error) {
      setError(
        error.response?.data?.message || "Failed to create project"
      );
    }
  };


  // Close modal
  const closeModal = () => {
    setIsModalOpen(false);
    setProjectName("");
    setError("");
  };


  const logoutUser = async () => {
    try {
      await handleLogout();

      navigate("/login", { replace: true });
    }
    catch (error) {
      setError(
        error.response?.data?.message ||
        "Failed to logout"
      );
    }
  };

  return (
    <main className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">

      {/* Heading */}
      <div className="flex items-center justify-between gap-4">

        <h1 className="text-2xl font-bold text-blue-600">
          ChatApp
        </h1>

        <div className="flex items-center gap-4">

          <span className="text-sm text-gray-600">
            {user?.username}
          </span>

          <button
            onClick={logoutUser}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-100 cursor-pointer"
          >
            Logout
          </button>

        </div>

      </div>


      {/* Projects */}
      <div className="flex flex-wrap gap-4">

        {/* New Project Button */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex min-h-28 w-full sm:w-56 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4 text-gray-700 transition hover:border-blue-500 hover:bg-blue-50 cursor-pointer"
        >
          <span className="text-3xl text-blue-600">
            +
          </span>

          <span className="text-sm font-medium">
            New Project
          </span>
        </button>


        {/* Project Cards */}
        {projects.map((project) => (

          <button
            className="flex min-h-28 w-full sm:w-56 flex-col items-start justify-center gap-3 rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm transition hover:border-blue-300 hover:bg-gray-50 cursor-pointer"
            key={project._id}
            onClick={() => navigate(`/project/${project._id}`)}
          >

            <h2 className="font-semibold text-gray-900 break-all">
              {project.name}
            </h2>

            <p className="text-sm text-gray-500">
              Collaborators:{" "}

              <span className="font-medium text-gray-700">
                {project.users.length}
              </span>
            </p>

          </button>

        ))}

      </div>


      {/* Loading */}
      {loading && !isModalOpen && (
        <p className="mt-6 text-sm text-gray-500">
          Loading projects...
        </p>
      )}


      {/* Create Project Modal */}
      {isModalOpen && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-xl"
          >

            {/* Modal Heading */}
            <h2
              id="modal-title"
              className="text-xl font-semibold text-gray-900"
            >
              Create New Project
            </h2>

            <p className="mt-1 mb-6 text-sm text-gray-500">
              Enter a name for your new project.
            </p>


            <form onSubmit={handleSubmit}>

              {/* Error Message */}
              {error && (
                <div
                  role="alert"
                  className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  {error}
                </div>
              )}


              {/* Project Name */}
              <div className="flex flex-col gap-2">

                <label
                  htmlFor="projectName"
                  className="text-sm font-medium text-gray-700"
                >
                  Project Name
                </label>

                <input
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  id="projectName"
                  type="text"
                  placeholder="Enter project name"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  autoFocus
                  required
                />

              </div>


              {/* Modal Buttons */}
              <div className="mt-6 flex justify-end gap-3">

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={loading}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading || !projectName.trim()}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Creating..." : "Create"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </main>
  );
};

export default Home;