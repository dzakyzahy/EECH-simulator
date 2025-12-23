/**
 * EECH Physics Engine
 * Thermoelectric (Seebeck Effect) Calculations
 * PINUS 3.0 Competition - Zahy & Ilham
 */

// Default physics parameters (ensure hot > cold always)
export const DEFAULT_PARAMS = {
    T_plate: 45,      // Hot plate temperature (°C) - BOTTOM, absorbs heat from sand
    T_air: 25,        // Ambient air temperature (°C) - TOP, cooled by air
    S_module: 0.002,  // Seebeck coefficient (V/K)
    R_internal: 2,    // Internal resistance (Ω)
    R_load: 2,        // Load resistance (Ω)
    V_batt: 3.7       // Battery voltage (V)
};

// Preset scenarios (all have T_plate > T_air to ensure positive power)
export const PRESETS = {
    tropical: {
        name: 'Pantai Tropis',
        icon: '🏖️',
        T_plate: 55,
        T_air: 28,
        S_module: 0.002,
        R_internal: 2,
        R_load: 2
    },
    windy: {
        name: 'Malam Berangin',
        icon: '💨',
        T_plate: 40,
        T_air: 22,
        S_module: 0.0025,
        R_internal: 1.5,
        R_load: 1.5
    },
    optimistic: {
        name: 'Lab Optimis',
        icon: '🔬',
        T_plate: 70,
        T_air: 15,
        S_module: 0.004,
        R_internal: 1,
        R_load: 1
    }
};

/**
 * Calculate thermoelectric physics results
 * All values are guaranteed positive (no negative current/voltage)
 * @param {Object} params - Physics parameters
 * @returns {Object} Calculated results
 */
export function calculatePhysics(params) {
    const { T_plate, T_air, S_module, R_internal, R_load } = params;

    // Temperature difference (K = °C for differences)
    // Always use absolute value to ensure positive results
    const deltaT = Math.max(0, T_plate - T_air);

    // Open circuit voltage (Seebeck effect) - always positive
    const voltage = Math.abs(S_module * deltaT);

    // Total circuit resistance
    const R_total = R_internal + R_load;

    // Current through load - always positive
    const current = R_total > 0 ? voltage / R_total : 0;

    // Power delivered to load - always positive (I²R)
    const P_load = current * current * R_load;

    // Maximum power (when R_load = R_internal)
    const P_max = R_internal > 0 ? (voltage * voltage) / (4 * R_internal) : 0;

    // Efficiency (ratio of actual to maximum power)
    const efficiency = P_max > 0 ? (P_load / P_max) * 100 : 0;

    // Check if generating power (need meaningful ΔT)
    const charging = deltaT > 1 && P_load > 1e-9;

    // LED status based on power output
    const ledActive = P_load > 1e-7; // 0.1 µW minimum
    // Scale LED intensity: 0 at 0W, 1 at 1mW
    const ledIntensity = Math.min(1, P_load / 0.001);

    return {
        deltaT: Math.round(deltaT * 10) / 10,
        voltage: voltage,
        current: current,
        P_load: P_load,
        P_max: P_max,
        efficiency: Math.min(100, Math.max(0, efficiency)),
        charging: charging,
        ledActive: ledActive,
        ledIntensity: ledIntensity,
        // Formatted values for display (all positive)
        display: {
            deltaT: `${deltaT.toFixed(1)} K`,
            voltage: formatVoltage(voltage),
            current: formatCurrent(current),
            power: formatPower(P_load),
            efficiency: `${Math.round(efficiency)}%`
        }
    };
}

/**
 * Simulate 24-hour thermal cycle
 * Ensures T_plate > T_air for all hours
 * @param {Object} baseParams - Base parameters
 * @param {string} presetType - Preset type
 * @returns {Array} Simulation data points
 */
