"""One offline GCRS state, checked with a one-second difference on either side."""
import astropy
import astropy_iers_data
import astropy.units as u
from astropy.coordinates import EarthLocation
from astropy.time import Time
from astropy.utils import iers
import numpy as np

iers.conf.auto_download = False
table = iers.IERS_B.open(iers.IERS_B_FILE)
with iers.earth_orientation_table.set(table):
    t = Time("2024-01-01T00:00:00", scale="utc")
    site = EarthLocation.from_geodetic(-0.0015*u.deg, 51.4779*u.deg, 46*u.m)
    position, velocity = site.get_gcrs_posvel(t)
    before = site.get_gcrs_posvel(t - 1*u.s)[0].xyz
    after = site.get_gcrs_posvel(t + 1*u.s)[0].xyz
    diff = (after - before) / (2*u.s) - velocity.xyz
    print("Versions", astropy.__version__, astropy_iers_data.__version__)
    print("UTC, UT1, TT", t.isot, t.ut1.isot, t.tt.isot)
    print("UT1-UTC seconds", t.delta_ut1_utc, "pole x,y", *table.pm_xy(t))
    print("GCRS position m", position.xyz.to_value(u.m).round(3))
    print("GCRS velocity m/s", velocity.xyz.to_value(u.m/u.s).round(6))
    print("Difference in mm/s", diff.to_value(u.mm/u.s).round(5))
    assert np.linalg.norm(diff.to_value(u.mm/u.s)) < 1
