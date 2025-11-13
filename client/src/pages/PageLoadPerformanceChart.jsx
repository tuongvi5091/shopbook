import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import './PageLoadPerformanceChart.css';

// Đăng ký các thành phần cần thiết cho Chart.js
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const PageLoadPerformanceChart = () => {
  // Dữ liệu biểu đồ mẫu (thời gian tải trang theo các trang web sách khác nhau)
  const data = {
    labels: ['Tiki', 'Fahasa', 'Shopee Books', 'Vinabook', 'Bookie (Our Site)'],
    datasets: [
      {
        label: 'Thời gian tải trang (giây)',
        data: [3.2, 2.8, 4.1, 3.5, 1.9], // Dữ liệu mẫu, có thể thay đổi
        backgroundColor: [
          'rgba(255, 99, 132, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  // Tùy chọn biểu đồ
  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Biểu Đồ Hiệu Suất Tải Trang Của Các Trang Web Bán Sách',
        font: {
          size: 18,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Thời gian (giây)',
        },
      },
    },
  };

  return (
    <div className="chart-container">
      <Bar data={data} options={options} />
      <img
        src="https://images.unsplash.com/photo-1516979187457-637abb4f9353" 
        alt="Books on Shelf"
        className="decorative-image"
      />
    </div>
  );
};

export default PageLoadPerformanceChart;