export function simulateThermalCycle(baseParams, presetType = 'tropical') {
    const data = [];
    let energyCumulative = 0;

    for (let hour = 0; hour < 24; hour++) {
        // Simulate temperature variation based on time of day
        const { T_plate, T_air } = getTemperatureForHour(hour, presetType);

        const params = {
            ...baseParams,
            T_plate,
            T_air
        };

        const results = calculatePhysics(params);

        // Add power for this hour to cumulative (Wh = W * 1h)
        energyCumulative += results.P_load;

        data.push({
            hour,
            T_plate: Math.round(T_plate * 10) / 10,
            T_air: Math.round(T_air * 10) / 10,
            deltaT: results.deltaT,
            voltage: results.voltage,
            current: results.current,
            power: results.P_load,
            energy_cumulative: energyCumulative
        });
    }

    return data;
}

/**
 * Get temperature values for a specific hour
 * Ensures T_plate > T_air always (device needs heat from sand)
 */
function getTemperatureForHour(hour, presetType) {
    // Time factor: 0 at 6AM, 1 at noon, 0 at 6PM
    const timeRad = ((hour - 6) / 24) * 2 * Math.PI;
    const dayFactor = Math.max(0, Math.sin(timeRad));

    switch (presetType) {
        case 'tropical':
            // Hot tropical beach - sand heats up during day
            return {
                T_plate: 35 + 30 * dayFactor,  // 35-65°C
                T_air: 26 + 6 * dayFactor      // 26-32°C
            };

        case 'windy':
            // Windy conditions - better cooling, more ΔT at night
            return {
                T_plate: 30 + 20 * dayFactor,  // 30-50°C
                T_air: 18 + 4 * dayFactor      // 18-22°C
            };

        case 'optimistic':
            // Lab conditions - consistent large ΔT
            return {
                T_plate: 55 + 20 * dayFactor,  // 55-75°C
                T_air: 12 + 3 * dayFactor      // 12-15°C
            };

        default:
            return { T_plate: 45, T_air: 25 };
    }
}

/**
 * Format voltage for display
 */
function formatVoltage(v) {
    const absV = Math.abs(v);
    if (absV >= 1) return `${v.toFixed(2)} V`;
    if (absV >= 0.001) return `${(v * 1000).toFixed(1)} mV`;
    return `${(v * 1000000).toFixed(0)} µV`;
}

/**
 * Format current for display
 */
function formatCurrent(i) {
    const absI = Math.abs(i);
    if (absI >= 1) return `${i.toFixed(2)} A`;
    if (absI >= 0.001) return `${(i * 1000).toFixed(1)} mA`;
    return `${(i * 1000000).toFixed(0)} µA`;
}

/**
 * Format power for display
 */
function formatPower(p) {
    const absP = Math.abs(p);
    if (absP >= 1) return `${p.toFixed(2)} W`;
    if (absP >= 0.001) return `${(p * 1000).toFixed(2)} mW`;
    return `${(p * 1000000).toFixed(1)} µW`;
}

/**
 * Generate CSV data for export with proper formatting
 * Uses semicolons for better Excel compatibility and proper spacing
 */
export function generateCSV(data) {
    // Header with proper column labels and spacing
    const headers = [
        'Hour',
        'T_plate (°C)',
        'T_air (°C)',
        'ΔT (K)',
        'Voltage (mV)',
        'Current (mA)',
        'Power (µW)',
        'Energy Cumulative (µWh)'
    ].join(',');

    // Data rows with proper number formatting
    const rows = data.map(d => {
        return [
            d.hour.toString().padStart(2, '0'),                    // Hour
            d.T_plate.toFixed(1),                                  // T_plate °C
            d.T_air.toFixed(1),                                    // T_air °C
            d.deltaT.toFixed(1),                                   // ΔT K
            (d.voltage * 1000).toFixed(2),                         // Voltage mV
            (d.current * 1000).toFixed(3),                         // Current mA
            (d.power * 1000000).toFixed(2),                        // Power µW
            (d.energy_cumulative * 1000000).toFixed(2)             // Energy µWh
        ].join(',');
    });

    return headers + '\n' + rows.join('\n');
}
