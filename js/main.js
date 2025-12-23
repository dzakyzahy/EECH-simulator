/**
 * EECH Main Application
 * ECO ENERGY COASTAL HARVESTER
 * PINUS 3.0 Competition - Zahy & Ilham
 */

import { DEFAULT_PARAMS, PRESETS, calculatePhysics, simulateThermalCycle, generateCSV } from './physics.js';
import { init2D, update2D, cleanup2D, toggleLabels as toggle2DLabels } from './device2d.js';
import {
    init3D, update3D, setAutoRotate, getAutoRotate, resetCamera, cleanup3D,
    setLabelsVisible, getLabelsVisible, setEnvironmentVisible, getEnvironmentVisible
} from './device3d.js';
import { initBackground, cleanupBackground } from './background.js';

// Application state
const state = {
    mode: 'learning',
    view: '2d',
    params: { ...DEFAULT_PARAMS },
    results: null,
    simulationData: [],
    isSimulating: false,
    batteryPercent: 50,
    batteryCapacity: 1000, // mWh
    show2DLabels: false,
    show3DLabels: false,
    show3DEnv: false
};

// DOM Elements cache
const elements = {};

/**
 * Initialize application
 */
function init() {
    console.log('🌊 EECH Simulator Starting...');

    cacheElements();
    initBackground();
    init2D();
    init3DWhenReady();
    setupEventListeners();
    updatePhysics();

    console.log('✅ EECH Simulator Ready');
}

/**
 * Cache frequently accessed DOM elements
 */
