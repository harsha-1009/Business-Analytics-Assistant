import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Bar, Line, Doughnut, Radar,
} from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, LineElement, ArcElement,
  PointElement, RadialLinearScale, Title, Tooltip, Legend, Filler,
} from 'chart.js'
import { BarChart3, TrendingUp, PieChart, Target, Maximize2 } from 'lucide-react'
import './Visualizations.css'

ChartJS.register(
  CategoryScale, LinearScale, BarElement, LineElement, ArcElement,
  PointElement, RadialLinearScale, Title, Tooltip, Legend, Filler
)

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const SAMPLE_DATA = {
  revenue: [42000, 38000, 65000, 71000, 58000, 92000, 87000, 103000, 96000, 112000, 98000, 134000],
  expenses: [28000, 25000, 34000, 38000, 32000, 48000, 45000, 54000, 50000, 58000, 52000, 67000],
  profit: [14000, 13000, 31000, 33000, 26000, 44000, 42000, 49000, 46000, 54000, 46000, 67000],
}

const REGION_DATA = {
  labels: ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Middle East'],
  revenue: [45, 28, 18, 6, 3],
}

const PRODUCT_DATA = {
  labels: ['Product A', 'Product B', 'Product C', 'Product D', 'Product E'],
  sales: [320, 280, 195, 160, 95],
  profit: [120, 95, 78, 62, 32],
  growth: [85, 72, 65, 80, 55],
}

const chartOptions = (title) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#94a3b8', font: { family: 'Inter', size: 11 } } },
    title: { display: false },
    tooltip: {
      backgroundColor: 'rgba(10,10,30,0.95)',
      titleColor: '#a78bfa',
      bodyColor: '#e2e8f0',
      borderColor: 'rgba(139,92,246,0.4)',
      borderWidth: 1,
    },
  },
  scales: {
    x: { ticks: { color: '#64748b', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.03)' } },
    y: { ticks: { color: '#64748b', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.03)' } },
  },
})

const radarOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#94a3b8' } },
    tooltip: {
      backgroundColor: 'rgba(10,10,30,0.95)',
      titleColor: '#a78bfa',
      bodyColor: '#e2e8f0',
    },
  },
  scales: {
    r: {
      ticks: { color: '#64748b', backdropColor: 'transparent' },
      grid: { color: 'rgba(255,255,255,0.06)' },
      pointLabels: { color: '#94a3b8', font: { size: 11 } },
    },
  },
}

export default function Visualizations() {
  const [selected, setSelected] = useState(null)

  const revenueData = {
    labels: MONTHS,
    datasets: [
      {
        label: 'Revenue',
        data: SAMPLE_DATA.revenue,
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139,92,246,0.15)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#8b5cf6',
        pointRadius: 4,
      },
      {
        label: 'Expenses',
        data: SAMPLE_DATA.expenses,
        borderColor: '#ec4899',
        backgroundColor: 'rgba(236,72,153,0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#ec4899',
        pointRadius: 4,
      },
      {
        label: 'Profit',
        data: SAMPLE_DATA.profit,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16,185,129,0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#10b981',
        pointRadius: 4,
      },
    ],
  }

  const regionData = {
    labels: REGION_DATA.labels,
    datasets: [{
      data: REGION_DATA.revenue,
      backgroundColor: ['rgba(139,92,246,0.8)', 'rgba(6,182,212,0.8)', 'rgba(236,72,153,0.8)', 'rgba(245,158,11,0.8)', 'rgba(16,185,129,0.8)'],
      borderColor: 'rgba(255,255,255,0.1)',
      borderWidth: 2,
    }],
  }

  const productData = {
    labels: PRODUCT_DATA.labels,
    datasets: [
      {
        label: 'Sales',
        data: PRODUCT_DATA.sales,
        backgroundColor: 'rgba(139,92,246,0.8)',
        borderRadius: 6,
      },
      {
        label: 'Profit',
        data: PRODUCT_DATA.profit,
        backgroundColor: 'rgba(6,182,212,0.8)',
        borderRadius: 6,
      },
    ],
  }

  const radarData = {
    labels: PRODUCT_DATA.labels,
    datasets: [{
      label: 'Growth %',
      data: PRODUCT_DATA.growth,
      borderColor: '#8b5cf6',
      backgroundColor: 'rgba(139,92,246,0.2)',
      pointBackgroundColor: '#8b5cf6',
      pointRadius: 4,
    }],
  }

  const charts = [
    {
      id: 'revenue',
      title: 'Revenue vs Expenses vs Profit',
      subtitle: '12-Month Trend',
      icon: TrendingUp,
      color: 'var(--purple)',
      component: <Line data={revenueData} options={chartOptions('revenue')} />,
    },
    {
      id: 'region',
      title: 'Revenue by Region',
      subtitle: 'Market Share Breakdown',
      icon: PieChart,
      color: 'var(--cyan)',
      component: <Doughnut data={regionData} options={{ ...chartOptions('region'), scales: {} }} />,
    },
    {
      id: 'product',
      title: 'Product Performance',
      subtitle: 'Sales vs Profit by Product',
      icon: BarChart3,
      color: 'var(--pink)',
      component: <Bar data={productData} options={chartOptions('product')} />,
    },
    {
      id: 'radar',
      title: 'Growth Rate Analysis',
      subtitle: 'Product Growth Comparison',
      icon: Target,
      color: 'var(--amber)',
      component: <Radar data={radarData} options={radarOptions} />,
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="viz-page"
    >
      <div className="page-container">
        <div className="page-header">
          <h1>Visualization Gallery</h1>
          <p>Interactive charts powered by Chart.js — click to expand</p>
        </div>

        <div className="charts-grid">
          {charts.map((chart, i) => (
            <motion.div
              key={chart.id}
              className="chart-card"
              style={{ '--accent': chart.color }}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, type: 'spring', stiffness: 100 }}
              whileHover={{ y: -4 }}
            >
              <div className="chart-card-header">
                <div className="chart-card-icon">
                  <chart.icon size={18} />
                </div>
                <div>
                  <div className="chart-card-title">{chart.title}</div>
                  <div className="chart-card-subtitle">{chart.subtitle}</div>
                </div>
                <button className="expand-btn" onClick={() => setSelected(chart)}>
                  <Maximize2 size={15} />
                </button>
              </div>
              <div className="chart-area">
                {chart.component}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Fullscreen Modal */}
      {selected && (
        <motion.div
          className="chart-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setSelected(null)}
        >
          <motion.div
            className="chart-modal"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <div className="chart-modal-title">{selected.title}</div>
                <div className="chart-card-subtitle">{selected.subtitle}</div>
              </div>
              <button className="btn-icon" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="modal-chart-area">
              {selected.component}
            </div>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  )
}
