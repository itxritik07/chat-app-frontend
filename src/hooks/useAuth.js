import { useContext } from "react";
import { AuthContext } from "../context/AuthContext.jsx";
import { login, logout, register } from "../services/auth.api.js";


export const useAuth = () => {
    const context = useContext(AuthContext);
    const { user, setUser, loading, setLoading } = context;


    // check whether the user is logged in or not
    const isAuthenticated = user ? true : false;


    const handleRegister = async ({ username, email, password }) => {
        setLoading(true);

        try {
            const data = await register({ username, email, password });
            setUser(data.user); // user: postman API
            return data;
        }
        catch (error) {
            console.log(`handleRegister error: ${error}`)
            throw error;
        }
        finally {
            setLoading(false);
        }
    };


    const handleLogin = async ({ email, password }) => {
        setLoading(true);

        try {
            const data = await login({ email, password });
            setUser(data.user);
            return data;
        }
        catch (error) {
            console.log(`handleLogin error: ${error}`);
            throw error;
        }
        finally {
            setLoading(false);
        }
    };


    const handleLogout = async () => {
        setLoading(true);

        try {
            const data = await logout();
            setUser(null);
            return data;
        } catch (error) {
            console.log(`handleLogout error: ${error}`);
            throw error;
        }
        finally {
            setLoading(false);
        }
    };

    return {
        user,
        loading,
        isAuthenticated,
        handleRegister,
        handleLogin,
        handleLogout
    };
};