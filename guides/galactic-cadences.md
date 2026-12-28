# Galactic orbital cadences

[Open the Galactic Orbit Explorer](../galactic.html). Lookback age increases into the past from an illustrative age zero. The views use a right-handed planar coordinate calculation, with the display's positive vertical pixel axis pointing down. The Sun’s azimuth decreases with lookback time. Radial and vertical oscillations use independent cosine functions in Rust/WASM. A 230 Myr reference orbit at 8.2 kpc is combined with a 0.35 kpc radial amplitude, a radial maximum at 12 Myr, and a vertical amplitude of 80 pc. The controls vary the two periods and the vertical phase. These parameters describe a teaching model. [NASA Solar System facts](https://science.nasa.gov/solar-system/solar-system-facts/) · [Gaia Solar System acceleration](https://openaccess.inaf.it/bitstream/20.500.12386/29942/1/aa39734-20.pdf)

The comparison uses analytic turning points and midplane zero crossings. Each pair qualifies when its absolute age difference falls within the selected tolerance. The match count refers to pairs in this specific model over 0–550 Myr. The drawing uses an illustrative four-arm logarithmic pattern and a bar, with full-turn periods of 310 Myr and 150 Myr. Galactic midplane crossings, spiral-arm passages and magnetic reversal encounters refer to different surfaces. A Galactic orbit ensemble with present-day phase-space data would be needed to infer historical ages with uncertainties. [Milky Way pattern speeds](https://arxiv.org/abs/1003.2489) · [Solar orbit and biodiversity analysis](https://arxiv.org/abs/1303.6121) · [Magnetic boundaries guide](solar-galactic.md)

## Other disks

The SPARC view uses observed rotation speed and its reported uncertainty for NGC 2403, NGC 3198 and DDO 154. The local circular time at measured radius is 2π times the radius divided by speed. Bars transform the bounds on velocity into bounds on time and incorporate the stated velocity uncertainty alone. The inspector selects the closest measured radius independently for each galaxy. The data refresh command is `python scripts/refresh-galaxy-rotation.py`. [SPARC release](https://astroweb.cwru.edu/SPARC/) · [Lelli et al. 2016](https://doi.org/10.3847/0004-6256/152/6/157)

## Stellar and Local Group comparisons

The S2 illustration rotates a fixed eccentric ellipse by the reported approximate Schwarzschild advance of 12.1 arcminutes per orbit. It uses a representative eccentricity of 0.884 and an orbital period of about 16 years. A magnification control changes the displayed advance. The Gliese 710 flyby uses a constant relative speed and an impact parameter from ESA's rounded Gaia-era example. Its slider shows time relative to closest approach. [GRAVITY observations](https://www.hq.eso.org/public/archives/releases/sciencepapers/eso2119/eso2119b.pdf#page=6) · [ESA stellar encounters](https://www.esa.int/da/articles/about-us/directorates/science/gaia/close-encounters-of-the-stellar-kind)

The Local Group view displays rounded published outcome fractions. It links to the orbit ensemble and authors’ code for trajectories and detailed assumptions. The calculation treats Milky Way, Andromeda, Triangulum and the Large Magellanic Cloud as interacting systems. [Sawala et al. 2025](https://www.nature.com/articles/s41550-025-02563-1) · [ESA summary](https://esahubble.org/news/heic2508/)

The separation chart shows eight deterministic example trajectories for each of two configurations, using the authors’ notebook integrator and its fiducial sampling and friction. The extraction uses fixed ICRS center coordinates in place of a live name lookup, a 1 Myr integration step, and a 50 Myr display cadence plus the final point before an object is removed from the integration. The plot shows center-to-center distance. Use the paper’s larger ensembles to estimate outcome fractions. Run `python scripts/refresh-local-group.py path/to/galaxies.ipynb` with the verified notebook and its Python imports available. [Notebook and license](https://github.com/TillSawala/MW-M31) · [SIMBAD galaxy centers](https://simbad.harvard.edu/simbad/)

## Published potential comparison

The [published-potential explorer](../galactic.html#published-potentials) follows the same present-day Sun backward 550 Myr in Bovy's MWPotential2014 and McMillan's 2017 potential. The present input takes the Astropy `v4.0` Galactocentric parameters: Sun–center distance 8.122 kpc, height 20.8 pc, and velocity (12.9, 245.6, 7.78) km/s in Astropy's Cartesian basis. The integration converts this to cylindrical coordinates with radial velocity positive outward and azimuth increasing along Galactic rotation. Each potential retains its native length and speed normalization. [Astropy frame specification](https://docs.astropy.org/en/latest/coordinates/galactocentric.html) · [Bovy 2015](https://doi.org/10.1088/0067-0049/216/2/29) · [McMillan 2017](https://arxiv.org/abs/1608.00971) · [galpy potential documentation](https://docs.galpy.org/en/v1.12.1/tutorials/potentials/milky_way_potentials.html)

The script locates midplane crossings from changes in the sign of height, radial turning points from changes in radial velocity, and completed revolutions from unwrapped azimuth. It interpolates event ages on a 0.1 Myr output grid and checks stability against a 0.05 Myr grid. The display samples trajectories every 1 Myr. From the repository root, with Python 3.12:

```console
python -m pip install galpy==1.11.2 astropy==7.2.0 numpy==2.5.5 scipy==1.18.1
python scripts/refresh-galactic-potentials.py
```

| Most recent modeled event | MWPotential2014 | McMillan17 |
|---|---:|---:|
| Midplane passage | 2.58 Ma | 2.58 Ma |
| Earlier midplane passage | 50.68 Ma | 46.54 Ma |
| Radial turning point | 92.13 Ma | 66.00 Ma |
| Completed azimuth revolution | 263.50 Ma | 228.91 Ma |

The explorer also reports one-input-at-a-time sensitivity ranges from 11 runs per potential, including the nominal run. The offsets are ±0.031 kpc in solar distance, ±0.3 pc in height, ±0.026 mas/yr in the Sgr A* longitudinal proper motion used to set tangential speed, and ±0.74 and ±0.37 km/s in the radial and vertical velocities. For the latter two directions, we use the published statistical precision of the peculiar-motion measurements as scales around the adopted Astropy state. When varying distance, tangential speed changes with it at fixed angular speed. Event ranges pair successive crossings by order from the present and report how many runs contain each event before the horizon. [Distance and proper-motion constraints](https://doi.org/10.3847/2041-8213/aae9dd) · [Solar height](https://arxiv.org/abs/1809.03507) · [Peculiar solar motion](https://arxiv.org/abs/0912.3693)

These ranges quantify sensitivity to individual input shifts in static, axisymmetric models. Joint age intervals require a covariance model and a wider family of Galactic potentials. Spiral arms, a Galactic bar, migration, and the geometry and motion of any magnetic reversal surface require other inputs.
