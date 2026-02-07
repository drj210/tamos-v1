import { useEffect, useState } from 'react';
import supabase from '../utils/supabase';
import SuperWidget from '../components/super_widget';

const HomePage = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('roleType', 'LEADER'); // Modify query as needed
      if (error) {
        console.error(error);
      } else {
        setData(data);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="home-container">
      <SuperWidget title="Leader Profiles" data={data} />
    </div>
  );
};

export default HomePage;
