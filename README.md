# MediPi - Automated Medication Dispenser System

<div align="center">
  <img src="https://img.shields.io/badge/Next.js-15.0-black?style=for-the-badge&logo=next.js" alt="Next.js"/>
  <img src="https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Raspberry%20Pi-Compatible-red?style=for-the-badge&logo=raspberry-pi" alt="Raspberry Pi"/>
  <img src="https://img.shields.io/badge/MQTT-Protocol-purple?style=for-the-badge" alt="MQTT"/>
</div>

## 📋 Overview

MediPi is an automated medication dispensing system designed for healthcare facilities. It combines a centralized web-based management system with distributed IoT dispensers to ensure patients receive their medications on time, every time.

### Key Features

- **Automated Dispensing**: Schedule-based medication dispensing with RFID authentication
- **Central Management**: Web dashboard for managing patients, medications, and schedules
- **Offline Operation**: Dispensers continue to work even when disconnected from the network
- **Real-time Monitoring**: Track dispenser status, medication levels, and adherence rates
- **Alert System**: Notifications for missed doses, low stock, and system issues

## 🏗️ System Architecture

### Components

1. **Central Hub (Raspberry Pi 4)**

   - Next.js web application with TypeScript
   - SQLite database with Prisma ORM
   - Mosquitto MQTT broker
   - Node-RED middleware for IoT communication

2. **Dispenser Units (Raspberry Pi Zero 2W)**
   - 6 servo-controlled medication chambers
   - OLED display for patient feedback
   - RFID reader for authentication
   - Buzzer for alerts
   - Python-based hardware controller

## 📱 Status

### Working

- **Patients and dispensers**: add and edit patients, and assign each one to a dispenser
- **Schedules**: set times, medications and doses, then send them to the dispenser over MQTT
- **Monitoring**: dispenser status and recent dispensing events on the dashboard
- **Offline mode**: each dispenser stores its schedules and keeps running without the network
- **Patient feedback**: OLED messages and buzzer alerts when a dose is due

### In progress

- **RFID check**: the dispenser waits for a matching tag before it dispenses; this needs more testing on the hardware

### Next

- Finish low-stock and missed-dose alerts
- Make the servos dispense accurately on the physical unit

## 🔧 Hardware Requirements

### Central Hub (Raspberry Pi 4)

- Raspberry Pi 4 (4GB+ RAM recommended)
- MicroSD card
- Ethernet connection or WiFi
- Power supply

### Each Dispenser Unit

- Raspberry Pi Zero 2W
- 6x Continuous rotation servos
- 128x64 OLED display (I2C)
- MFRC522 RFID reader
- Piezo buzzer
- PCA9685 servo driver board
- 4.5/5V power supply (3A+)

## 🚀 Run it locally

You need Node.js. No dispenser hardware is required for the web dashboard.

```sh
git clone https://github.com/playBit1/medipi.git
cd medipi
npm install
cp .env.example .env      # then set NEXTAUTH_SECRET
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Open http://localhost:3000 and sign in with a demo account from `prisma/seed.ts`.

Live dispenser data also needs an MQTT broker and Node-RED with `node-red-flows.json` imported. To try the dispenser side without a Raspberry Pi, use [medipi-simulator](https://github.com/playBit1/medipi-simulator).

## 🛠️ Development

### Tech Stack

- **Frontend**: Next.js, TypeScript, TailwindCSS, DaisyUI
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: SQLite
- **IoT Communication**: MQTT, WebSockets
- **Hardware Control**: Python, RPi.GPIO, Adafruit libraries

## 🙏 Acknowledgments

- Developed as part of the Embedded Systems unit final project

---

## ⚠️ Disclaimer

<div align="center">
  <p><strong>⚠️ IMPORTANT NOTICE ⚠️</strong></p>
  <p>The current version is an <strong>early prototype</strong> and <strong>MUST NOT</strong> be used in real healthcare settings.</p>
  <p>This system is for educational and demonstration purposes only.</p>
</div>
