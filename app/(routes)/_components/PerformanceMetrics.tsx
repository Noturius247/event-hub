import { Doughnut } from 'react-chartjs-2';

const data = {
  labels: ['Red', 'Blue', 'Yellow'],
  datasets: [
    {
      data: [300, 50, 100],
      backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56'],
      hoverBackgroundColor: ['#FF6384', '#36A2EB', '#FFCE56']
    }
  ]
};

const options = {
  maintainAspectRatio: false,
  responsive: true
};

const PerformanceMetrics = () => {
  return (
    <div>
      <h2 className="text-lg font-semibold">Performance Metrics</h2>
      <div style={{ height: "300px" }}>
        <Doughnut data={data} options={options} />
      </div>
    </div>
  );
};

export default PerformanceMetrics;
