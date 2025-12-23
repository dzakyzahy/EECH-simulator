/**
 * EECH Animated Background
 * Coastal Scene with Waves and Particles
 * PINUS Competition - Zahy & Ilham
 */

let foamParticles = [];
let animationId = null;

/**
 * Initialize animated background
 */
export function initBackground() {
    createFoamParticles();
    animateBackground();
}

/**
 * Create foam/spray particle elements
 */
function createFoamParticles() {
    const container = document.getElementById('foam-particles');
    if (!container) return;

    container.innerHTML = '';
    foamParticles = [];

    const particleCount = 20;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'foam-particle';
        particle.style.cssText = `
      position: absolute;
      width: ${3 + Math.random() * 5}px;
      height: ${3 + Math.random() * 5}px;
      background: rgba(255, 255, 255, ${0.3 + Math.random() * 0.4});
      border-radius: 50%;
      pointer-events: none;
      left: ${Math.random() * 100}%;
      bottom: ${Math.random() * 100}%;
      animation: foam-float ${3 + Math.random() * 4}s ease-in-out infinite;
      animation-delay: ${Math.random() * 3}s;
    `;

        container.appendChild(particle);
        foamParticles.push(particle);
    }

    // Add foam animation keyframes if not exists
    if (!document.getElementById('foam-keyframes')) {
        const style = document.createElement('style');
        style.id = 'foam-keyframes';
        style.textContent = `
      @keyframes foam-float {
        0%, 100% {
          transform: translate(0, 0) scale(1);
          opacity: 0.3;
        }
        25% {
          transform: translate(10px, -15px) scale(1.2);
          opacity: 0.6;
        }
        50% {
          transform: translate(-5px, -25px) scale(0.8);
          opacity: 0.4;
        }
        75% {
          transform: translate(15px, -10px) scale(1.1);
          opacity: 0.5;
        }
      }
    `;
        document.head.appendChild(style);
    }
}

/**
 * Animate wave paths using CSS transforms (simpler, no console errors)
 */
function animateBackground() {
    const waves = document.querySelectorAll('.wave');
    let time = 0;

    function updateWaves() {
        time += 0.016; // ~60fps

        waves.forEach((wave, index) => {
            // Use CSS transform for smooth animation without SVG path errors
            const translateX = Math.sin(time * (0.5 + index * 0.1)) * 10;
            const translateY = Math.sin(time * (0.3 + index * 0.15)) * 3;
            wave.style.transform = `translateX(${translateX}px) translateY(${translateY}px)`;
        });

        animationId = requestAnimationFrame(updateWaves);
    }

    updateWaves();
}

/**
 * Update background based on time of day (optional)
 */
export function updateTimeOfDay(hour) {
    const skyGradient = document.querySelector('.sky-gradient');
    const sun = document.querySelector('.sun');

    if (!skyGradient || !sun) return;

    // Normalize hour to 0-1 range
    const t = hour / 24;

    // Calculate sun position
    const sunY = 8 + Math.sin((t - 0.25) * Math.PI * 2) * 25;
    const sunOpacity = Math.max(0, Math.sin((t - 0.25) * Math.PI * 2));

    sun.style.top = `${Math.max(5, Math.min(60, sunY))}%`;
    sun.style.opacity = sunOpacity;

    // Adjust sky colors based on time
    if (hour >= 6 && hour < 12) {
        // Morning
        skyGradient.style.filter = `brightness(1.1) saturate(1.1)`;
    } else if (hour >= 12 && hour < 17) {
        // Afternoon
        skyGradient.style.filter = `brightness(1.0) saturate(1.0)`;
    } else if (hour >= 17 && hour < 20) {
        // Sunset
        skyGradient.style.filter = `brightness(0.9) saturate(1.3) hue-rotate(-10deg)`;
    } else {
        // Night
        skyGradient.style.filter = `brightness(0.4) saturate(0.7)`;
    }
}

/**
 * Cleanup background animations
 */
export function cleanupBackground() {
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    foamParticles.forEach(p => p.remove());
    foamParticles = [];
}
