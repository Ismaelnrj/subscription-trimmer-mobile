#!/bin/sh
# Unpacks pilot B's generated clip (assets/e01-b-pour.mp4, 25 frames a second) into tap-frames/,
# which e01-b-tap.html shows frame by frame: render.js serves whole files, so a <video> cannot seek.
# tap-frames/ is ignored by git; run this once before rendering B.
cd "$(dirname "$0")" && mkdir -p tap-frames && ffmpeg -v error -y -i assets/e01-b-pour.mp4 -q:v 3 tap-frames/f%04d.jpg && ls tap-frames | wc -l
