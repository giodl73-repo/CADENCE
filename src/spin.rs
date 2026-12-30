//! Fixed-plane, two-body teaching models. See guides/spin-lab.md.
use std::f64::consts::TAU;

/// Westward signed precession in arcseconds per Julian year. H is the
/// dynamical ellipticity (C-A)/C of an axisymmetric planet. Obliquity
/// carries the sense of spin. Use a positive sidereal period in hours.
#[no_mangle]
pub extern "C" fn spin_precession(
    orbit_days: f64,
    spin_hours: f64,
    ellipticity: f64,
    tilt_deg: f64,
    eccentricity: f64,
) -> f64 {
    if !orbit_days.is_finite()
        || !spin_hours.is_finite()
        || orbit_days <= 0.0
        || spin_hours <= 0.0
        || !(0.0..1.0).contains(&ellipticity)
        || !(0.0..=180.0).contains(&tilt_deg)
        || !(0.0..1.0).contains(&eccentricity)
    {
        return f64::NAN;
    }
    if tilt_deg == 90.0 {
        return 0.0;
    }
    let n = TAU / orbit_days;
    let spin = TAU * 24.0 / spin_hours;
    let rate = 1.5 * n * n * ellipticity * tilt_deg.to_radians().cos()
        / (spin * (1.0 - eccentricity * eccentricity).powf(1.5));
    rate.to_degrees() * 3600.0 * 365.25
}

fn mean_anomaly(e: f64, nu: f64) -> f64 {
    let eccentric = ((1.0 - e * e).sqrt() * nu.sin()).atan2(e + nu.cos());
    eccentric - e * eccentric.sin()
}

/// Forward elapsed Earth days between two solar longitudes. Equal end
/// points describe a zero interval. The caller specifies a single orbit.
#[no_mangle]
pub extern "C" fn season_days(
    orbit_days: f64,
    eccentricity: f64,
    peri_deg: f64,
    start_deg: f64,
    stop_deg: f64,
) -> f64 {
    if !orbit_days.is_finite()
        || orbit_days <= 0.0
        || !(0.0..1.0).contains(&eccentricity)
        || !peri_deg.is_finite()
        || !start_deg.is_finite()
        || !stop_deg.is_finite()
    {
        return f64::NAN;
    }
    let mean = |ls: f64| mean_anomaly(eccentricity, (ls - peri_deg).rem_euclid(360.0).to_radians());
    (mean(stop_deg) - mean(start_deg)).rem_euclid(TAU) / TAU * orbit_days
}

/// Inverse of season_days starting at Ls = 0. A bisection of Kepler's
/// monotone equation avoids a poorly conditioned high-eccentricity step.
#[no_mangle]
pub extern "C" fn season_angle(fraction: f64, eccentricity: f64, peri_deg: f64) -> f64 {
    if !(0.0..1.0).contains(&eccentricity) || !fraction.is_finite() || !peri_deg.is_finite() {
        return f64::NAN;
    }
    let peri = peri_deg.to_radians();
    let mean = (mean_anomaly(eccentricity, -peri) + TAU * fraction.rem_euclid(1.0)).rem_euclid(TAU);
    let (mut lo, mut hi) = (0.0, TAU);
    for _ in 0..56 {
        let middle = 0.5 * (lo + hi);
        if middle - eccentricity * middle.sin() < mean {
            lo = middle;
        } else {
            hi = middle;
        }
    }
    let eccentric = 0.5 * (lo + hi);
    let nu = ((1.0 - eccentricity * eccentricity).sqrt() * eccentric.sin())
        .atan2(eccentric.cos() - eccentricity);
    (nu + peri).to_degrees().rem_euclid(360.0)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn spin_matches_solar_torque_and_scales_with_shape() {
        let h = 0.003_273_795;
        let sidereal = 86_164.09 / 3600.0;
        let rate = |spin, h, tilt| spin_precession(365.256, spin, h, tilt, 0.0167);
        let sun = crate::solar_torque_rate(0.0, 23.44, 0.0167, 0.0, true);
        assert!((rate(sidereal, h, 23.44) - sun).abs() < 1e-10);
        assert!((rate(2.0 * sidereal, h * 0.25, 23.44) - 0.5 * sun).abs() < 1e-10);
        assert!((rate(sidereal, h, 180.0 - 23.44) + sun).abs() < 1e-10);
        assert_eq!(rate(sidereal, h, 90.0), 0.0);
        assert_eq!(rate(sidereal, 0.0, 40.0), 0.0);
        assert!(rate(0.0, h, 23.44).is_nan());
    }

    #[test]
    fn seasons_close_and_invert_including_across_zero() {
        for e in [0.0, 0.0167, 0.0934, 0.5, 0.95] {
            for peri in [0.0, 27.0, 90.0, 251.0, 359.9] {
                let mut sum = 0.0;
                for j in 0..4 {
                    let start = (j * 90) as f64;
                    let days = season_days(686.9726, e, peri, start, start + 90.0);
                    let ls = season_angle(sum / 686.9726, e, peri);
                    assert!(((ls - start + 180.0).rem_euclid(360.0) - 180.0).abs() < 1e-8);
                    assert!(days > 0.0);
                    if e == 0.0 {
                        assert!((days * 4.0 - 686.9726).abs() < 1e-9);
                    }
                    sum += days;
                }
                assert!((sum - 686.9726).abs() < 1e-9);
            }
        }
        assert!(season_days(1.0, 1.0, 0.0, 0.0, 90.0).is_nan());
        assert_eq!(season_days(1.0, 0.4, 12.0, 0.0, 360.0), 0.0);
    }
}
