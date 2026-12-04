# Vanadium website

Marketing site for Vanadium, the AI workspace for Roblox Studio and Blender.

## Stack

Static HTML, CSS, and JavaScript. No build step and no framework. Deploy from the repository root with GitHub Pages.

## Local preview

```powershell
python -m http.server 8080
```

Open `http://127.0.0.1:8080`.

## Downloads

The primary download buttons point at the latest signed Windows installer:

```text
https://github.com/farhajmaaz-eng/VanDev-Releases/releases/latest/download/Vanadium-Setup.exe
```

Change `data-download` links if the release repository moves.

## Images

The screenshots in `assets/` are captured from the real Vanadium desktop UI. `neon-house.png` is a Blender render produced through Vanadium's Blender bridge.

## Deploy

GitHub Pages serves the `main` branch from the repository root. The `.nojekyll` file keeps the static asset paths untouched.