function cacheElements() {
    // Sliders
    elements.sliderTPlate = document.getElementById('slider-t-plate');
    elements.sliderTAir = document.getElementById('slider-t-air');
    elements.sliderSeebeck = document.getElementById('slider-seebeck');
    elements.sliderRInt = document.getElementById('slider-r-int');
    elements.sliderRLoad = document.getElementById('slider-r-load');

    // Slider values
    elements.valTPlate = document.getElementById('val-t-plate');
    elements.valTAir = document.getElementById('val-t-air');
    elements.valSeebeck = document.getElementById('val-seebeck');
    elements.valRInt = document.getElementById('val-r-int');
    elements.valRLoad = document.getElementById('val-r-load');

    // Buttons
    elements.btnModeToggle = document.getElementById('btn-mode-toggle');
    elements.btnFullscreen = document.getElementById('btn-fullscreen');
    elements.btnRun = document.getElementById('btn-run');
    elements.btnReset = document.getElementById('btn-reset');
    elements.btnExport = document.getElementById('btn-export');
    elements.btnRotate = document.getElementById('btn-rotate');
    elements.btnCloseInfo = document.getElementById('btn-close-info');

    // New toggle buttons
    elements.btn2DLabels = document.getElementById('btn-2d-labels');
    elements.btn2DFullscreen = document.getElementById('btn-2d-fullscreen');
    elements.btn3DLabels = document.getElementById('btn-3d-labels');
    elements.btn3DEnv = document.getElementById('btn-3d-env');
    elements.btn3DFullscreen = document.getElementById('btn-3d-fullscreen');
    elements.btnChartFullscreen = document.getElementById('btn-chart-fullscreen');

    // Views
    elements.view2d = document.getElementById('view-2d');
    elements.view3d = document.getElementById('view-3d');
    elements.viewChart = document.getElementById('view-chart');
    elements.physicsInfo = document.getElementById('physics-info');

    // Chart
    elements.chartCanvas = document.getElementById('chart-canvas');
    elements.chartPlaceholder = document.getElementById('chart-placeholder');

    // Fullscreen modal
    elements.fullscreenModal = document.getElementById('fullscreen-modal');
    elements.fullscreenTitle = document.getElementById('fullscreen-title');
    elements.fullscreenContent = document.getElementById('fullscreen-content');
    elements.btnCloseFullscreen = document.getElementById('btn-close-fullscreen');

    // Metrics
    elements.metricDeltaT = document.getElementById('metric-delta-t');
    elements.metricVoltage = document.getElementById('metric-voltage');
    elements.metricCurrent = document.getElementById('metric-current');
    elements.metricPower = document.getElementById('metric-power');
    elements.efficiencyFill = document.getElementById('efficiency-fill');
    elements.efficiencyValue = document.getElementById('efficiency-value');
    elements.batteryLevel = document.getElementById('battery-level');
    elements.batteryPercent = document.getElementById('battery-percent');
    elements.chargingStatus = document.getElementById('charging-status');
    elements.ledBulb = document.getElementById('led-bulb');
    elements.ledGlow = document.getElementById('led-glow');
    elements.ledText = document.getElementById('led-text');
    elements.statusHeating = document.getElementById('status-heating');
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Slider events - ensure T_plate > T_air
    const sliders = [
        { el: elements.sliderTPlate, param: 'T_plate', display: elements.valTPlate, unit: '°C' },
        { el: elements.sliderTAir, param: 'T_air', display: elements.valTAir, unit: '°C' },
        { el: elements.sliderSeebeck, param: 'S_module', display: elements.valSeebeck, unit: ' V/K', precision: 4 },
        { el: elements.sliderRInt, param: 'R_internal', display: elements.valRInt, unit: ' Ω' },
        { el: elements.sliderRLoad, param: 'R_load', display: elements.valRLoad, unit: ' Ω' }
    ];

    sliders.forEach(({ el, param, display, unit, precision = 1 }) => {
        if (el) {
            el.addEventListener('input', () => {
                let value = parseFloat(el.value);

                // Ensure T_plate > T_air
                if (param === 'T_plate' && value <= state.params.T_air) {
                    value = state.params.T_air + 5;
                    el.value = value;
                }
                if (param === 'T_air' && value >= state.params.T_plate) {
                    value = state.params.T_plate - 5;
                    el.value = value;
                }

                state.params[param] = value;
                if (display) {
                    display.textContent = `${value.toFixed(precision)}${unit}`;
                }
                updatePhysics();
            });
        }
    });

    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.dataset.view;
            switchView(view);
        });
    });

    // Preset buttons
    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const preset = btn.dataset.preset;
            applyPreset(preset);
            document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Mode toggle
    if (elements.btnModeToggle) {
        elements.btnModeToggle.addEventListener('click', toggleMode);
    }

    // Simulation controls
    if (elements.btnRun) {
        elements.btnRun.addEventListener('click', runSimulation);
    }

    if (elements.btnReset) {
        elements.btnReset.addEventListener('click', resetSimulation);
    }

    if (elements.btnExport) {
        elements.btnExport.addEventListener('click', exportData);
    }

    // 3D controls
    if (elements.btnRotate) {
        // Start with auto-rotate OFF
        elements.btnRotate.classList.remove('active');
        elements.btnRotate.addEventListener('click', () => {
            const newState = !getAutoRotate();
            setAutoRotate(newState);
            elements.btnRotate.classList.toggle('active', newState);
        });
    }

    // 2D Labels toggle
    if (elements.btn2DLabels) {
        elements.btn2DLabels.addEventListener('click', () => {
            state.show2DLabels = !state.show2DLabels;
            toggle2DLabels(state.show2DLabels);
            elements.btn2DLabels.classList.toggle('active', state.show2DLabels);
            updatePhysics();
        });
    }

    // 2D Fullscreen
    if (elements.btn2DFullscreen) {
        elements.btn2DFullscreen.addEventListener('click', () => {
            openFullscreen('2D Cross-Section', 'svg');
        });
    }

    // 3D Labels toggle
    if (elements.btn3DLabels) {
        elements.btn3DLabels.addEventListener('click', () => {
            state.show3DLabels = !state.show3DLabels;
            setLabelsVisible(state.show3DLabels);
            elements.btn3DLabels.classList.toggle('active', state.show3DLabels);
        });
    }

    // 3D Environment toggle
    if (elements.btn3DEnv) {
        elements.btn3DEnv.addEventListener('click', () => {
            state.show3DEnv = !state.show3DEnv;
            setEnvironmentVisible(state.show3DEnv);
            elements.btn3DEnv.classList.toggle('active', state.show3DEnv);
        });
    }

    // 3D Fullscreen
    if (elements.btn3DFullscreen) {
        elements.btn3DFullscreen.addEventListener('click', () => {
            openFullscreen('3D Interactive Model', 'canvas');
        });
    }

    // Chart Fullscreen
    if (elements.btnChartFullscreen) {
        elements.btnChartFullscreen.addEventListener('click', () => {
            openFullscreen('Grafik Simulasi 24 Jam', 'chart');
        });
    }

    // Close fullscreen
    if (elements.btnCloseFullscreen) {
        elements.btnCloseFullscreen.addEventListener('click', closeFullscreen);
    }

    // Close physics info
    if (elements.btnCloseInfo) {
        elements.btnCloseInfo.addEventListener('click', () => {
            if (elements.physicsInfo) {
                elements.physicsInfo.classList.add('hidden');
            }
        });
    }

    // Global fullscreen
    if (elements.btnFullscreen) {
        elements.btnFullscreen.addEventListener('click', toggleGlobalFullscreen);
    }
}

