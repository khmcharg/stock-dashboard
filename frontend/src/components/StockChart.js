import Chart from "react-apexcharts";
import { useState, useEffect, useMemo } from "react";

const StockChart = ({ ticker, selectedPattern, filterDate, setFilterDate }) => { 
    const [series, setSeries] = useState([{ data: [] }]);
    const [patternAnnotations, setPatternAnnotations] = useState([]);
  
    useEffect(() => {
        fetch(`http://localhost:3000/stocks?ticker=${ticker}&pattern=${selectedPattern}`)
        .then(res => res.json())
        .then(json => {
          const formattedData = json.data.map(item => ({
            x: new Date(item.Date),
            y: [item.Open, item.High, item.Low, item.Close]
          }));
          setSeries([{ data: formattedData }]);
  
          const boxes = json.patterns.map(p => ({
            x: new Date(p.x).getTime(),
            x2: new Date(p.x2).getTime(),
            fillColor: '#FFC0CB', 
            opacity: 0.3,
            label: { text: selectedPattern, style: { background: '#FFC0CB' } }
          }));
          setPatternAnnotations(boxes);
        });
    }, [ticker, selectedPattern]);

    const options = useMemo(() => {
        // Merge technical pattern boxes with our "Selected Date" highlight
        const activeAnnotations = [...patternAnnotations];
        
        if (filterDate) {
            activeAnnotations.push({
                x: filterDate - 43200000, // -12 hours to center the box
                x2: filterDate + 43200000, // +12 hours to cover the day
                fillColor: '#00E396', // Bright Green
                opacity: 0.6,
                borderColor: '#009767',
                label: {
                    text: 'SELECTED',
                    orientation: 'horizontal',
                    style: { color: '#fff', background: '#00E396' }
                }
            });
        }

        return {
            chart: {
                type: 'candlestick',
                events: {
                    // This triggers when you CLICK a specific candle
                    dataPointSelection: (event, chartContext, config) => {
                        if (config && config.w && config.dataPointIndex !== -1) {
                            const timestamp = config.w.globals.seriesX[0][config.dataPointIndex];
                            if (timestamp) setFilterDate(timestamp);
                        }
                    }
                }
            },
            annotations: { xaxis: activeAnnotations },
            xaxis: { type: 'datetime' },
            yaxis: { labels: { formatter: (val) => "$" + val.toFixed(2) } },
            tooltip: { y: { formatter: (val) => "$" + val.toFixed(2) } }
        };
    }, [patternAnnotations, filterDate, setFilterDate]);

    return (
        <div style={{ background: '#fff', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}>
            <Chart options={options} series={series} type="candlestick" height={350} />
            
        </div>
    );
};

export default StockChart;