export const COLOURS = ["#ff8a65", "#ffd166", "#f1faee", "#7bdff2"];

const SIGHT = 42; // px a fish can see its neighbours
const PERSONAL_SPACE = 15;
const EDGE = 40;
const SPEED = { min: 50, max: 150, panic: 380 }; // px per second

export function createShoal(count, width, height, random = Math.random) {
    return Array.from({ length: count }, (_, i) => {
        const angle = random() * Math.PI * 2;
        return {
            x: random() * width,
            y: random() * height,
            vx: Math.cos(angle) * SPEED.min,
            vy: Math.sin(angle) * SPEED.min,
            size: 0.95 + random() * 0.6,
            colour: COLOURS[i % COLOURS.length],
            phase: random() * Math.PI * 2,
            panic: 0,
        };
    });
}

// Pushes every fish within `radius` away from (x, y); the closer, the harder.
export function scare(shoal, x, y, radius) {
    for (const f of shoal) {
        const dx = f.x - x;
        const dy = f.y - y;
        const distance = Math.hypot(dx, dy);
        if (distance > radius) continue;
        const push = (1 - distance / radius) * SPEED.panic;
        f.vx += (dx / (distance || 1)) * push;
        f.vy += (dy / (distance || 1)) * push;
        f.panic = Math.max(f.panic, 1 - distance / radius);
    }
}

// Each fish follows three rules from its neighbours (keep some space, match their heading,
// stay close) and also heads for the leader, unless it's still panicking.
export function swim(shoal, leader, width, height, seconds) {
    const k = seconds * 60;
    for (const fish of shoal) {
        followNeighbours(fish, shoal, k);
        headFor(fish, leader, (1 - fish.panic) * 2.2 * k);
        avoidEdges(fish, width, height, 6 * k);
        limitSpeed(fish);

        fish.x = clamp(fish.x + fish.vx * seconds, 0, width);
        fish.y = clamp(fish.y + fish.vy * seconds, 0, height);
        fish.panic = Math.max(0, fish.panic - seconds * 0.8);
    }
}

function followNeighbours(fish, shoal, k) {
    let seen = 0;
    let headingX = 0, headingY = 0;
    let centreX = 0, centreY = 0;
    let awayX = 0, awayY = 0;

    for (const other of shoal) {
        if (other === fish) continue;
        const dx = other.x - fish.x;
        const dy = other.y - fish.y;
        const d2 = dx * dx + dy * dy;
        if (d2 > SIGHT * SIGHT) continue;

        seen++;
        headingX += other.vx;
        headingY += other.vy;
        centreX += dx;
        centreY += dy;
        if (d2 < PERSONAL_SPACE * PERSONAL_SPACE) {
            awayX -= dx / (d2 + 1);
            awayY -= dy / (d2 + 1);
        }
    }

    if (seen) {
        fish.vx += ((headingX / seen - fish.vx) * 0.04 + (centreX / seen) * 0.15) * k;
        fish.vy += ((headingY / seen - fish.vy) * 0.04 + (centreY / seen) * 0.15) * k;
    }
    fish.vx += awayX * 400 * k;
    fish.vy += awayY * 400 * k;
}

function headFor(fish, target, strength) {
    const dx = target.x - fish.x;
    const dy = target.y - fish.y;
    const distance = Math.hypot(dx, dy) || 1;
    fish.vx += (dx / distance) * strength;
    fish.vy += (dy / distance) * strength;
}

function avoidEdges(fish, width, height, strength) {
    if (fish.x < EDGE) fish.vx += strength;
    if (fish.x > width - EDGE) fish.vx -= strength;
    if (fish.y < EDGE) fish.vy += strength;
    if (fish.y > height - EDGE) fish.vy -= strength;
}

// Scared fish are allowed to swim faster for a moment.
function limitSpeed(fish) {
    const speed = Math.hypot(fish.vx, fish.vy) || 1;
    const max = SPEED.max + (SPEED.panic - SPEED.max) * fish.panic;
    const limited = clamp(speed, SPEED.min, max);
    fish.vx *= limited / speed;
    fish.vy *= limited / speed;
}

function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}
