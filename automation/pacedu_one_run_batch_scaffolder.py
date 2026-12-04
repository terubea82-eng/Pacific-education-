#!/usr/bin/env python3
"""Backward-compatible entry point for the complete PacEdu worksheet compiler.

The old lesson-scaffold-only behaviour has been retired. All batch execution now
delegates to pacedu_worksheet_production_engine.py.
"""
import importlib.util
import sys
from pathlib import Path

def main():
    engine_path = Path(__file__).with_name("pacedu_worksheet_production_engine.py")
    spec = importlib.util.spec_from_file_location("pacedu_complete_worksheet_engine", engine_path)
    if not spec or not spec.loader:
        raise RuntimeError("Complete PacEdu worksheet production engine is missing.")
    engine = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(engine)
    return engine.main()

if __name__ == "__main__":
    sys.exit(main())
