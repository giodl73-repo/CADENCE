use std::f64::consts::TAU;

mod lunation;
mod spin;
mod spiral;
pub use lunation::lunation_days;
pub use spin::{season_angle, season_days, spin_precession};
pub use spiral::{ascending_node_angle, spiral_angle};

const AXIAL_KYR: f64 = 25.772;
const APSIDAL_KYR: f64 = 112.0;

/// Positive magnitude of westward solar precession in arcseconds per Julian year.
/// Rigid axisymmetric Earth. The average is weighted by time around a Kepler ellipse.
#[no_mangle]
pub extern "C" fn solar_torque_rate(
    longitude: f64,
    tilt: f64,
    eccentricity: f64,
    perihelion: f64,
    mean: bool,
) -> f64 {
    let spin_per_year = TAU * 365.25 * 86_400.0 / 86_164.09;
    let mean_motion = TAU * 365.25 / 365.256;
    let dynamical_ellipticity = 0.003_273_795;
    let factor =
        1.5 * mean_motion.powi(2) / spin_per_year * dynamical_ellipticity * tilt.to_radians().cos();
    let p = 1.0 - eccentricity * eccentricity;
    let weight = if mean {
        p.powf(-1.5)
    } else {
        let inverse_r = (1.0 + eccentricity * (longitude - perihelion).to_radians().cos()) / p;
        2.0 * longitude.to_radians().sin().powi(2) * inverse_r.powi(3)
    };
    factor.to_degrees() * 3600.0 * weight
}

/// Equilibrium lunar tide (m) on a rigid sphere covered by a static ocean.
/// Angles are degrees and the geocentric lunar distance is in km.
#[no_mangle]
pub extern "C" fn equilibrium_tide(
    latitude: f64,
    declination: f64,
    hour_angle: f64,
    distance: f64,
) -> f64 {
    let phi = latitude.to_radians();
    let dec = declination.to_radians();
    let cos_z = phi.sin() * dec.sin() + phi.cos() * dec.cos() * hour_angle.to_radians().cos();
    let scale = 4.9028e12 * 6_371_000_f64.powi(2) / (9.81 * (distance * 1000.0).powi(3));
    scale * (3.0 * cos_z * cos_z - 1.0) / 2.0
}

/// USNO approximate Sun. Component 0 is apparent minus mean time in minutes,
/// component 1 is declination in degrees. Switches expose projection and speed.
#[no_mangle]
pub extern "C" fn solar_clock(days: f64, tilted: bool, elliptical: bool, component: u32) -> f64 {
    let mean = (280.459 + 0.98564736 * days).to_radians();
    let anomaly = (357.529 + 0.98560028 * days).to_radians();
    let correction = if elliptical {
        (1.915 * anomaly.sin() + 0.020 * (2.0 * anomaly).sin()).to_radians()
    } else {
        0.0
    };
    let tilt = if tilted {
        (23.439 - 0.00000036 * days).to_radians()
    } else {
        0.0
    };
    let longitude = mean + correction;
    let ra = (tilt.cos() * longitude.sin()).atan2(longitude.cos());
    match component {
        0 => ((mean - ra + TAU / 2.0).rem_euclid(TAU) - TAU / 2.0).to_degrees() * 4.0,
        1 => (tilt.sin() * longitude.sin()).asin().to_degrees(),
        _ => f64::NAN,
    }
}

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

/// Mean time for two prograde longitudes to return to the same relative angle.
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

