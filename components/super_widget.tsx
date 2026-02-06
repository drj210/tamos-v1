import { useState, useEffect } from 'react';
import supabase from '../../utils/supabase';

const SuperWidget = ({ title }) => {
  const [data, setData] = useState(null);

  useEffect(() => {
    // Fetch family data or other relevant data from Supabase
    const fetchData = async () => {
      const { data, error } = await supabase
        .from('profiles')  // Assuming you're fetching family profiles
        .select('*');
        
      if (error) {
        console.error('Error fetching data:', error);
      } else {
        setData(data);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="widget-container">
      <h3>{title}</h3>
      <div className="widget-content">
        {data ? (
          <pre>{JSON.stringify(data, null, 2)}</pre> // Display data nicely formatted
        ) : (
          <p>Loading data...</p>
        )}
      </div>
    </div>
  );
};

export default SuperWidget;
