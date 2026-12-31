#!/bin/bash
# build.sh DOCS VERSION : "Gnomes with Guns.exe" out of the shipped page (docs, with its version.json) and the runtime for Windows
set -e
cd /home/claude/exe; D=$1; V=$2; rm -rf win; mkdir win; cd win; unzip -q ../electron-win32-x64.zip; mv electron.exe "Gnomes with Guns.exe"; rm -f resources/default_app.asar; find locales -type f ! -name 'en-US.pak' -delete
mkdir -p resources/app resources/game; cp ../app/* resources/app/; sed -i "s/\"version\": \"[^\"]*\"/\"version\": \"$V\"/" resources/app/package.json; cp -r "$D"/. resources/game/; rm -f resources/game/range.html resources/game/.nojekyll; cd ..
node rcedit.mjs "win/Gnomes with Guns.exe" icon.ico $V; du -sm win | cut -f1
mkdir -p out; NSISDIR=/home/claude/exe/nsis nsis/linux/makensis -V2 -DVER=$V "-DOUT=out/Gnomes with Guns.exe" gwg.nsi; ls -la out
