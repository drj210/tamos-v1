import { ensureImageBearer } from "@/lib/db/ensureImageBearer";
import { useState, useEffect } from 'react';
import supabase from '../../utils/supabase'; // Supabase client

import SuperWidget from '../components/super_widget';

const HomePage = () => {
  return (
    <div>
      <SuperWidget title="Family Dashboard" />
    </div>
  );
};

export default async function Home() {

  await ensureImageBearer();

  return (
    <div>
      Welcome Home
    </div>
  );
}

export default HomePage;

const Home = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const currentUser = supabase.auth.user();
    setUser(currentUser);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <div className="container mx-auto p-8">
      <h1>Welcome to the Rodriguez Household, Ruby</h1>
      <p>Your journey begins here. We are excited to guide you through the covenant house.</p>
      <div>
        {user ? (
          <div>
            <h2>Welcome, {user.email}</h2>
            <button onClick={handleLogout}>Logout</button>
          </div>
        ) : (
          <button onClick={() => supabase.auth.signIn({ email: 'ruby@troika.com' })}>
            Log In
          </button>
        )}
      </div>
    </div>
  );
};

export default Home;
