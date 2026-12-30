//! One planar New Moon to New Moon in a controlled Sun–Earth–Moon system.
//! Kilometers, seconds and JPL DE440 gravitational parameters.
//! See guides/lunar.md for the comparison, source links and assumptions.

const SUN: f64 = 132_712_440_041.279_42;
const EARTH: f64 = 398_600.435_507;
const MOON: f64 = 4_902.800_118;
const PAIR: f64 = EARTH + MOON;
const FRACTION: f64 = MOON / PAIR;
const YEAR_AXIS: f64 = 149_597_870.7;
const LUNAR_AXIS: f64 = 384_400.0;
const DAY: f64 = 86_400.0;

// Jacobi coordinates u = Sun minus Earth–Moon barycenter,
// r = Moon minus Earth. Positions u, r followed by velocities.
type State = [f64; 8];

// At the initial conjunction both vectors point along +x. The two
// supplied true anomalies specify each orbit's own periapsis direction.
fn start(axis: f64, mu: f64, e: f64, angle: f64) -> (f64, f64, f64) {
    let p = axis * (1.0 - e * e);
    let speed = (mu / p).sqrt();
    let (s, c) = angle.sin_cos();
    let tangent = 1.0 + e * c;
    (p / tangent, speed * e * s, speed * tangent)
}

fn inv_cube(x: f64, y: f64) -> f64 {
    let square = x * x + y * y;
    1.0 / (square * square.sqrt())
}

fn derivative(state: State, coupled: bool) -> State {
    let [x, y, a, b, vx, vy, va, vb] = state;
    let gravity = -PAIR * inv_cube(a, b);
    if !coupled {
        let central = -(SUN + PAIR) * inv_cube(x, y);
        return [
            vx,
            vy,
            va,
            vb,
            central * x,
            central * y,
            gravity * a,
            gravity * b,
        ];
    }
    let q = FRACTION;
    let (ex, ey) = (x + q * a, y + q * b); // Earth to Sun
    let (mx, my) = (ex - a, ey - b); // Moon to Sun
    let e = inv_cube(ex, ey);
    let m = inv_cube(mx, my);
    let pair_acc = |earth, moon| -(SUN + PAIR) * ((1.0 - q) * earth + q * moon);
    [
        vx,
        vy,
        va,
        vb,
        pair_acc(ex * e, mx * m),
        pair_acc(ey * e, my * m),
        gravity * a + SUN * (mx * m - ex * e),
        gravity * b + SUN * (my * m - ey * e),
    ]
}

fn step(s: State, dt: f64, coupled: bool) -> State {
    let slope = |k: State, h| derivative(std::array::from_fn(|i| s[i] + k[i] * h), coupled);
    let a = derivative(s, coupled);
    let b = slope(a, dt * 0.5);
    let c = slope(b, dt * 0.5);
    let d = slope(c, dt);
    std::array::from_fn(|i| s[i] + dt / 6.0 * (a[i] + 2.0 * (b[i] + c[i]) + d[i]))
}

fn solve(e: f64, f: f64, lunar_e: f64, lunar_f: f64, coupled: bool, dt: f64) -> f64 {
    let (x, vx, vy) = start(YEAR_AXIS, SUN + PAIR, e, f);
    let (a, va, vb) = start(LUNAR_AXIS, PAIR, lunar_e, lunar_f);
    let mut state = [x, 0.0, a, 0.0, vx, vy, va, vb];
    // (u + q r) cross r == u cross r. The sign reverses at both
    // conjunction and opposition, so require the prograde conjunction.
    let cross = |s: State| s[0] * s[3] - s[1] * s[2];
    let mut elapsed = 0.0;
    while elapsed < 36.0 * DAY {
        let next = step(state, dt, coupled);
        if cross(state) < 0.0 && cross(next) >= 0.0 && next[0] * next[2] + next[1] * next[3] > 0.0 {
            let (mut low, mut high) = (0.0, dt);
            for _ in 0..28 {
                let middle = (low + high) * 0.5;
                if cross(step(state, middle, coupled)) < 0.0 {
                    low = middle;
                } else {
                    high = middle;
                }
            }
            return (elapsed + (low + high) * 0.5) / DAY;
        }
        state = next;
        elapsed += dt;
    }
    f64::NAN
}

/// Days to the next geometric conjunction from an initial New Moon.
/// Angles are true anomalies in radians. With coupling disabled the two
/// Kepler orbits evolve independently. This is not a calendar ephemeris.
#[no_mangle]
pub extern "C" fn lunation_days(e: f64, f: f64, lunar_e: f64, lunar_f: f64, coupled: bool) -> f64 {
    if !(0.0..=0.1).contains(&e)
        || !(0.0..=0.1).contains(&lunar_e)
        || !f.is_finite()
        || !lunar_f.is_finite()
    {
        return f64::NAN;
    }
    solve(e, f, lunar_e, lunar_f, coupled, DAY / 8.0)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::f64::consts::{PI, TAU};

    #[test]
    fn independent_circles_reproduce_the_relative_mean_motion() {
        let annual = ((SUN + PAIR) / YEAR_AXIS.powi(3)).sqrt();
        let sidereal = (PAIR / LUNAR_AXIS.powi(3)).sqrt();
        let expected = TAU / (sidereal - annual);
        assert!((lunation_days(0.0, 1.3, 0.0, 0.0, false) * DAY - expected).abs() < 0.3);
        assert!(lunation_days(-0.01, 0.0, 0.0, 0.0, false).is_nan());
    }

    #[test]
    fn paired_months_converge_with_step_refinement() {
        for coupled in [false, true] {
            for e in [0.0, 0.0167, 0.06] {
                for f in [0.0, 1.1, PI, 5.8] {
                    for g in [0.0, 2.1, PI, 4.6] {
                        let a = lunation_days(e, f, 0.0549, g, coupled);
                        let b = solve(e, f, 0.0549, g, coupled, DAY / 32.0);
                        assert!((a - b).abs() * DAY < 0.5, "{a} vs {b}");
                    }
                }
            }
        }
    }
}
