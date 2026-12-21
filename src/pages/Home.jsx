import { useAuth } from "../hooks/useAuth.js";


const Home = () => {
  const { user } = useAuth();

  return (
    <div>
      {JSON.stringify(user)}
    </div>
  )
}

export default Home;