/**
 * Initialize 3D when canvas is visible
 */
function init3DWhenReady() {
    setTimeout(() => {
        init3D();
    }, 100);
}

/**
 * Update physics calculations and UI
 */
function updatePhysics() {
    state.results = calculatePhysics(state.params);
    updateMetricsDisplay();

    const vizData = {
        ...state.results,
        T_plate: state.params.T_plate,
        T_air: state.params.T_air
    };

    update2D(vizData);
    update3D(vizData);
    updateBattery();
}

/**
 * Update metrics display
 */
function updateMetricsDisplay() {
    const { display, efficiency, charging, ledActive, P_load, ledIntensity } = state.results;

    if (elements.metricDeltaT) elements.metricDeltaT.textContent = display.deltaT;
    if (elements.metricVoltage) elements.metricVoltage.textContent = display.voltage;
    if (elements.metricCurrent) elements.metricCurrent.textContent = display.current;
    if (elements.metricPower) elements.metricPower.textContent = display.power;

    if (elements.efficiencyFill) {
        elements.efficiencyFill.style.width = `${efficiency}%`;
    }
    if (elements.efficiencyValue) {
        elements.efficiencyValue.textContent = `${Math.round(efficiency)}%`;
    }

    if (elements.chargingStatus) {
        elements.chargingStatus.textContent = charging ? '⚡ Charging' : '— Idle';
        elements.chargingStatus.className = charging ? 'charging' : '';
    }

    // LED status with better visual difference
    if (elements.ledBulb) {
        if (ledIntensity > 0.5) {
            elements.ledBulb.className = 'led-bulb bright';
        } else if (ledIntensity > 0.1) {
            elements.ledBulb.className = 'led-bulb';
        } else {
            elements.ledBulb.className = 'led-bulb dim';
        }
    }

    if (elements.ledGlow) {
        if (ledIntensity > 0.5) {
            elements.ledGlow.className = 'led-glow bright';
        } else if (ledIntensity > 0.1) {
            elements.ledGlow.className = 'led-glow';
        } else {
            elements.ledGlow.className = 'led-glow dim';
        }
    }

    if (elements.ledText) {
        elements.ledText.textContent = ledActive ? `Aktif - ${display.power}` : 'Tidak Aktif';
    }

    if (elements.statusHeating) {
        const deltaT = state.results.deltaT;
        if (deltaT > 10) {
            elements.statusHeating.textContent = '🔥 High ΔT';
            elements.statusHeating.style.background = 'rgba(255, 87, 34, 0.3)';
            elements.statusHeating.style.color = '#ff7043';
        } else if (deltaT > 5) {
            elements.statusHeating.textContent = '🌡️ Generating';
            elements.statusHeating.style.background = 'rgba(255, 152, 0, 0.2)';
            elements.statusHeating.style.color = '#ffb74d';
        } else {
            elements.statusHeating.textContent = '⚖️ Low ΔT';
            elements.statusHeating.style.background = 'rgba(158, 158, 158, 0.2)';
            elements.statusHeating.style.color = '#9e9e9e';
        }
    }
}

/**
 * Update battery simulation with better logic
 */
