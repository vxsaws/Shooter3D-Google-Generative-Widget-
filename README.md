# Shooter3D

**Shooter3D** is a 3D first-person arcade shooter game built entirely using **Google Generative Widget** technology. 

The entire game—including its 3D environment, enemy AI, weapon mechanics, physics, particle effects, and mobile/desktop controls—was created by a single person using **Google AI Mode** in just **17 prompts**.

PLEASE NOTE: The game is currently available only in Russian.

## 🎮 Key Features

- **3D Arena & Environment:** Explore a stylized village and forest setting with houses, cover crates, rocks, and interactive ammo pickups.
- **Arsenal & Combat:**
  - **Rifle** — balanced semi-automatic accuracy.
  - **Blaster** — high-impact energy rounds.
  - **AK-47** — rapid-fire automatic assault rifle (unlockable).
  - **Acid Thrower** — sprays corrosive streams that leave damaging acid puddles and apply poison over time (unlockable).
- **Tactical Gear & Upgrades:** Use grenades, medkits, and speed stimulants in combat, or spend earned coins in the in-game shop to upgrade weapon damage, fire rate, and body armor.
- **Enemy Variety:** Fight against agile Scouts, heavy Armored Fighters, and towering Arena Bosses.
- **Customizable Graphics & Controls:**
  - Switch between **Vector**, **Pixel**, and **Realistic** rendering modes (with dynamic shadows, procedural textures, fog, and bullet impacts).
  - Full support for both **Touch / Virtual Joystick** (mobile-ready with landscape lock and safe-area support) and **PC (Keyboard + Mouse)** controls.

## 📱 Building the Android APK

This repository includes a pre-configured **GitHub Actions** workflow (`.github/workflows/build-apk.yml`) powered by Vite and Capacitor:

1. Push changes to the `main` branch or manually trigger **Build APK** from the **Actions** tab.
2. Once the build completes, download the **Shooter3D-apk** artifact from the workflow summary page.
3. Extract the archive and install `app-debug.apk` on your Android device.
