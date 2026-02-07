import { useState, useEffect } from 'react';
import supabase from '../../utils/supabase';
import SuperWidget from '../components/super_widget';

const Dashboard = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const currentUser = supabase.auth.user();
    setUser(currentUser);
  }, []);

  if (!user) {
    return <div>Please log in to access the dashboard.</div>;
  }

  return (
    <div className="container mx-auto p-8">
      <h1>Welcome to the Leader Dashboard, {user.email}</h1>

      {/* Add SuperWidget for family or leader data */}
      <SuperWidget title="Leader's Dashboard" />

      <div>
        <button onClick={() => supabase.auth.signOut()}>Log Out</button>
      </div>
    </div>
  );
};

export default Dashboard;
