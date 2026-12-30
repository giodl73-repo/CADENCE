//! Stream La2004 eccentricity, obliquity and heliocentric perihelion (radians)
//! to the same Rust sunlight calculations used by the WASM explorer.
use cadence::{caloric_summer_65, daily_insolation, northern_summer_energy, qualifying_sunlight};
use std::io::{self, BufRead, Write};

fn main() -> io::Result<()> {
    let latitude = 65.0_f64.to_radians();
    let mut out = io::BufWriter::new(io::stdout().lock());
    for line in io::stdin().lock().lines() {
        let elements: Vec<f64> = line?
            .split_whitespace()
            .map(|s| s.parse().expect("expected a numeric orbital element"))
            .collect();
        let [e, tilt, p] = elements[..] else {
            panic!("expected eccentricity, tilt and perihelion longitude")
        };
        let june = daily_insolation(latitude, std::f64::consts::FRAC_PI_2, e, tilt, p);
        let half_year = northern_summer_energy(latitude, e, tilt, p, 0.0);
        let excess = northern_summer_energy(latitude, e, tilt, p, 275.0);
        let (energy, days) = qualifying_sunlight(latitude, e, tilt, p, 275.0);
        let caloric = caloric_summer_65(e, tilt, p);
        writeln!(out, "{june} {half_year} {excess} {energy} {days} {caloric}")?;
    }
    out.flush()
}
