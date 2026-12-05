const RIPPLE_SECONDS = 1;

export function createScenery(width, height, random = Math.random) {
    const weeds = Array.from({ length: Math.ceil(width / 70) }, () => ({
        x: random() * width,
        height: height * (0.12 + random() * 0.22),
        phase: random() * Math.PI * 2,
        shade: random() < 0.5 ? "#0b3d3a" : "#0f4d44",
    }));
    const bubbles = Array.from({ length: Math.ceil(width / 40) }, () => ({
        x: random() * width,
        y: random() * height,
        r: 1.5 + random() * 3,
        speed: 18 + random() * 30,
    }));
    return { weeds, bubbles };
}

export function drawWater(ctx, width, height, time) {
    const sea = ctx.createLinearGradient(0, 0, 0, height);
    sea.addColorStop(0, "#0e6a8a");
    sea.addColorStop(0.55, "#07405a");
    sea.addColorStop(1, "#031d2c");
    ctx.fillStyle = sea;
    ctx.fillRect(0, 0, width, height);

    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 5; i++) {
        const x = width * (0.1 + i * 0.2) + Math.sin(time * 0.15 + i * 2) * width * 0.05;
        const spread = width * 0.06;
        const ray = ctx.createLinearGradient(0, 0, 0, height * 0.85);
        ray.addColorStop(0, "rgb(160 230 255 / 0.10)");
        ray.addColorStop(1, "rgb(160 230 255 / 0)");
        ctx.fillStyle = ray;
        ctx.beginPath();
        ctx.moveTo(x - spread * 0.4, 0);
        ctx.lineTo(x + spread * 0.4, 0);
        ctx.lineTo(x + spread * 1.6 + width * 0.05, height * 0.85);
        ctx.lineTo(x - spread * 0.2 + width * 0.05, height * 0.85);
        ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
}

export function drawScenery(ctx, scenery, width, height, time, seconds) {
    for (const b of scenery.bubbles) {
        b.y -= b.speed * seconds;
        if (b.y < -10) {
            b.y = height + 10;
            b.x = Math.random() * width;
        }
        ctx.strokeStyle = "rgb(200 240 255 / 0.35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(b.x + Math.sin(time * 2 + b.r * 3) * 3, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
    }

    ctx.lineCap = "round";
    for (const w of scenery.weeds) {
        ctx.strokeStyle = w.shade;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(w.x, height + 5);
        const sway = Math.sin(time * 0.8 + w.phase) * 18;
        ctx.quadraticCurveTo(w.x - sway, height - w.height * 0.5, w.x + sway, height - w.height);
        ctx.stroke();
    }
}

export function drawFish(ctx, shoal, time) {
    for (const f of shoal) {
        const swish = Math.sin(time * (10 + f.panic * 14) + f.phase) * 0.35;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(Math.atan2(f.vy, f.vx));
        ctx.scale(f.size, f.size);

        ctx.fillStyle = f.colour;
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.lineTo(-13, -5 + swish * 6);
        ctx.lineTo(-13, 5 + swish * 6);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgb(0 0 0 / 0.18)";
        ctx.beginPath();
        ctx.ellipse(0, -1.2, 7, 1.6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#06202c";
        ctx.beginPath();
        ctx.arc(4.6, -0.8, 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

export function keepFreshRipples(ripples, time) {
    return ripples.filter((r) => time - r.born < RIPPLE_SECONDS);
}

export function drawRipples(ctx, ripples, time) {
    for (const r of ripples) {
        const age = (time - r.born) / RIPPLE_SECONDS;
        ctx.strokeStyle = `rgb(220 245 255 / ${0.6 * (1 - age)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 10 + age * 120, 0, Math.PI * 2);
        ctx.stroke();
    }
}
