/**
 * EECH 2D Device Visualization
 * SVG Cross-Section View of Thermoelectric Cube
 * PINUS 3.0 Competition - Zahy & Ilham
 * 
 * CORRECT PHYSICS LAYOUT (bottom to top):
 * 1. SAND (heat source) - bottom, underground
 * 2. HOT PLATE (thermal absorber) - in contact with sand
 * 3. TEG MODULE (Seebeck converter) - between hot and cold
 * 4. HEATSINK (cold side) - exposed to air
 * 5. BATTERY (energy storage) - above heatsink
 * 6. LED ARRAY (output) - top, visible
 */

let animationFrame = 0;
let animationInterval = null;
let showLabels = false; // Default: labels hidden

/**
 * Initialize 2D visualization
 */
export function init2D() {
  const svg = document.getElementById('svg-2d');
  if (!svg) return;

  // Start animation loop
  animationInterval = setInterval(() => {
    animationFrame = (animationFrame + 1) % 120;
  }, 50);

  // Initial render
  render2D({ deltaT: 20, ledIntensity: 0.5, charging: true, T_plate: 45, T_air: 25 });
}

/**
 * Toggle labels visibility
 */
export function toggleLabels(show) {
  showLabels = show;
}

/**
 * Render 2D device with current physics state
 * @param {Object} results - Physics calculation results
 */
