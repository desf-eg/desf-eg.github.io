#!/bin/sh
set -e
git checkout -- index.html 404.html course.html work/ prices/ about/ contact/
python3 build.py
