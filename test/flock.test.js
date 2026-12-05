import assert from "node:assert/strict";
import test from "node:test";
import { createShoal, scare, swim } from "../public/src/flock.js";

function seeded(seed = 1) {
    return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

const averageDistance = (shoal, x, y) => shoal.reduce((sum, f) => sum + Math.hypot(f.x - x, f.y - y), 0) / shoal.length;

test("creates the asked number of fish inside the sea", () => {
    const shoal = createShoal(50, 800, 600, seeded());
    assert.equal(shoal.length, 50);
    for (const f of shoal) assert.ok(f.x >= 0 && f.x <= 800 && f.y >= 0 && f.y <= 600);
});

test("fish swim towards the leader", () => {
    const shoal = createShoal(40, 800, 600, seeded(7));
    const before = averageDistance(shoal, 700, 500);
    for (let i = 0; i < 180; i++) swim(shoal, { x: 700, y: 500 }, 800, 600, 1 / 60);
    assert.ok(averageDistance(shoal, 700, 500) < before / 2);
});

test("fish never leave the sea", () => {
    const shoal = createShoal(30, 300, 200, seeded(3));
    for (let i = 0; i < 600; i++) swim(shoal, { x: 1000, y: -500 }, 300, 200, 1 / 60);
    for (const f of shoal) assert.ok(f.x >= 0 && f.x <= 300 && f.y >= 0 && f.y <= 200);
});

test("a scare pushes nearby fish away and leaves far ones alone", () => {
    const near = { x: 110, y: 100, vx: 0, vy: 0, panic: 0 };
    const far = { x: 600, y: 100, vx: 0, vy: 0, panic: 0 };
    scare([near, far], 100, 100, 150);
    assert.ok(near.vx > 0);
    assert.ok(near.panic > 0.9);
    assert.equal(far.vx, 0);
    assert.equal(far.panic, 0);
});

test("panic wears off", () => {
    const shoal = createShoal(1, 400, 400, seeded(5));
    shoal[0].panic = 1;
    for (let i = 0; i < 120; i++) swim(shoal, { x: 200, y: 200 }, 400, 400, 1 / 60);
    assert.ok(shoal[0].panic < 0.1);
});