export function render2D(results) {
  const svg = document.getElementById('svg-2d');
  if (!svg) return;

  const { deltaT, ledIntensity, charging, T_plate = 45, T_air = 25 } = results;

  // Heat intensity for colors (0-1)
  const heatIntensity = Math.min(1, Math.max(0, deltaT / 50));

  // Colors based on temperature
  const hotColor = `hsl(${15 - heatIntensity * 15}, 90%, ${55 + heatIntensity * 20}%)`;
  const coldColor = `hsl(${200 + heatIntensity * 20}, 70%, ${65 + heatIntensity * 15}%)`;

  // Arrow offset for animation
  const arrowOffset = (animationFrame * 2) % 50;

  // Label visibility
  const labelOpacity = showLabels ? 1 : 0;

  svg.innerHTML = `
    <!-- Definitions -->
    <defs>
      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#87ceeb"/>
        <stop offset="100%" stop-color="#4a90d9"/>
      </linearGradient>
      <linearGradient id="hotGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${hotColor}"/>
        <stop offset="100%" stop-color="hsl(25, 80%, 45%)"/>
      </linearGradient>
      <linearGradient id="coldGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${coldColor}"/>
        <stop offset="100%" stop-color="hsl(200, 60%, 55%)"/>
      </linearGradient>
      <linearGradient id="sandGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#d4b896"/>
        <stop offset="50%" stop-color="#c4a882"/>
        <stop offset="100%" stop-color="#a67c52"/>
      </linearGradient>
      <filter id="glow">
        <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
      <filter id="strongGlow">
        <feGaussianBlur stdDeviation="8" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    
    <!-- Sky background -->
    <rect x="0" y="0" width="500" height="350" fill="url(#skyGrad)" opacity="0.4"/>
    
    <!-- Ground level indicator -->
    <line x1="0" y1="350" x2="500" y2="350" stroke="#8b7355" stroke-width="2" stroke-dasharray="10,5"/>
    <text x="480" y="345" text-anchor="end" font-size="10" fill="#666">Permukaan Tanah</text>
    
    <!-- Underground Sand -->
    <rect x="0" y="350" width="500" height="200" fill="url(#sandGrad)"/>
    
    <!-- === DEVICE STRUCTURE (from bottom to top) === -->
    <g transform="translate(125, 80)">
      
      <!-- Device shadow -->
      <rect x="8" y="8" width="250" height="380" rx="8" fill="rgba(0,0,0,0.15)"/>
      
      <!-- ========== LAYER 6: LED ARRAY (TOP) ========== -->
      <g transform="translate(0, 0)">
        <rect x="0" y="0" width="250" height="50" rx="8" ry="8" fill="#1a202c" stroke="#2d3748" stroke-width="2"/>
        
        <!-- LED bulbs with glow based on intensity -->
        ${generateLEDs(ledIntensity, charging)}
        
        <!-- Label overlay -->
        <text x="125" y="70" text-anchor="middle" fill="white" font-size="11" font-weight="500" opacity="${labelOpacity}">
          LED ARRAY (Output Cahaya)
        </text>
      </g>
      
      <!-- ========== LAYER 5: BATTERY PACK ========== -->
      <g transform="translate(0, 55)">
        <rect x="10" y="0" width="230" height="45" rx="4" fill="#1a1a1a" stroke="#333" stroke-width="1"/>
        
        <!-- Battery cells with terminals -->
        <rect x="20" y="10" width="45" height="25" rx="3" fill="#2d3748" stroke="#4a5568"/>
        <rect x="70" y="10" width="45" height="25" rx="3" fill="#2d3748" stroke="#4a5568"/>
        <rect x="120" y="10" width="45" height="25" rx="3" fill="#2d3748" stroke="#4a5568"/>
        <rect x="170" y="10" width="45" height="25" rx="3" fill="#2d3748" stroke="#4a5568"/>
        
        <!-- + terminals -->
        <rect x="62" y="15" width="4" height="15" fill="#888"/>
        <rect x="112" y="15" width="4" height="15" fill="#888"/>
        <rect x="162" y="15" width="4" height="15" fill="#888"/>
        <rect x="212" y="15" width="4" height="15" fill="#888"/>
        
        <!-- Label -->
        <text x="125" y="58" text-anchor="middle" fill="white" font-size="11" font-weight="500" opacity="${labelOpacity}">
          BATTERY PACK (3.7V Li-ion)
        </text>
      </g>
      
      <!-- ========== LAYER 4: HEATSINK (Cold Side) ========== -->
      <g transform="translate(0, 105)">
        <rect x="5" y="0" width="240" height="60" fill="url(#coldGrad)" rx="4"/>
        
        <!-- Heatsink fins (larger, more visible) -->
        ${generateHeatsinkFins()}
        
        <!-- Cold air flow arrows -->
        ${generateCoolAirArrows(arrowOffset)}
        
        <!-- Label -->
        <text x="125" y="75" text-anchor="middle" fill="white" font-size="11" font-weight="500" opacity="${labelOpacity}">
          HEATSINK (Sisi Dingin - ${T_air}°C)
        </text>
      </g>
      
      <!-- ========== LAYER 3: TEG MODULE (Seebeck Converter) ========== -->
      <g transform="translate(0, 170)">
        <rect x="25" y="0" width="200" height="45" fill="#1e3a5f" stroke="#0097a7" stroke-width="3" rx="4"/>
        
        <!-- TEG P-N junctions -->
        ${generateTEGPattern()}
        
        <!-- Electron flow -->
        ${charging ? generateElectronFlow(arrowOffset) : ''}
        
        <!-- Label -->
        <text x="125" y="60" text-anchor="middle" fill="white" font-size="11" font-weight="500" opacity="${labelOpacity}">
          TEG MODULE (Konversi Seebeck)
        </text>
      </g>
      
      <!-- ========== LAYER 2: HOT PLATE (Thermal Absorber) ========== -->
      <g transform="translate(0, 220)">
        <rect x="0" y="0" width="250" height="50" fill="url(#hotGrad)" rx="4"/>
        
        <!-- Heat wave pattern -->
        ${generateHeatPattern(heatIntensity)}
        
        <!-- Label -->
        <text x="125" y="68" text-anchor="middle" fill="white" font-size="11" font-weight="500" opacity="${labelOpacity}">
          HOT PLATE (Penyerap Panas - ${T_plate}°C)
        </text>
      </g>
      
      <!-- ========== LAYER 1: BURIED IN SAND ========== -->
      <g transform="translate(0, 270)">
        <!-- Device base buried in sand -->
        <rect x="-10" y="0" width="270" height="80" fill="#c4a882" opacity="0.9"/>
        <rect x="0" y="5" width="250" height="35" fill="hsl(30, 50%, 35%)" rx="0" ry="4"/>
        
        <!-- Thermal conductor pattern -->
        <g fill="#a67c52" opacity="0.6">
          <circle cx="40" cy="60" r="8"/>
          <circle cx="90" cy="55" r="6"/>
          <circle cx="140" cy="62" r="7"/>
          <circle cx="190" cy="58" r="5"/>
          <circle cx="220" cy="65" r="6"/>
        </g>
        
        <!-- Label -->
        <text x="125" y="100" text-anchor="middle" fill="#5d4a37" font-size="11" font-weight="500" opacity="${labelOpacity}">
          THERMAL MASS (Terkubur di Pasir)
        </text>
      </g>
    </g>
    
    <!-- Heat arrows from sand (animated) -->
    ${deltaT > 0 ? generateHeatArrows(arrowOffset, heatIntensity) : ''}
    
    <!-- Temperature indicators on the right -->
    <g class="temp-indicators" font-size="12" fill="#1a2a3a">
      <!-- T_cold (air) -->
      <text x="420" y="160" font-weight="bold">T<tspan font-size="8" dy="2">cold</tspan></text>
      <text x="420" y="175" font-family="monospace" fill="#2196f3">${T_air}°C</text>
      
      <!-- Delta T -->
      <text x="420" y="250" font-weight="bold">ΔT</text>
      <text x="420" y="265" font-family="monospace" fill="#00bcd4">${deltaT.toFixed(1)} K</text>
      
      <!-- T_hot (plate) -->
      <text x="420" y="340" font-weight="bold">T<tspan font-size="8" dy="2">hot</tspan></text>
      <text x="420" y="355" font-family="monospace" fill="#ef5350">${T_plate}°C</text>
    </g>
    
    <!-- Physics readout box -->
    <g transform="translate(10, 10)">
      <rect width="130" height="80" rx="10" fill="rgba(255,255,255,0.95)" stroke="#e0e0e0"/>
      <text x="12" y="22" font-size="12" font-weight="bold" fill="#333">Physics Readout</text>
      <text x="12" y="38" font-size="11" fill="#666">ΔT: ${deltaT.toFixed(1)} K</text>
      <text x="12" y="52" font-size="11" fill="#666">V: ${results.display?.voltage || '0 mV'}</text>
      <text x="12" y="66" font-size="11" fill="#666">P: ${results.display?.power || '0 µW'}</text>
    </g>
    
    <!-- Power generation indicator -->
    ${charging ? `
      <g transform="translate(380, 10)">
        <rect width="100" height="30" rx="6" fill="rgba(76, 175, 80, 0.9)"/>
        <text x="50" y="20" text-anchor="middle" fill="white" font-size="11" font-weight="500">⚡ Generating</text>
      </g>
    ` : ''}
  `;
}

