import React, { useState, useEffect } from 'react';
import StockChart from './components/StockChart';
import headerImage from './images/stock_dashboard_simple.png';

function App() {
  const [ticker, setTicker] = useState('AAPL');
  const [selectedPattern, setSelectedPattern] = useState('');
  const [news, setNews] = useState([]);
  const [filterDate, setFilterDate] = useState(null); // Timestamp of selection

  useEffect(() => {
    fetch(`http://localhost:3000/stocks/news?ticker=${ticker}`)
      .then(res => res.json())
      .then(data => setNews(data));
  }, [ticker]);

  // Handle manual date input changes
  const handleDateChange = (e) => {
    const dateStr = e.target.value;
    setFilterDate(dateStr ? new Date(dateStr).getTime() : null);
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ textAlign: 'left', marginBottom: '30px' }}>
        <img 
          src={headerImage} 
          alt="Stock Analysis Dashboard" 
          style={{ 
            width: '20%', 
            maxWidth: '800px'//, // Limits size so it doesn't look too big
            //borderRadius: '12px',
            //boxShadow: '0 4px 12px rgba(0,0,0,0.1)' 
          }} 
        />
      </div>
      
      <div style={{ marginBottom: '20px', display: 'flex', gap: '15px', alignItems: 'center' }}>
        <select onChange={(e) => setTicker(e.target.value)} value={ticker}>
          <option value="AAPL">Apple (AAPL)</option>
          <option value="MSFT">Microsoft (MSFT)</option>
          <option value="GOOGL">Google (GOOGL)</option>
          <option value="AMZN">Amazon (AMZN)</option>
          <option value="META">Meta (META)</option>
          <option value="NVDA">Nvidia (NVDA)</option>
          <option value="TSLA">Tesla (TSLA)</option>
        </select>

        <select onChange={(e) => setSelectedPattern(e.target.value)}>
          <option value="">None</option>
          <option value="Three White Soldiers">Three White Soldiers</option>
          <option value="Three Line Strike">Three Line Strike</option>
          <option value="Evening Star">Evening Star</option>
          <option value="Three Black Crows">Three Black Crows</option>
          <option value="Identical Three Crows">Identical Three Crows</option>
          <option value="Morning Star">Morning Star</option>
        </select>

        <div style={{ borderLeft: '1px solid #ccc', paddingLeft: '15px' }}>
          <label style={{ marginRight: '10px' }}>Filter News (On or Before):</label>
          <input 
            type="date" 
            value={filterDate ? new Date(filterDate).toISOString().split('T')[0] : ''} 
            onChange={handleDateChange} 
          />
          <button onClick={() => setFilterDate(null)} style={{ marginLeft: '10px' }}>Clear</button>
        </div>
      </div>

      <StockChart 
        ticker={ticker} 
        selectedPattern={selectedPattern} 
        filterDate={filterDate} 
        setFilterDate={setFilterDate} 
      />

      <hr style={{ margin: '30px 0' }} />
      
      <h3>
        News Archive 
        {filterDate && ` (Events on or before ${new Date(filterDate).toLocaleDateString()})`}
      </h3>
      
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ textAlign: 'left', borderBottom: '2px solid #333', background: '#f4f4f4' }}>
            <th style={{ padding: '10px' }}>Date</th>
            <th>Headline</th>
            <th>Sentiment</th>
          </tr>
        </thead>
        <tbody>
          {(() => {
            const seenHeadlines = new Set();
            return news
              .filter(item => !filterDate || new Date(item.Date).getTime() <= filterDate)
              .sort((a, b) => new Date(b.Date) - new Date(a.Date))
              .filter(item => {
                // If we've seen this headline before, skip it
                if (seenHeadlines.has(item.Title)) return false;
                seenHeadlines.add(item.Title);
                return true;
              })
              .map((item, index) => (
                <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px' }}>{new Date(item.Date).toLocaleDateString()}</td>
                  <td>
                    <a href={item.URL} target="_blank" rel="noreferrer" style={{ color: '#0066cc' }}>
                      {item.Title}
                    </a>
                  </td>
                  <td style={{ color: item.Sentiment_Score > 0 ? 'green' : 'red', fontWeight: 'bold' }}>
                    {item.Sentiment_Label}
                  </td>
                </tr>
              ));
          })()}
        </tbody>
      </table>
    </div>
  );
}

export default App;