function updateBattery() {
    const { charging, P_load } = state.results;

    // Power in µW, convert to charging rate
    const powerMicroW = P_load * 1000000;

    if (charging && powerMicroW > 10) {
        // Charging: add power (scaled appropriately)
        const chargeRate = powerMicroW / 10000; // Scale factor
        state.batteryPercent = Math.min(100, state.batteryPercent + chargeRate * 0.1);
    } else {
        // Slow drain when not charging
        state.batteryPercent = Math.max(0, state.batteryPercent - 0.005);
    }

    if (elements.batteryLevel) {
        elements.batteryLevel.style.width = `${state.batteryPercent}%`;

        if (state.batteryPercent > 60) {
            elements.batteryLevel.style.background = 'linear-gradient(90deg, #4caf50, #8bc34a)';
        } else if (state.batteryPercent > 30) {
            elements.batteryLevel.style.background = 'linear-gradient(90deg, #ff9800, #ffc107)';
        } else {
            elements.batteryLevel.style.background = 'linear-gradient(90deg, #f44336, #ff5722)';
        }
    }

    if (elements.batteryPercent) {
        elements.batteryPercent.textContent = `${Math.round(state.batteryPercent)}%`;
    }
}

/**
 * Switch between views
 */
function switchView(view) {
    state.view = view;

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === view);
    });

    if (elements.view2d) elements.view2d.classList.toggle('active', view === '2d');
    if (elements.view3d) elements.view3d.classList.toggle('active', view === '3d');
    if (elements.viewChart) elements.viewChart.classList.toggle('active', view === 'chart');

    if (view === '3d') {
        setTimeout(() => init3D(), 50);
    }
}

/**
 * Apply preset values
 */
function applyPreset(presetName) {
    const preset = PRESETS[presetName];
    if (!preset) return;

    state.params = {
        ...state.params,
        T_plate: preset.T_plate,
        T_air: preset.T_air,
        S_module: preset.S_module,
        R_internal: preset.R_internal,
        R_load: preset.R_load
    };

    // Update slider values
    if (elements.sliderTPlate) {
        elements.sliderTPlate.value = preset.T_plate;
        elements.valTPlate.textContent = `${preset.T_plate}°C`;
    }
    if (elements.sliderTAir) {
        elements.sliderTAir.value = preset.T_air;
        elements.valTAir.textContent = `${preset.T_air}°C`;
    }
    if (elements.sliderSeebeck) {
        elements.sliderSeebeck.value = preset.S_module;
        elements.valSeebeck.textContent = `${preset.S_module.toFixed(4)} V/K`;
    }
    if (elements.sliderRInt) {
        elements.sliderRInt.value = preset.R_internal;
        elements.valRInt.textContent = `${preset.R_internal} Ω`;
    }
    if (elements.sliderRLoad) {
        elements.sliderRLoad.value = preset.R_load;
        elements.valRLoad.textContent = `${preset.R_load} Ω`;
    }

    updatePhysics();
}

/**
 * Toggle learning/interactive mode
 */
function toggleMode() {
    state.mode = state.mode === 'learning' ? 'interactive' : 'learning';

    const modeIcon = elements.btnModeToggle?.querySelector('.mode-icon');
    const modeText = elements.btnModeToggle?.querySelector('.mode-text');

    if (state.mode === 'learning') {
        if (modeIcon) modeIcon.textContent = '📚';
        if (modeText) modeText.textContent = 'Learning Mode';
        if (elements.physicsInfo) elements.physicsInfo.classList.remove('hidden');
    } else {
        if (modeIcon) modeIcon.textContent = '🔬';
        if (modeText) modeText.textContent = 'Interactive Mode';
        if (elements.physicsInfo) elements.physicsInfo.classList.add('hidden');
    }
}

/**
 * Run 24-hour simulation
 */
async function runSimulation() {
    if (state.isSimulating) return;

    state.isSimulating = true;
    elements.btnRun.textContent = '⏳ Running...';
    elements.btnRun.disabled = true;

    const activePreset = document.querySelector('.preset-btn.active');
    const presetType = activePreset?.dataset.preset || 'tropical';

    await new Promise(resolve => setTimeout(resolve, 300));

    state.simulationData = simulateThermalCycle(state.params, presetType);

    console.log(`✅ Simulation complete: ${state.simulationData.length} data points`);

    // Draw chart
    drawChart();

    // Switch to chart view
    switchView('chart');

    state.isSimulating = false;
    elements.btnRun.textContent = '▶ Run 24h';
    elements.btnRun.disabled = false;
}

/**
 * Draw simulation chart
 */