/**
 * Generate LED elements with proper glow effect
 */
function generateLEDs(intensity, charging) {
  const leds = [];
  const count = 5;
  const startX = 35;
  const spacing = 45;

  for (let i = 0; i < count; i++) {
    const x = startX + i * spacing;
    const brightness = charging ? 0.4 + intensity * 0.6 : 0.15;
    const glowSize = charging ? 6 + intensity * 10 : 0;
    const ledColor = charging ? '#ffeb3b' : '#444';

    leds.push(`
      <circle cx="${x}" cy="25" r="10" fill="${ledColor}" opacity="${brightness}" 
              ${charging && intensity > 0.3 ? 'filter="url(#glow)"' : ''}/>
      ${charging && intensity > 0.5 ? `
        <circle cx="${x}" cy="25" r="${glowSize}" fill="#fff9c4" opacity="${intensity * 0.4}" filter="url(#strongGlow)"/>
      ` : ''}
    `);
  }

  return leds.join('');
}

/**
 * Generate heatsink fins
 */
function generateHeatsinkFins() {
  const fins = [];
  const count = 10;

  for (let i = 0; i < count; i++) {
    const x = 15 + i * 22;
    fins.push(`
      <rect x="${x}" y="8" width="12" height="44" fill="#b0bec5" rx="2" stroke="#90a4ae" stroke-width="0.5"/>
    `);
  }

  return fins.join('');
}

/**
 * Generate cool air flow arrows
 */
function generateCoolAirArrows(offset) {
  const arrows = [];
  const animOffset = (offset * 0.3) % 30;

  for (let i = 0; i < 3; i++) {
    const x = -40 - animOffset + i * 10;
    const y = 20 + i * 15;

    arrows.push(`
      <g opacity="0.6">
        <line x1="${x + 30}" y1="${y}" x2="${x}" y2="${y}" 
              stroke="#64b5f6" stroke-width="2" stroke-linecap="round"/>
        <polygon points="${x + 3},${y - 4} ${x + 3},${y + 4} ${x - 5},${y}" fill="#64b5f6"/>
      </g>
    `);
  }

  arrows.push(`<text x="-60" y="15" font-size="9" fill="#1976d2">Udara Dingin</text>`);

  return `<g transform="translate(0, 0)">${arrows.join('')}</g>`;
}

