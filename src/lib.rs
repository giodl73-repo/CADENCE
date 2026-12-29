use std::f64::consts::TAU;

const AXIAL_KYR: f64 = 25.772;
const APSIDAL_KYR: f64 = 112.0;

/// Fraction of weighted variance explained by a floating-mean sinusoid.
/// All six arguments are centered weighted products.
#[no_mangle]
pub extern "C" fn timing_period_power(yy: f64, cc: f64, ss: f64, cs: f64, yc: f64, ys: f64) -> f64 {
    let determinant = cc * ss - cs * cs;
    if yy <= 0.0 || determinant <= 1e-12 * cc * ss {
        return f64::NAN;
    }
    let explained = (ss * yc * yc - 2.0 * cs * yc * ys + cc * ys * ys) / determinant;
    (explained / yy).clamp(0.0, 1.0)
}

/// Schematic radial or vertical position with lookback age in Myr.
#[no_mangle]
pub extern "C" fn galactic_oscillation(
    age_myr: f64,
    period_myr: f64,
    offset_myr: f64,
    amplitude: f64,
) -> f64 {
    amplitude * (TAU * (age_myr - offset_myr) / period_myr).cos()
}

/// Pointwise circular orbit time from radius in kpc and speed in km/s.
#[no_mangle]
pub extern "C" fn galactic_circular_myr(radius_kpc: f64, speed_km_s: f64) -> f64 {
    const KPC_KM: f64 = 3.085_677_581_491_367e16;
    const MYR_SECONDS: f64 = 31_557_600.0e6;
    TAU * radius_kpc * KPC_KM / (speed_km_s * MYR_SECONDS)
}

/// Angles in radians, measured from arbitrary epoch directions.
#[no_mangle]
pub extern "C" fn axial(age_kyr: f64) -> f64 {
    phase(age_kyr, AXIAL_KYR)
}

#[no_mangle]
pub extern "C" fn apsidal(age_kyr: f64) -> f64 {
    -phase(age_kyr, APSIDAL_KYR)
}

/// Perihelion phase relative to the equinox direction, with a schematic
/// modern offset near the northern winter solstice.
#[no_mangle]
pub extern "C" fn seasonal(age_kyr: f64) -> f64 {
    apsidal(age_kyr) - axial(age_kyr) + TAU * (0.75 + 13.0 / 365.25)
}

/// Signed angular offset from a seasonal marker, measured forward along the orbit.
#[no_mangle]
pub extern "C" fn marker_offset_degrees(age_kyr: f64, quarter: u32) -> f64 {
    let difference = seasonal(age_kyr) - f64::from(quarter) * TAU / 4.0;
    ((difference + TAU / 2.0).rem_euclid(TAU) - TAU / 2.0).to_degrees()
}

/// Model age of an exact alignment, starting with the youngest for each marker.
#[no_mangle]
pub extern "C" fn alignment_age_kyr(quarter: u32, recurrence: u32) -> f64 {
    let fraction = (seasonal(0.0) / TAU - f64::from(quarter) / 4.0).rem_euclid(1.0);
    (fraction + f64::from(recurrence)) / (AXIAL_KYR.recip() + APSIDAL_KYR.recip())
}

/// Fraction of a sampled La2004 segment at the entry or exit of an angular
/// alignment window. NaN indicates that the segment misses the window.
#[no_mangle]
pub extern "C" fn la2004_alignment_fraction(
    first: f64,
    second: f64,
    quarter: u32,
    tolerance_degrees: f64,
    exit: u32,
) -> f64 {
    use std::f64::consts::PI;

    let wrap = |angle: f64| (angle + PI).rem_euclid(TAU) - PI;
    // Convert the Earth's heliocentric perihelion longitude to solar longitude.
    let offset = wrap(first + PI - f64::from(quarter) * TAU / 4.0);
    let step = wrap(second - first);
    let tolerance = tolerance_degrees.to_radians();
    if step == 0.0 {
        return if offset.abs() <= tolerance {
            f64::from(exit)
        } else {
            f64::NAN
        };
    }
    let a = (-tolerance - offset) / step;
    let b = (tolerance - offset) / step;
    let entry = a.min(b).max(0.0);
    let end = a.max(b).min(1.0);
    if entry > end {
        f64::NAN
    } else if exit == 0 {
        entry
    } else {
        end
    }
}

