export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'dashboard-bg': '#f5f5f5',
        'stat-error-bg': '#ffebee',
        'card-light': '#f9f9f9',
        'stat-error-text': '#d32f2f',
        'stat-label-text': '#666',
        'stat-card-text': '#333',
        'chart-text': '#333',
        'stage-border': '#2196f3',
        'alert-critical-bg': '#ffebee',
        'alert-critical-border': '#d32f2f',
        'alert-warning-bg': '#fff3e0',
        'alert-warning-border': '#f57c00',
        'alert-info-bg': '#e3f2fd',
        'alert-info-border': '#1976d2',
        'header-text': '#333',
        'status-bg': '#e8f5e9',
        'status-text': '#2e7d32',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto'],
      },
      boxShadow: {
        'custom': '0 2px 4px rgba(0,0,0,0.1)',
      },
    },
  },
  plugins: [],
}