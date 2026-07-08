# SilentCode - Clinical Intelligence Dashboard

A modern, responsive AI-powered healthcare dashboard for early detection of patient deterioration in general wards.

## 🎯 Project Overview

**SilentCode** monitors ward patients using continuous vital-sign trends and predicts deterioration 3–5 hours earlier using:
- Trajectory-based ML (LightGBM)
- AI explanations (Claude API)
- Real-time WhatsApp-style nurse alerts
- FHIR-compatible resource management

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ (for npm)

### Installation & Running

```bash
# Install dependencies
npm install

# Start development server (opens at http://localhost:3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📁 Project Structure

```
silentcode/
├── index.html              # HTML entry point
├── package.json            # Dependencies and scripts
├── vite.config.js          # Vite configuration
├── tailwind.config.js      # Tailwind CSS theme config
├── postcss.config.js       # PostCSS plugins
├── src/
│   ├── main.jsx            # React entry point
│   ├── App.jsx             # Main app component (all features)
│   └── index.css           # Global styles & animations
└── .gitignore              # Git ignore rules
```

## 🎨 Technology Stack

- **Frontend Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Theme**: Dark navy/blue with cyan accents

## 📊 Features

### 1. **Sticky Top Navbar**
   - Tabs: Overview, Patients, Alerts, FHIR, Ops
   - Live telemetry status indicator

### 2. **Hero Section**
   - Dynamic headline and subtitle
   - Live telemetry indicator with pulsing green dot
   - 3 metric cards: Patients Monitored, High-Risk Trends, Re-scoring Cycle

### 3. **Real-Time Monitoring Dashboard**
   - 5 vital sign cards (HR, RR, SpO2, BP, Temp)
   - Current values, trend arrows, status indicators
   - Animated pulse/radar effects

### 4. **Patient Deterioration Feed**
   - Patient cards with bed number, risk score, status badge
   - Latest vitals at a glance
   - Trend summaries
   - Color-coded status: Critical (red), Elevated (amber), Stable (green)

### 5. **Vital Signs Trends**
   - Line charts for Heart Rate and SpO2
   - Simulates gradual deterioration patterns
   - Interactive tooltips

### 6. **Alert Timeline**
   - Risk milestone alerts
   - AI explanation generation
   - WhatsApp delivery confirmation
   - Escalation tracking

### 7. **AI Explanation Panel**
   - Claude AI-generated clinical summaries
   - Model confidence display
   - Actionable recommendations

### 8. **Quick Action Buttons**
   - Send WhatsApp Alert
   - Escalate to Doctor
   - View Patient Timeline
   - Export FHIR Bundle

### 9. **System Connectivity Status**
   - Vitals Stream, ML Model, Claude API, WhatsApp, FHIR Sync
   - Real-time status indicators

### 10. **FHIR Resources Tab**
   - Sample Patient, Observation, RiskAssessment, CommunicationRequest
   - Formatted as code cards

### 11. **Operations Dashboard**
   - API latency, model inference time
   - Alert delivery success rate
   - System uptime and performance metrics

## 🔄 Real-Time Updates

The dashboard auto-updates every 5 seconds:
- Vital signs change slightly to simulate real-time monitoring
- Risk scores gradually evolve
- Charts scroll horizontally showing new data points
- Animations remain smooth throughout

## 🎭 Design Features

- **Dark Theme**: Navy (#0f1419) background with professional appearance
- **Cyan Accents**: #00d5ff for highlights and borders
- **Glowing Effects**: Box shadows and smooth transitions
- **Responsive Layout**: Mobile-first design with md: breakpoints
- **Smooth Animations**: Pulse effects, fade-ins, slide transitions
- **Cards with Depth**: Soft shadows and rounded corners (rounded-lg)
- **Status Indicators**: Color-coded badges and status dots

## 📱 Responsive Design

- **Mobile**: Single column, stacked layout
- **Tablet**: 2-column grid layouts
- **Desktop**: 3-5 column grids with optimal spacing

## 💻 Browser Compatibility

Works on all modern browsers:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## 🔐 Data & Security

- **No Backend**: All data is dummy/simulated on frontend only
- **No API Calls**: Everything runs locally
- **HIPAA-Ready Structure**: Uses FHIR standards for data representation
- **Safe for Demo**: No real patient data involved

## 🚀 Hackathon Tips

1. **Impressive Visuals**: The glowing cyan theme and animations look polished
2. **Complete Feature Set**: All requested features included
3. **Real-Time Feel**: Auto-updating metrics and charts
4. **Production-Ready Code**: Properly commented and organized
5. **Easy Customization**: Modify colors in `tailwind.config.js`

## 📝 Code Organization

- **App.jsx**: All components in one file for easy modification
- **Well-Commented**: Each component has documentation
- **Reusable Components**: Cards, buttons, status indicators
- **Easy to Extend**: Add new tabs or features by duplicating patterns

## 🛠️ Customization

### Change Theme Colors
Edit `tailwind.config.js`:
```javascript
colors: {
  'navy': { /* change these */ },
  'cyan': { /* change these */ }
}
```

### Add New Metrics
In `App.jsx`, add new `VitalCard` components in the grid

### Modify Update Frequency
Change the interval in `useEffect`:
```javascript
const interval = setInterval(() => { ... }, 5000); // Change 5000 to desired ms
```

## 📚 Learning Resources

- [React Docs](https://react.dev)
- [Vite Guide](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Recharts](https://recharts.org)
- [FHIR Standard](https://www.hl7.org/fhir/)

## 🎯 Next Steps

For production deployment:
1. Connect to real backend API
2. Implement actual vital sign streaming
3. Integrate real Claude API calls
4. Add authentication and authorization
5. Implement FHIR resource storage
6. Add WhatsApp integration

## 📄 License

Created for hackathon presentation. Feel free to modify and use!

---

**Built with ❤️ for SilentCode Hackathon Project**
