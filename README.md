# MedCare+ — Online Appointment Booking System

A modern, responsive healthcare **Online Appointment Booking System** built exclusively with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)** with **LocalStorage** persistence — no frameworks, no CSS libraries, and no backend required.

## Key Features

- **Homepage (`index.html`)**: Hero banner, quick appointment search bar, live platform statistics, 6 popular medical services, featured doctors, 4-step workflow guide, testimonials, and responsive footer.
- **Services Directory (`services.html`)**: Searchable and category-filterable catalog of medical services with fees, visit durations, and direct booking links.
- **Doctors Directory (`doctors.html`)**: Searchable specialist directory with specialization and availability filters, ratings, detailed doctor profile modal, and direct booking.
- **7-Step Appointment Booking Wizard (`booking.html`)**:
  1. Select Service
  2. Select Doctor (dynamically filtered by selected service)
  3. Select Appointment Date (past dates blocked)
  4. Select Available Time (booked slots automatically disabled to prevent duplicates)
  5. Enter Patient Information (pre-filled from logged-in profile with validation)
  6. Review Appointment Summary
  7. Confirm Appointment (generates unique Appointment ID such as `APT-2026-XXXX` and saves to LocalStorage)
- **My Appointments & Profile Dashboard (`my-appointments.html`)**:
  - Live KPI cards (Total, Upcoming, Completed, Cancelled)
  - Search by Appointment ID, doctor, service, or patient
  - Filter by status (`All`, `Upcoming`, `Completed`, `Cancelled`)
  - View Appointment Details modal
  - Reschedule Upcoming Appointments (with conflict-free slot checking)
  - Cancel Upcoming Appointments (with confirmation modal)
  - **Personal Profile Management** tab to update name, email, phone, age, gender, blood group, address, and emergency contact
- **Demo Authentication (`login.html`, `register.html`)**:
  - Frontend-only demonstration authentication stored in LocalStorage (not production-secure)
  - Pre-seeded demo account: **`demo@medcare.com`** / **`Demo@123`** (with a one-click *Fill Demo Account* button on the login page)
  - Booking and personal dashboard require a signed-in demo account
- **About (`about.html`) & Contact (`contact.html`)**: Mission & vision, why choose us, leadership team, clinic location details, and a validated contact form saved to LocalStorage.

## Folder Structure

```text
online-appointment-booking/
├── index.html
├── services.html
├── doctors.html
├── booking.html
├── my-appointments.html
├── about.html
├── contact.html
├── login.html
├── register.html
├── css/
│   ├── style.css
│   ├── responsive.css
│   ├── auth.css
│   └── booking.css
├── js/
│   ├── main.js
│   ├── booking.js
│   ├── appointments.js
│   ├── auth.js
│   ├── doctors.js
│   └── storage.js
├── assets/
│   ├── images/
│   │   ├── logo.png
│   │   ├── hero.jpg
│   │   ├── doctor1.jpg
│   │   ├── doctor2.jpg
│   │   ├── doctor3.jpg
│   │   └── service1.jpg
│   └── icons/
│       ├── cardiology.svg
│       ├── dental.svg
│       ├── dermatology.svg
│       ├── eyecare.svg
│       ├── general.svg
│       ├── pediatrics.svg
│       ├── calendar.svg
│       └── clock.svg
└── README.md
```

## How to Run the Website

### Option 1: VS Code Live Server (Recommended)
1. Open Visual Studio Code.
2. Go to **File > Open Folder...** and select the `online-appointment-booking` folder.
3. Install the **Live Server** extension by Ritwick Dey (if not already installed).
4. Right-click `index.html` in the Explorer sidebar and click **Open with Live Server** (or click **Go Live** in the bottom-right status bar).
5. Your default browser will open `http://127.0.0.1:5500/index.html`.

### Option 2: Direct Local Browser
1. Navigate to the `online-appointment-booking` folder on your computer.
2. Double-click `index.html` to open it directly in Chrome, Edge, Firefox, or Safari.
   *(All scripts and stylesheets are structured to work cleanly over both HTTP and `file://`.)*

### Option 3: Local HTTP Server via Terminal
```bash
cd online-appointment-booking
python -m http.server 8080
```
Then open `http://localhost:8080` in your browser.
