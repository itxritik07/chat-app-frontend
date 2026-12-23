import { useContext } from "react";
import { UserContext } from "../context/UserContext.jsx";
import { getAllUsers } from "../services/user.api.js";


export const useUser = () => {
    const {
        users,
        setUsers,
        loading,
        setLoading
    } = useContext(UserContext);


    // Fetch all users
    const fetchUsers = async () => {
        setLoading(true);

        try {
            const data = await getAllUsers();

            setUsers(data.users);

            return data;
        }
        catch (error) {
            console.log(`fetchUsers error: ${error}`);

            throw error;
        }
        finally {
            setLoading(false);
        }
    };


    return {
        users,
        loading,
        fetchUsers
    };
};