#[no_mangle]
pub extern "C" fn tilt(age_kyr: f64) -> f64 {
    (23.3 + 1.2 * (phase(age_kyr, 41.0) + (0.14_f64 / 1.2).acos()).cos()).to_radians()
}

/// Synthetic eccentricity for showing modulation, with two illustrative bands.
#[no_mangle]
pub extern "C" fn eccentricity(age_kyr: f64) -> f64 {
    0.025 - 0.0063 * phase(age_kyr, 100.0).cos() - 0.002 * phase(age_kyr, 405.0).cos()
}

#[no_mangle]
pub extern "C" fn precession_index(age_kyr: f64) -> f64 {
    eccentricity(age_kyr) * seasonal(age_kyr).sin()
}

fn phase(age_kyr: f64, period_kyr: f64) -> f64 {
    TAU * age_kyr / period_kyr
}

const LUNAR_NODE_YEARS: f64 = 18.6;
const SYNODIC_MONTH_DAYS: f64 = 29.530589;
const TROPICAL_YEAR_DAYS: f64 = 365.2422;
const MAYA_CALENDAR_ROUND_DAYS: i32 = 18_980;

/// Days after 4 Ajaw 3 K'ank'in within one Calendar Round, or -1 if impossible.
/// Name and Haab positions are zero based, with Imix and Pop at index zero.
#[no_mangle]
pub extern "C" fn maya_round_offset(number: i32, name: i32, haab: i32) -> i32 {
    if !(1..=13).contains(&number) || !(0..20).contains(&name) || !(0..365).contains(&haab) {
        return -1;
    }
    let first = (haab - 263).rem_euclid(365);
    (first..MAYA_CALENDAR_ROUND_DAYS)
        .step_by(365)
        .find(|&days| (3 + days).rem_euclid(13) + 1 == number && (19 + days).rem_euclid(20) == name)
        .unwrap_or(-1)
}

/// Difference between a whole number of mean lunations and tropical years.
#[no_mangle]
pub extern "C" fn lunisolar_residual_days(months: u32, years: u32) -> f64 {
    f64::from(months) * SYNODIC_MONTH_DAYS - f64::from(years) * TROPICAL_YEAR_DAYS
}

/// Position on a repeating dial, expressed as a fraction of its full cycle.
#[no_mangle]
pub extern "C" fn lunation_dial_phase(month: u32, cycle_months: u32) -> f64 {
    f64::from(month % cycle_months.max(1)) / f64::from(cycle_months.max(1))
}

/// Mean return of relative longitude for two heliocentric orbital periods.
#[no_mangle]
pub extern "C" fn synodic_days(earth_period: f64, planet_period: f64) -> f64 {
    (earth_period.recip() - planet_period.recip()).abs().recip()
}

/// Great-circle separation for right ascensions in hours and declinations in degrees.
#[no_mangle]
pub extern "C" fn sky_separation(ra_a: f64, dec_a: f64, ra_b: f64, dec_b: f64) -> f64 {
    let a = dec_a.to_radians();
    let b = dec_b.to_radians();
    let half_ra = ((ra_b - ra_a) * TAU / 48.0).sin();
    let half_dec = ((b - a) / 2.0).sin();
    let haversine = half_dec * half_dec + a.cos() * b.cos() * half_ra * half_ra;
    (2.0 * haversine.clamp(0.0, 1.0).sqrt().asin()).to_degrees()
}

/// Heliocentric radius in AU for an ellipse at the given true anomaly.
#[no_mangle]
pub extern "C" fn ellipse_radius(a: f64, e: f64, anomaly: f64) -> f64 {
    a * (1.0 - e * e) / (1.0 + e * anomaly.cos())
}

/// Nodes are reached at argument of latitude zero and pi.
#[no_mangle]
pub extern "C" fn stream_node_radius(a: f64, e: f64, perihelion_argument: f64, node: u32) -> f64 {
    ellipse_radius(a, e, f64::from(node) * TAU / 2.0 - perihelion_argument)
}

/// La2010 stores q and p as the cosine and sine components of sin(i/2).
#[no_mangle]
pub extern "C" fn orbital_inclination(q: f64, p: f64) -> f64 {
    2.0 * q.hypot(p).asin()
}

#[no_mangle]
pub extern "C" fn ascending_node(q: f64, p: f64) -> f64 {
    if q == 0.0 && p == 0.0 {
        return f64::NAN;
    }
    p.atan2(q).rem_euclid(TAU)
}