/// Approximate lunar sidereal month in 24-hour days from semimajor axis
/// in km. Scale the modern mean by Kepler's third law, with masses fixed.
/// This is a conversion for a specified axis, not an evolution model.
#[no_mangle]
pub extern "C" fn lunar_sidereal_days(axis_km: f64) -> f64 {
    if !axis_km.is_finite() || axis_km <= 0.0 {
        return f64::NAN;
    }
    let ratio = axis_km / 384_400.0;
    27.32166 * ratio * ratio.sqrt()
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

/// Full energy (MJ/m²) and duration (days) during the parts of a year
/// whose daily mean flux exceeds a threshold. Use the complete flux on
/// qualifying days, including the portion below the threshold.
pub fn qualifying_sunlight(
    latitude: f64,
    eccentricity: f64,
    obliquity: f64,
    perihelion_longitude: f64,
    threshold: f64,
) -> (f64, f64) {
    use std::f64::consts::TAU;
    // A smooth, continuous analogue of the daily sum. At 65° N and
    // 275 W/m² there are two well-separated threshold crossings.
    const STEPS: usize = 720;
    let dlon = TAU / STEPS as f64;
    let rate = 365.2422 / (TAU * (1.0 - eccentricity * eccentricity).sqrt());
    let sample = |longitude| {
        let q = daily_insolation(
            latitude,
            longitude,
            eccentricity,
            obliquity,
            perihelion_longitude,
        );
        let inverse_r = inverse_solar_distance(longitude, eccentricity, perihelion_longitude);
        (q, rate / inverse_r.powi(2))
    };
    let mut energy = 0.0;
    let mut days = 0.0;
    let mut start = sample(0.0);
    for i in 0..STEPS {
        let mut a = i as f64 * dlon;
        let mut b = (i + 1) as f64 * dlon;
        let end = sample(b);
        let (mut left, mut right) = (start, end);
        start = end;
        let enter = left.0 <= threshold;
        if enter && right.0 <= threshold {
            continue;
        }
        // Resolve the crossing inside the step. Counting entire cells here
        // creates spurious local extrema in the 1-kyr climate series.
        if enter || right.0 <= threshold {
            let (mut lo, mut hi) = (a, b);
            for _ in 0..30 {
                let mid = (lo + hi) * 0.5;
                if (sample(mid).0 <= threshold) == enter {
                    lo = mid;
                } else {
                    hi = mid;
                }
            }
            if enter {
                a = (lo + hi) * 0.5;
                left = sample(a);
            } else {
                b = (lo + hi) * 0.5;
                right = sample(b);
            }
        }
        // Simpson quadrature on the qualifying part of the step.
        let mid = sample((a + b) * 0.5);
        let weight = (b - a) / 6.0;
        energy += weight * (left.0 * left.1 + 4.0 * mid.0 * mid.1 + right.0 * right.1);
        days += weight * (left.1 + 4.0 * mid.1 + right.1);
    }
    (energy * 86_400.0 / 1e6, days)
}

/// At 65° N, full MJ/m² on days above 275 W/m², or their duration in days.
#[no_mangle]
pub extern "C" fn summer_threshold_65(
    eccentricity: f64,
    obliquity: f64,
    perihelion_longitude: f64,
    duration: bool,
) -> f64 {
    let (energy, days) = qualifying_sunlight(
        65.0_f64.to_radians(),
        eccentricity,
        obliquity,
        perihelion_longitude,
        275.0,
    );
    if duration {
        days
    } else {
        energy
    }
}

// Convert mean anomaly (proportional to elapsed time) into apparent solar
// longitude. Only the small eccentricities of the La2004 Earth orbit enter.
fn solar_at_time(mean: f64, e: f64, perihelion: f64) -> f64 {
    let mut eccentric = mean;
    for _ in 0..6 {
        eccentric -= (eccentric - e * eccentric.sin() - mean) / (1.0 - e * eccentric.cos());
    }
    let true_anomaly = ((1.0 - e * e).sqrt() * eccentric.sin()).atan2(eccentric.cos() - e);
    true_anomaly + perihelion + std::f64::consts::PI
}

/// Energy during the brightest half of a tropical year at 65° N, in GJ/m².
/// The two ends of the optimal half-year have equal daily mean irradiance.
/// At this latitude with Earth-like orbits they bracket the northern summer.
#[no_mangle]
pub extern "C" fn caloric_summer_65(e: f64, tilt: f64, perihelion: f64) -> f64 {
    use std::f64::consts::{FRAC_PI_3, PI, TAU};
    let lat = 65.0_f64.to_radians();
    let momentum = (1.0 - e * e).sqrt();
    let v = PI - perihelion;
    let eccentric = (momentum * v.sin()).atan2(e + v.cos());
    let march = eccentric - e * eccentric.sin();
    let longitude = |m| solar_at_time(m, e, perihelion);
    let flux = |m| daily_insolation(lat, longitude(m), e, tilt, perihelion);
    // If the end is brighter than the start, a later window gains energy.
    let (mut lo, mut hi) = (march - FRAC_PI_3, march + FRAC_PI_3);
    for _ in 0..40 {
        let mid = (lo + hi) * 0.5;
        if flux(mid + PI) > flux(mid) {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let start = (lo + hi) * 0.5;
    let a = longitude(start);
    let arc = (longitude(start + PI) - a).rem_euclid(TAU);
    // In longitude coordinates the inverse-square distance factor cancels
    // against the orbital residence time. Integrate the remaining geometry.
    const STEPS: usize = 720;
    let step = arc / STEPS as f64;
    let mut sum = 0.0;
    for i in 0..=STEPS {
        let weight = if i == 0 || i == STEPS {
            1.0
        } else if i % 2 == 1 {
            4.0
        } else {
            2.0
        };
        sum += weight * daily_insolation(lat, a + i as f64 * step, 0.0, tilt, 0.0);
    }
    sum * step / 3.0 * (365.2422 * 86400.0) / (TAU * momentum) / 1e9
}

/// Diagnostic for the 2017 caloric peak table. Independent calculation of
/// the pre-2021 palinsol index convention. See guides/ice-ages.md for the
/// sources, matched constants and limitations. For the brightest half-year
/// itself use caloric_summer_65 instead.
#[no_mangle]
pub extern "C" fn caloric_table_65(e: f64, tilt: f64, perihelion: f64) -> f64 {
    let lat = 65.0_f64.to_radians();
    let momentum = (1.0 - e * e).sqrt();
    let mut sectors = [(0.0, 0.0); 360];
    for (index, sector) in sectors.iter_mut().enumerate() {
        let lon = ((index + 1) as f64).to_radians();
        let rate = inverse_solar_distance(lon, e, perihelion);
        let flux = daily_insolation(lat, lon, e, tilt, perihelion) * (1368.0 / 1361.0);
        *sector = (flux, 1.0 / (momentum * rate * rate));
    }
    let mut by_flux = sectors;
    by_flux.sort_unstable_by(|a, b| b.0.total_cmp(&a.0));
    let mut duration = 0.0;
    let mut count = 0;
    for (_, time) in by_flux {
        duration += time;
        if duration > 180.0 {
            break;
        }
        count += 1;
    }
    // Only the COUNT comes from sorting. Use the first sectors in longitude
    // order, which is precisely the convention being audited here.
    let sum: f64 = sectors[..count].iter().map(|(q, time)| q * time).sum();
    sum * (365.25636 * 86_400.0 / 360.0) / 1e9
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn table_approximation_and_continuous_summer_differ_at_eccentric_orbits() {
        let exact = |e| caloric_summer_65(e, 0.41, 1.7);
        let historical =
            |e| caloric_table_65(e, 0.41, 1.7) * 1361.0 / 1368.0 * 365.2422 / 365.25636;
        assert!((historical(0.0) - exact(0.0)).abs() < 0.0002);
        assert!((historical(0.04) - exact(0.04)).abs() > 0.001);
    }

    #[test]
    fn brightest_half_year_on_a_circular_orbit_agrees_with_equinoxes() {
        let lat = 65.0_f64.to_radians();
        let tilt = 0.409;
        let circle = northern_summer_energy(lat, 0.0, tilt, 0.0, 0.0) / 1000.0;
        for p in [0.0, 0.2, 1.5, 3.2, 6.28] {
            assert!((caloric_summer_65(0.0, tilt, p) - circle).abs() < 0.00001);
            assert!(
                (caloric_summer_65(0.06, tilt, p)
                    - caloric_summer_65(0.06, tilt, p + std::f64::consts::TAU))
                .abs()
                    < 1e-10
            );
        }
        let flat = caloric_summer_65(0.0, 0.0, 1.0);
        let analytic = 1361.0 * lat.cos() / std::f64::consts::PI * 365.2422 * 43200.0 / 1e9;
        assert!((flat - analytic).abs() < 1e-10);
    }

    #[test]
    fn qualifying_year_matches_circular_equatorial_solution_and_kepler_duration() {
        let (energy, days) = qualifying_sunlight(0.0, 0.0, 0.0, 0.0, 275.0);
        let expected = (1361.0 / std::f64::consts::PI) * 365.2422 * 0.0864;
        assert!((energy - expected).abs() < 1e-8);
        assert!((days - 365.2422).abs() < 1e-8);
        let (_, days) = qualifying_sunlight(0.0, 0.06, 0.41, 2.5, 0.0);
        assert!((days - 365.2422).abs() < 1e-8);
        assert_eq!(
            qualifying_sunlight(0.0, 0.06, 0.41, 2.5, 1000.0),
            (0.0, 0.0)
        );
    }

    #[test]
    fn threshold_days_include_both_base_and_excess_energy_at_65_north() {
        let latitude = 65.0_f64.to_radians();
        for e in [0.0, 0.02, 0.06] {
            for p in [0.0, 1.57, 2.9, 4.71, 6.0] {
                let energy = summer_threshold_65(e, 0.41, p, false);
                let days = summer_threshold_65(e, 0.41, p, true);
                assert!((100.0..170.0).contains(&days));
                let excess = northern_summer_energy(latitude, e, 0.41, p, 275.0);
                assert!((energy - days * 275.0 * 0.0864 - excess).abs() < 0.02);
                let south =
                    qualifying_sunlight(-latitude, e, 0.41, p + std::f64::consts::PI, 275.0);
                assert!((south.0 - energy).abs() < 1e-6);
                assert!((south.1 - days).abs() < 1e-7);
            }
        }
    }

    #[test]
    fn equilibrium_tide_is_symmetric_and_obeys_inverse_cube_scaling() {
        let h = |phi, dec, ha| equilibrium_tide(phi, dec, ha, 384_400.0);
        let peak = h(0.0, 0.0, 0.0);
        assert!((0.35..0.36).contains(&peak));
        assert_eq!(peak, h(0.0, 0.0, 180.0));
        assert!((peak + 2.0 * h(0.0, 0.0, 90.0)).abs() < 1e-12);
        assert!((h(90.0, 20.0, 0.0) - h(90.0, 20.0, 180.0)).abs() < 1e-12);
        assert!((peak - 8.0 * equilibrium_tide(0.0, 0.0, 0.0, 768_800.0)).abs() < 1e-12);
    }

    #[test]
    fn solar_torque_matches_a_time_weighted_orbit() {
        let rate = |l, e, mean| solar_torque_rate(l, 23.44, e, 282.9, mean);
        assert_eq!(rate(0.0, 0.0, false), 0.0);
        assert!((rate(90.0, 0.0, false) / rate(0.0, 0.0, true) - 2.0).abs() < 1e-12);
        let e = 0.0167;
        let mut weighted = 0.0;
        let mut total = 0.0;
        for i in 0..3600 {
            let longitude = f64::from(i) / 10.0;
            let weight = (1.0 + e * (longitude - 282.9).to_radians().cos()).powi(-2);
            total += weight;
            weighted += weight * rate(longitude, e, false);
        }
        assert!((weighted / total - rate(0.0, e, true)).abs() < 1e-10);
        assert!((15.8..16.1).contains(&rate(0.0, e, true)));
    }

    #[test]
    fn solar_clock_wraps_at_the_equinox_and_separates_tilt_from_speed() {
        for day in 0..366 {
            let offset = f64::from(day);
            assert!(solar_clock(offset, false, false, 0).abs() < 1e-9);
            assert_eq!(solar_clock(offset, false, true, 1), 0.0);
            assert!(solar_clock(offset, true, true, 0).abs() < 17.0);
        }
        assert!(solar_clock(44.0, true, true, 0) < -14.0);
        assert!(solar_clock(307.0, true, true, 0) > 16.0);
    }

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
    fn lunar_month_follows_the_provided_axis_and_the_phase_clock() {
        let present = lunar_sidereal_days(384_400.0);
        assert_eq!(present, 27.32166);
        assert!((synodic_days(365.25, present) - SYNODIC_MONTH_DAYS).abs() < 0.00005);
        let joffre = lunar_sidereal_days(321_800.0);
        assert!((joffre - 20.9272).abs() < 1e-5);
        assert!((synodic_days(365.25, joffre) - 22.1991).abs() < 1e-5);
        assert!(((joffre / present).powi(2) - (321_800.0_f64 / 384_400.0).powi(3)).abs() < 1e-14);
        for invalid in [0.0, -1.0, f64::INFINITY, f64::NAN] {
            assert!(lunar_sidereal_days(invalid).is_nan());
        }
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
