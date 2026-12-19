#!/bin/sh
set -e
# Always build from the pristine pages in the last published commit, so running
# this twice cannot stack duplicates on top of its own output.
BASE=${BASE:-0354edf}
git checkout "$BASE" -- index.html 404.html course.html work/ prices/ about/ contact/
python3 build.py