function drawChart() {
    if (!elements.chartCanvas || state.simulationData.length === 0) return;

    const canvas = elements.chartCanvas;
    const ctx = canvas.getContext('2d');

    // Show canvas, hide placeholder
    canvas.classList.add('visible');
    if (elements.chartPlaceholder) elements.chartPlaceholder.classList.add('hidden');

    // Set canvas size
    const container = canvas.parentElement;
    canvas.width = container.clientWidth - 40;
    canvas.height = 350;

    const width = canvas.width;
    const height = canvas.height;
    const padding = { top: 40, right: 80, bottom: 50, left: 60 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Clear canvas
    ctx.fillStyle = 'rgba(30, 58, 95, 0.95)';
    ctx.fillRect(0, 0, width, height);

    // Find data ranges
    const maxPower = Math.max(...state.simulationData.map(d => d.power * 1000000)); // µW
    const maxTemp = Math.max(...state.simulationData.map(d => d.T_plate));
    const minTemp = Math.min(...state.simulationData.map(d => d.T_air));

    // Draw grid
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1;

    for (let i = 0; i <= 5; i++) {
        const y = padding.top + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(width - padding.right, y);
        ctx.stroke();
    }

    // Draw axes labels
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = '12px Inter, sans-serif';

    // X-axis (hours)
    for (let i = 0; i <= 24; i += 4) {
        const x = padding.left + (chartWidth / 24) * i;
        ctx.fillText(`${i}h`, x - 8, height - padding.bottom + 20);
    }

    // Title
    ctx.font = 'bold 14px Inter, sans-serif';
    ctx.fillStyle = 'white';
    ctx.fillText('Daya Output & Suhu selama 24 Jam', padding.left, 25);

    // Draw temperature lines
    ctx.lineWidth = 2;

    // T_plate line (red)
    ctx.strokeStyle = '#ff5722';
    ctx.beginPath();
    state.simulationData.forEach((d, i) => {
        const x = padding.left + (chartWidth / 23) * i;
        const y = padding.top + chartHeight - ((d.T_plate - minTemp) / (maxTemp - minTemp)) * chartHeight;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // T_air line (blue)
    ctx.strokeStyle = '#64b5f6';
    ctx.beginPath();
    state.simulationData.forEach((d, i) => {
        const x = padding.left + (chartWidth / 23) * i;
        const y = padding.top + chartHeight - ((d.T_air - minTemp) / (maxTemp - minTemp)) * chartHeight;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Power line (green, filled)
    ctx.fillStyle = 'rgba(76, 175, 80, 0.3)';
    ctx.strokeStyle = '#4caf50';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top + chartHeight);
    state.simulationData.forEach((d, i) => {
        const x = padding.left + (chartWidth / 23) * i;
        const y = padding.top + chartHeight - (d.power * 1000000 / maxPower) * chartHeight;
        ctx.lineTo(x, y);
    });
    ctx.lineTo(width - padding.right, padding.top + chartHeight);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Legend
    const legendY = height - 15;
    ctx.font = '11px Inter, sans-serif';

    ctx.fillStyle = '#ff5722';
    ctx.fillRect(padding.left, legendY - 8, 15, 3);
    ctx.fillStyle = 'white';
    ctx.fillText('T_plate', padding.left + 20, legendY);

    ctx.fillStyle = '#64b5f6';
    ctx.fillRect(padding.left + 90, legendY - 8, 15, 3);
    ctx.fillStyle = 'white';
    ctx.fillText('T_air', padding.left + 110, legendY);

    ctx.fillStyle = '#4caf50';
    ctx.fillRect(padding.left + 170, legendY - 8, 15, 3);
    ctx.fillStyle = 'white';
    ctx.fillText('Power', padding.left + 190, legendY);

    // Max power annotation
    ctx.fillStyle = '#4caf50';
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.fillText(`Max: ${maxPower.toFixed(1)} µW`, width - padding.right - 80, padding.top + 15);
}

/**
 * Reset simulation completely
 */
function resetSimulation() {
    // Reset to defaults
    state.params = { ...DEFAULT_PARAMS };
    state.simulationData = [];
    state.batteryPercent = 50;

    // Reset all sliders
    if (elements.sliderTPlate) {
        elements.sliderTPlate.value = DEFAULT_PARAMS.T_plate;
        elements.valTPlate.textContent = `${DEFAULT_PARAMS.T_plate}°C`;
    }
    if (elements.sliderTAir) {
        elements.sliderTAir.value = DEFAULT_PARAMS.T_air;
        elements.valTAir.textContent = `${DEFAULT_PARAMS.T_air}°C`;
    }
    if (elements.sliderSeebeck) {
        elements.sliderSeebeck.value = DEFAULT_PARAMS.S_module;
        elements.valSeebeck.textContent = `${DEFAULT_PARAMS.S_module.toFixed(4)} V/K`;
    }
    if (elements.sliderRInt) {
        elements.sliderRInt.value = DEFAULT_PARAMS.R_internal;
        elements.valRInt.textContent = `${DEFAULT_PARAMS.R_internal} Ω`;
    }
    if (elements.sliderRLoad) {
        elements.sliderRLoad.value = DEFAULT_PARAMS.R_load;
        elements.valRLoad.textContent = `${DEFAULT_PARAMS.R_load} Ω`;
    }

    // Reset presets
    document.querySelectorAll('.preset-btn').forEach((btn, i) => {
        btn.classList.toggle('active', i === 0);
    });

    // Reset chart
    if (elements.chartCanvas) {
        elements.chartCanvas.classList.remove('visible');
    }
    if (elements.chartPlaceholder) {
        elements.chartPlaceholder.classList.remove('hidden');
    }

    // Reset toggles
    state.show2DLabels = false;
    state.show3DLabels = false;
    state.show3DEnv = false;
    toggle2DLabels(false);
    setLabelsVisible(false);
    setEnvironmentVisible(false);

    if (elements.btn2DLabels) elements.btn2DLabels.classList.remove('active');
    if (elements.btn3DLabels) elements.btn3DLabels.classList.remove('active');
    if (elements.btn3DEnv) elements.btn3DEnv.classList.remove('active');

    updatePhysics();

    console.log('🔄 Simulation reset');
}

/**
 * Export simulation data as CSV
 */
function exportData() {
    if (state.simulationData.length === 0) {
        alert('Belum ada data simulasi.\n\nJalankan simulasi 24 jam terlebih dahulu dengan klik "Run 24h".');
        return;
    }

    const csv = generateCSV(state.simulationData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `EECH-simulation-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    console.log('📥 CSV exported');
}

/**
 * Open fullscreen modal
 */
function openFullscreen(title, type) {
    if (!elements.fullscreenModal) return;

    elements.fullscreenTitle.textContent = title;
    elements.fullscreenModal.classList.remove('hidden');
    elements.fullscreenContent.innerHTML = '';

    if (type === 'svg') {
        const svg = document.getElementById('svg-2d');
        if (svg) {
            const clone = svg.cloneNode(true);
            clone.style.width = '100%';
            clone.style.height = '100%';
            clone.style.maxWidth = '1200px';
            elements.fullscreenContent.appendChild(clone);
        }
    } else if (type === 'chart') {
        if (state.simulationData.length > 0) {
            const newCanvas = document.createElement('canvas');
            newCanvas.id = 'fullscreen-chart';
            newCanvas.style.width = '100%';
            newCanvas.style.height = '100%';
            elements.fullscreenContent.appendChild(newCanvas);

            // Redraw chart in fullscreen
            setTimeout(() => {
                const originalCanvas = elements.chartCanvas;
                elements.chartCanvas = newCanvas;
                drawChart();
                elements.chartCanvas = originalCanvas;
            }, 100);
        } else {
            elements.fullscreenContent.innerHTML = '<p style="color:white;text-align:center;">Tidak ada data simulasi</p>';
        }
    } else if (type === 'canvas') {
        elements.fullscreenContent.innerHTML = '<p style="color:white;text-align:center;">3D view tidak bisa di-fullscreen mode ini.<br>Gunakan tombol fullscreen browser (F11).</p>';
    }
}

/**
 * Close fullscreen modal
 */
function closeFullscreen() {
    if (elements.fullscreenModal) {
        elements.fullscreenModal.classList.add('hidden');
        elements.fullscreenContent.innerHTML = '';
    }
}

/**
 * Toggle global fullscreen
 */
function toggleGlobalFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(console.error);
    } else {
        document.exitFullscreen().catch(console.error);
    }
}

/**
 * Cleanup on page unload
 */
function cleanup() {
    cleanup2D();
    cleanup3D();
    cleanupBackground();
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

window.addEventListener('beforeunload', cleanup);
