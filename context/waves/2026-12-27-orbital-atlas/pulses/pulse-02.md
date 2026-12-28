# Pulse 02

Add a data-backed climate comparison. Use nominal IMCCE La2004 via local file input and PANGAEA version 2 sea-level data from 5 to 798 ka BP. The shipped sea-level file is the original PANGAEA TSV with source metadata and its CC BY 3.0 license. Its SHA-256 is 3de6b7998554ec8ce8c44a6ce18fb23fd3b8a529bbe3bfa0af69992622803fb0. The downloaded IMCCE input used for validation has SHA-256 3f13b9f8e69085baf40bc67a2669e6f6af4148fef9218ed2158772aa91e35f8c.

Run cargo fmt --check, cargo test --locked and python scripts/build.py. Validate the sea-level interval, files, epoch conversion and insolation conventions. Treat phase and causality testing as follow-up work.
