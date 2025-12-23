# 🌊 EECH - ECO ENERGY COASTAL HARVESTER

**Interactive Thermoelectric Coastal Energy Harvester Simulator**

> 🏆 PINUS 3.0 Competition | Created by Zahy & Ilham

![EECH Banner](https://img.shields.io/badge/PINUS-3.0-gold?style=for-the-badge&logo=trophy)
![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=for-the-badge&logo=vite)
![Three.js](https://img.shields.io/badge/Three.js-0.180-black?style=for-the-badge&logo=three.js)

## ✨ Features

- **🎨 Glass-Liquid Design** - Modern glassmorphic UI with animated coastal background
- **📊 2D Visualization** - SVG cross-section view with animated heat flow
- **🎮 3D Interactive Model** - Three.js rendered thermoelectric device with environment
- **⚡ Physics Engine** - Accurate Seebeck effect calculations
- **📈 24-Hour Simulation** - Run and visualize daily thermal cycles
- **📥 CSV Export** - Export simulation data for analysis

## 🚀 Quick Start

### Development
```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

### Production Build
```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## 🌐 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Vercel will auto-detect Vite and configure build settings
3. Deploy!

### Netlify
1. Connect repository
2. Build command: `npm run build`
3. Publish directory: `dist`

### GitHub Pages
```bash
npm run build
# Push dist folder or use gh-pages package
```

## 🔬 Physics Model

The simulator uses the **Seebeck Effect** to model thermoelectric power generation:

```
ΔT = T_plate - T_air          (Temperature Difference)
V = S_module × ΔT             (Generated Voltage)
I = V / (R_internal + R_load) (Current)
P = V × I                     (Power Output)
```

## 📁 Project Structure

```
EECH/
├── index.html          # Main HTML
├── css/
│   └── styles.css      # Glass-liquid design system
└── js/
    ├── main.js         # Application controller
    ├── physics.js      # Thermoelectric calculations
    ├── device2d.js     # SVG 2D visualization
    ├── device3d.js     # Three.js 3D visualization
    └── background.js   # Animated coastal background
```

## 🎓 Educational Purpose

This simulator is designed for educational purposes in the PINUS 3.0 (Pekan Ilmiah Nusantara) competition to demonstrate:
- Renewable energy harvesting concepts
- Thermoelectric power generation
- Coastal energy potential in Indonesia

## 👥 Authors

- **Zahy** - Development & Design
- **Ilham** - Research & Physics

## 📄 License

MIT License - Feel free to use for educational purposes!

---

**🌊 Harnessing the power of Indonesian coastal thermal energy! ⚡**