/**
 * Generate TEG pattern (P-N semiconductors)
 */
function generateTEGPattern() {
  const elements = [];
  const count = 9;

  for (let i = 0; i < count; i++) {
    const x = 35 + i * 18;
    // P-type (red) and N-type (blue) alternating
    elements.push(`<rect x="${x}" y="8" width="6" height="28" fill="#ef5350" rx="1"/>`);
    elements.push(`<rect x="${x + 8}" y="8" width="6" height="28" fill="#42a5f5" rx="1"/>`);
  }

  return elements.join('');
}

/**
 * Generate electron flow animation
 */
function generateElectronFlow(offset) {
  const electrons = [];
  const animY = (offset * 0.5) % 30;

  for (let i = 0; i < 5; i++) {
    const x = 50 + i * 38;
    electrons.push(`
      <circle cx="${x}" cy="${22 - animY + (i % 2) * 10}" r="3" fill="#4caf50" opacity="0.8">
        <animate attributeName="cy" values="30;10;30" dur="0.8s" repeatCount="indefinite" begin="${i * 0.15}s"/>
      </circle>
    `);
  }

  return `<g>${electrons.join('')}</g>`;
}

/**
 * Generate heat absorption pattern
 */
function generateHeatPattern(intensity) {
  const waves = [];
  const count = 5;

  for (let i = 0; i < count; i++) {
    const x = 25 + i * 45;
    const opacity = 0.3 + intensity * 0.5;
    waves.push(`
      <path d="M${x},40 Q${x + 10},25 ${x + 22},40 Q${x + 34},55 ${x + 45},40" 
            fill="none" stroke="rgba(255,200,100,${opacity})" stroke-width="3">
        <animate attributeName="d" 
                 values="M${x},40 Q${x + 10},25 ${x + 22},40 Q${x + 34},55 ${x + 45},40;
                         M${x},40 Q${x + 10},55 ${x + 22},40 Q${x + 34},25 ${x + 45},40;
                         M${x},40 Q${x + 10},25 ${x + 22},40 Q${x + 34},55 ${x + 45},40"
                 dur="2.5s" repeatCount="indefinite"/>
      </path>
    `);
  }

  return waves.join('');
}

/**
 * Generate heat arrows from ground/sand
 */
function generateHeatArrows(offset, intensity) {
  const arrows = [];
  const baseY = 420;
  const animOffset = (offset * 0.6) % 50;

  const positions = [180, 220, 260, 300, 340];

  positions.forEach((x, i) => {
    const y = baseY - animOffset - i * 5;
    const opacity = 0.4 + intensity * 0.5;

    arrows.push(`
      <g opacity="${opacity}">
        <line x1="${x}" y1="${y + 30}" x2="${x}" y2="${y}" 
              stroke="#ff7043" stroke-width="4" stroke-linecap="round">
          <animate attributeName="y1" values="${y + 30};${y - 20};${y + 30}" dur="2s" repeatCount="indefinite" begin="${i * 0.3}s"/>
          <animate attributeName="y2" values="${y};${y - 50};${y}" dur="2s" repeatCount="indefinite" begin="${i * 0.3}s"/>
        </line>
        <polygon points="${x - 6},${y + 2} ${x + 6},${y + 2} ${x},${y - 10}" fill="#ff7043">
          <animate attributeName="points" 
                   values="${x - 6},${y + 2} ${x + 6},${y + 2} ${x},${y - 10};
                           ${x - 6},${y - 48} ${x + 6},${y - 48} ${x},${y - 60};
                           ${x - 6},${y + 2} ${x + 6},${y + 2} ${x},${y - 10}"
                   dur="2s" repeatCount="indefinite" begin="${i * 0.3}s"/>
        </polygon>
      </g>
    `);
  });

  return arrows.join('');
}

/**
 * Update 2D visualization
 */
export function update2D(results) {
  render2D(results);
}

/**
 * Cleanup 2D visualization
 */
export function cleanup2D() {
  if (animationInterval) {
    clearInterval(animationInterval);
    animationInterval = null;
  }
}

/**
 * Get current labels state
 */
export function getLabelsState() {
  return showLabels;
}