/// Projection of the orbital unit normal onto the invariant frame's x-y plane.
#[no_mangle]
pub extern "C" fn orbital_pole_component(q: f64, p: f64, axis: u32) -> f64 {
    let scale = 2.0 * (1.0 - q * q - p * p).sqrt();
    scale * if axis == 0 { p } else { -q }
}

/// Ecliptic longitude of the ascending node, relative to a schematic major standstill.
#[no_mangle]
pub extern "C" fn lunar_node(years: f64) -> f64 {
    (-phase(years, LUNAR_NODE_YEARS)).rem_euclid(TAU)
}

#[no_mangle]
pub extern "C" fn lunar_apsis(years: f64) -> f64 {
    phase(years, 8.85).rem_euclid(TAU)
}

/// ICRS direction after rectilinear space motion. RA and Dec are in degrees,
/// parallax in mas, proper motions in mas/Julian year, and RV in km/s.
#[no_mangle]
pub extern "C" fn stellar_direction(
    ra: f64,
    dec: f64,
    parallax: f64,
    pm_ra_cos_dec: f64,
    pm_dec: f64,
    radial_velocity: f64,
    years: f64,
    axis: usize,
) -> f64 {
    let (sin_ra, cos_ra) = ra.to_radians().sin_cos();
    let (sin_dec, cos_dec) = dec.to_radians().sin_cos();
    let radial = [cos_dec * cos_ra, cos_dec * sin_ra, sin_dec];
    let east = [-sin_ra, cos_ra, 0.0];
    let north = [-sin_dec * cos_ra, -sin_dec * sin_ra, cos_dec];
    let mas_to_rad = (1.0_f64 / 3_600_000.0).to_radians();
    let km_s_to_pc_year = 31_557_600.0 / 30_856_775_814_913.67;
    let radial_scale = 1.0 + radial_velocity * km_s_to_pc_year * years * parallax / 1000.0;
    let position: [f64; 3] = std::array::from_fn(|i| {
        radial[i] * radial_scale
            + years * mas_to_rad * (east[i] * pm_ra_cos_dec + north[i] * pm_dec)
    });
    position[axis] / position.iter().map(|v| v * v).sum::<f64>().sqrt()
}

/// Leading forced nutation terms in arcseconds, evaluated at the schematic node.
#[no_mangle]
pub extern "C" fn nodal_nutation(years: f64, obliquity: u32) -> f64 {
    let node = lunar_node(years);
    if obliquity == 0 {
        -17.2 * node.sin()
    } else {
        9.2 * node.cos()
    }
}

/// Extra hours within a day for the synodic clock, or accumulated offsets
/// of the draconic and anomalistic month multiples from the synodic clock.
#[no_mangle]
pub extern "C" fn saros_clock_offset(cycles: u32, clock: u32) -> f64 {
    let synodic = 223.0 * SYNODIC_MONTH_DAYS;
    let days = match clock {
        0 => synodic.fract(),
        1 => 242.0 * 27.212221 - synodic,
        _ => 239.0 * 27.554550 - synodic,
    };
    days * 24.0 * f64::from(cycles)
}

/// Angle from Earth's equator to the lunar orbit, also the maximum magnitude
/// of geocentric declination for a fixed orbital plane.
#[no_mangle]
pub extern "C" fn lunar_equatorial_inclination(years: f64) -> f64 {
    let obliquity = 23.44_f64.to_radians();
    let inclination = 5.145_f64.to_radians();
    (obliquity.cos() * inclination.cos()
        - obliquity.sin() * inclination.sin() * lunar_node(years).cos())
    .acos()
}

/// Daily mean top-of-atmosphere flux in W/m², at a fixed solar longitude.
/// Angles are radians. The La2004 perihelion longitude is heliocentric.
#[no_mangle]
pub extern "C" fn daily_insolation(
    latitude: f64,
    solar_longitude: f64,
    eccentricity: f64,
    obliquity: f64,
    perihelion_longitude: f64,
) -> f64 {
    use std::f64::consts::PI;

    let declination = (obliquity.sin() * solar_longitude.sin()).asin();
    let noon_offset = latitude.sin() * declination.sin();
    let daily_amplitude = latitude.cos() * declination.cos();
    let sunset_angle = (-noon_offset / daily_amplitude).clamp(-1.0, 1.0).acos();
    let inverse_distance =
        inverse_solar_distance(solar_longitude, eccentricity, perihelion_longitude);
    1361.0 / PI
        * inverse_distance.powi(2)
        * (sunset_angle * noon_offset + daily_amplitude * sunset_angle.sin())
}

