//! Fixed-speed reference patterns for the disk diagrams.
//! Positive angles advance with orbital motion, times increase forward.
use std::f64::consts::TAU;

/// Angle in radians for one arm, initially at azimuth zero at reference_kpc.
/// Local material turns at v/r. The rigid pattern turns at a common rate.
/// Both start on the same trailing logarithmic spiral.
#[no_mangle]
pub extern "C" fn spiral_angle(
    radius_kpc: f64,
    reference_kpc: f64,
    speed_km_s: f64,
    pattern_km_s_kpc: f64,
    pitch_deg: f64,
    time_myr: f64,
    material: bool,
) -> f64 {
    if radius_kpc <= 0.0
        || reference_kpc <= 0.0
        || speed_km_s <= 0.0
        || pitch_deg <= 0.0
        || pitch_deg >= 90.0
        || !radius_kpc.is_finite()
        || !reference_kpc.is_finite()
        || !speed_km_s.is_finite()
        || !pattern_km_s_kpc.is_finite()
        || !time_myr.is_finite()
    {
        return f64::NAN;
    }
    let rate = if material {
        speed_km_s / radius_kpc
    } else {
        pattern_km_s_kpc
    };
    let base = -(radius_kpc / reference_kpc).ln() / pitch_deg.to_radians().tan();
    base + TAU * time_myr * rate / crate::galactic_circular_myr(1.0, 1.0)
}

/// Continuous phase of the ascending node in degrees, keeping the branch
/// obtained by subtracting one orbital turn per vertical oscillation.
#[no_mangle]
pub extern "C" fn ascending_node_angle(omega: f64, nu: f64, vertical_turns: f64) -> f64 {
    if nu <= 0.0 || !nu.is_finite() || !omega.is_finite() || !vertical_turns.is_finite() {
        return f64::NAN;
    }
    360.0 * vertical_turns * (omega / nu - 1.0)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn angular_shear_and_corotation() {
        let angle = |r, time, material| spiral_angle(r, 8.0, 240.0, 30.0, 15.0, time, material);
        for r in [4.0, 8.0, 12.0] {
            assert_eq!(angle(r, 0.0, true), angle(r, 0.0, false));
            let diff = |t| angle(r, t, true) - angle(r, t, false);
            assert!((diff(50.0) + diff(-50.0)).abs() < 1e-12);
        }
        let year = crate::galactic_circular_myr(8.0, 240.0);
        assert_eq!(angle(8.0, year, true), angle(8.0, year, false));
        assert!((angle(8.0, year, true) - TAU).abs() < 1e-12);
        assert!((angle(4.0, year, true) - angle(4.0, year, false) - TAU).abs() < 1e-12);
        assert!(angle(0.0, year, true).is_nan());
    }

    #[test]
    fn nodal_sign_and_branch() {
        assert_eq!(ascending_node_angle(30.0, 30.0, 5.0), 0.0);
        assert_eq!(ascending_node_angle(30.0, 40.0, 1.0), -90.0);
        assert_eq!(ascending_node_angle(30.0, 20.0, 1.0), 180.0);
        assert_eq!(ascending_node_angle(30.0, 80.0, 1.0), -225.0);
        assert!(ascending_node_angle(30.0, 0.0, 1.0).is_nan());
    }
}
