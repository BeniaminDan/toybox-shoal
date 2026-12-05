import { createScenery, drawFish, drawRipples, drawScenery, drawWater, keepFreshRipples } from "./draw.js";
import { createShoal, scare, swim } from "./flock.js";

// Inside another page the link back home is already around it.
if (window.top !== window.self) document.documentElement.classList.add("framed");

const SIZES = [30, 80, 180];
const SCARE_RADIUS = 170;

const canvas = document.getElementById("sea");
const ctx = canvas.getContext("2d");
const hint = document.getElementById("hint");
const sizes = document.getElementById("sizes");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

let width = 0;
let height = 0;
let count = SIZES[1];
let shoal = [];
let scenery = { weeds: [], bubbles: [] };
let ripples = [];
let time = 0;
let leader = null;
let touched = false;

function fit() {
    const scale = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth;
    height = innerHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    scenery = createScenery(width, height);
    for (const f of shoal) {
        f.x = Math.min(f.x, width);
        f.y = Math.min(f.y, height);
    }
}

function setCount(next) {
    count = next;
    if (shoal.length > count) shoal.length = count;
    else shoal.push(...createShoal(count - shoal.length, width, height));
    for (const button of sizes.querySelectorAll("[data-count]")) {
        button.setAttribute("aria-pressed", String(Number(button.dataset.count) === count));
    }
}

function firstTouch() {
    if (touched) return;
    touched = true;
    hint.classList.add("gone");
}

function point(event) {
    const box = canvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
}

canvas.addEventListener("pointerdown", (event) => {
    const here = point(event);
    scare(shoal, here.x, here.y, SCARE_RADIUS);
    ripples.push({ ...here, born: time });
    if (event.pointerType !== "mouse") leader = here;
    firstTouch();
});

// The fish follow the mouse, or a finger while it touches the screen.
canvas.addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse" || event.buttons) {
        leader = point(event);
        if (event.pointerType === "mouse") firstTouch();
    }
});

for (const type of ["pointerup", "pointercancel", "pointerleave"]) {
    canvas.addEventListener(type, (event) => {
        if (event.pointerType !== "mouse" || type === "pointerleave") leader = null;
    });
}

for (const n of SIZES) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.count = String(n);
    button.textContent = `${n} fish`;
    sizes.append(button);
}
sizes.addEventListener("click", (event) => {
    const button = event.target.closest("[data-count]");
    if (button) setCount(Number(button.dataset.count));
});

// Where the shoal swims when nobody is leading it.
function wander() {
    return {
        x: width / 2 + width * 0.33 * Math.cos(time * 0.23),
        y: height / 2 + height * 0.25 * Math.sin(time * 0.37),
    };
}

let last = performance.now();
function frame(now) {
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += seconds;

    swim(shoal, leader ?? wander(), width, height, seconds);
    ripples = keepFreshRipples(ripples, time);

    drawWater(ctx, width, height, calm ? 0 : time);
    drawScenery(ctx, scenery, width, height, calm ? 0 : time, calm ? 0 : seconds);
    drawFish(ctx, shoal, time);
    drawRipples(ctx, ripples, time);
    requestAnimationFrame(frame);
}

addEventListener("resize", fit);
fit();
setCount(count);
requestAnimationFrame(frame);