fn inverse_solar_distance(
    solar_longitude: f64,
    eccentricity: f64,
    perihelion_longitude: f64,
) -> f64 {
    (1.0 - eccentricity * (solar_longitude - perihelion_longitude).cos())
        / (1.0 - eccentricity * eccentricity)
}

/// March-to-September energy in MJ/m² above a daily flux threshold (W/m²).
#[no_mangle]
pub extern "C" fn northern_summer_energy(
    latitude: f64,
    eccentricity: f64,
    obliquity: f64,
    perihelion_longitude: f64,
    threshold: f64,
) -> f64 {
    const STEPS: u32 = 720;
    // Each midpoint spans half a revolution / STEPS. Kepler's area law
    // gives the elapsed time per unit longitude, in units of the circular rate.
    let circular_seconds = 365.2422 * 86_400.0 / (2.0 * f64::from(STEPS));
    let angular_momentum = (1.0 - eccentricity * eccentricity).sqrt();
    (0..STEPS)
        .map(|i| {
            let longitude = (f64::from(i) + 0.5) * std::f64::consts::PI / f64::from(STEPS);
            let inverse_distance =
                inverse_solar_distance(longitude, eccentricity, perihelion_longitude);
            let elapsed = circular_seconds / (inverse_distance.powi(2) * angular_momentum);
            let flux = daily_insolation(
                latitude,
                longitude,
                eccentricity,
                obliquity,
                perihelion_longitude,
            );
            (flux - threshold).max(0.0) * elapsed / 1e6
        })
        .sum()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn summer_energy_accounts_for_brightness_and_season_length() {
        let latitude = 65_f64.to_radians();
        let tilt = 23.44_f64.to_radians();
        let june = std::f64::consts::FRAC_PI_2;
        let december = 3.0 * june;
        let total = |perihelion| northern_summer_energy(latitude, 0.05, tilt, perihelion, 0.0);
        assert!((total(june) - total(december)).abs() < 1e-8);
        let excess = |perihelion| northern_summer_energy(latitude, 0.05, tilt, perihelion, 275.0);
        // Heliocentric December puts Earth's closest approach in boreal summer.
        assert!(excess(december) > excess(june));
        assert!(excess(december) < total(december));
    }

    #[test]
    fn maya_calendar_round_reproduces_the_anchor_and_next_day() {
        assert_eq!(maya_round_offset(4, 19, 263), 0);
        assert_eq!(maya_round_offset(5, 0, 264), 1);
        assert_eq!(maya_round_offset(4, 19, 264), -1);
        assert_eq!(maya_round_offset(11, 1, 270), 14_242);
    }

    #[test]
    fn sky_separation_wraps_right_ascension_and_handles_poles() {
        assert!((sky_separation(23.9, 0.0, 0.1, 0.0) - 3.0).abs() < 1e-10);
        assert!(sky_separation(0.0, 90.0, 12.0, 90.0).abs() < 1e-10);
        assert!((sky_separation(0.0, 0.0, 12.0, 0.0) - 180.0).abs() < 1e-10);
    }

    #[test]
    fn stellar_motion_uses_tangent_and_radial_velocity() {
        let direction = |rv, years| {
            [0, 1, 2].map(|axis| stellar_direction(0.0, 0.0, 100.0, 1000.0, 0.0, rv, years, axis))
        };
        assert_eq!(direction(50.0, 0.0), [1.0, 0.0, 0.0]);
        let [x, y, z] = direction(0.0, 3600.0);
        assert!((y.atan2(x) - 1.0_f64.to_radians().atan()).abs() < 1e-12);
        assert_eq!(z, 0.0);
        assert!(direction(50.0, 3600.0)[1] < y);
    }

    #[test]
    fn metonic_residual_and_dial_wrap_are_consistent() {
        assert!((0.08..0.10).contains(&lunisolar_residual_days(235, 19)));
        assert_eq!(lunation_dial_phase(235, 235), 0.0);
        assert_eq!(lunation_dial_phase(669, 223), 0.0);
    }

    #[test]
    fn synodic_period_covers_inner_and_outer_planets() {
        assert!((583.0..585.0).contains(&synodic_days(365.256, 224.701)));
        assert!((779.0..781.0).contains(&synodic_days(365.256, 686.980)));
    }

    #[test]
    fn saros_and_nutation_follow_their_distinct_clocks() {
        assert!((7.7..7.8).contains(&saros_clock_offset(1, 0)));
        assert!((0.8..0.9).contains(&saros_clock_offset(1, 1)));
        assert!((5.1..5.2).contains(&saros_clock_offset(1, 2)));
        assert!(lunar_apsis(8.85).abs() < 1e-12);
        assert!((nodal_nutation(4.65, 0) - 17.2).abs() < 1e-12);
    }

    #[test]
    fn rotating_apsides_by_half_turn_swaps_node_distances() {
        let a = 2.25;
        let e = 0.83;
        assert!((stream_node_radius(a, e, 0.0, 0) - a * (1.0 - e)).abs() < 1e-12);
        assert!((stream_node_radius(a, e, TAU / 2.0, 0) - a * (1.0 + e)).abs() < 1e-12);
        assert!(
            (stream_node_radius(a, e, 0.0, 1) - stream_node_radius(a, e, TAU / 2.0, 0)).abs()
                < 1e-12
        );
    }

    #[test]
    fn rotations_have_opposite_senses_and_relative_period() {
        assert!(axial(1.0) > 0.0 && apsidal(1.0) < 0.0);
        let relative_period = (1.0 / AXIAL_KYR + 1.0 / APSIDAL_KYR).recip();
        assert!((seasonal(relative_period) - seasonal(0.0) + TAU).abs() < 1e-12);
    }

    #[test]
    fn modern_tilt_and_precession_index_use_same_model() {
        assert!((tilt(0.0).to_degrees() - 23.44).abs() < 1e-12);
        assert!((eccentricity(0.0) - 0.0167).abs() < 1e-12);
        for age in 0..=800 {
            let age = f64::from(age);
            assert!(precession_index(age).abs() <= eccentricity(age));
        }
    }

    #[test]
    fn each_marker_crossing_matches_its_seasonal_angle() {
        assert!((12.0..14.0).contains(&marker_offset_degrees(0.0, 3)));
        for quarter in 0..4 {
            for recurrence in 0..7 {
                let age = alignment_age_kyr(quarter, recurrence);
                assert!(marker_offset_degrees(age, quarter).abs() < 1e-10);
            }
        }
    }

    #[test]
    fn insolation_uses_heliocentric_perihelion_and_handles_polar_night() {
        use std::f64::consts::FRAC_PI_2;

        let modern_june =
            daily_insolation(65_f64.to_radians(), FRAC_PI_2, 0.0167, 0.40909, 1.79626);
        assert!((477.0..480.0).contains(&modern_june));
        let night = daily_insolation(-FRAC_PI_2, FRAC_PI_2, 0.0167, 0.40909, 1.79626);
        assert_eq!(night, 0.0);
    }

    #[test]
    fn lunar_node_regresses_and_standstills_alternate() {
        assert!(lunar_node(1.0) > lunar_node(2.0));
        let major = lunar_equatorial_inclination(0.0).to_degrees();
        let minor = lunar_equatorial_inclination(LUNAR_NODE_YEARS / 2.0).to_degrees();
        let next_major = lunar_equatorial_inclination(LUNAR_NODE_YEARS).to_degrees();
        assert!((major - 28.585).abs() < 1e-10);
        assert!((minor - 18.295).abs() < 1e-10);
        assert!((major - next_major).abs() < 1e-10);
    }

    #[test]
    fn la2004_alignments_handle_wraparound_and_window_edges() {
        let first = 178_f64.to_radians();
        let second = -178_f64.to_radians();
        for (exit, expected) in [(0, 0.25), (1, 0.75)] {
            assert!(
                (la2004_alignment_fraction(first, second, 0, 1.0, exit) - expected).abs() < 1e-12
            );
        }
        assert!(la2004_alignment_fraction(first, second, 2, 1.0, 0).is_nan());
    }

    #[test]
    fn la2010_half_angle_and_pole_match_published_frame() {
        let q = 0.003341938;
        let p = -0.013364049;
        let i = orbital_inclination(q, p);
        let node = ascending_node(q, p);
        assert!((i.to_degrees() - 1.5786).abs() < 0.0001);
        assert!((node.to_degrees() - 284.039).abs() < 0.002);
        assert!((orbital_pole_component(q, p, 0) - i.sin() * node.sin()).abs() < 1e-12);
        assert!((orbital_pole_component(q, p, 1) + i.sin() * node.cos()).abs() < 1e-12);
        assert!(ascending_node(0.0, 0.0).is_nan());
    }
}
