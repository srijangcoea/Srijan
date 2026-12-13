# SRIJAN — "TOGETHER, WE CREATE"
### College-Level Technical Fest Website & In-Built MERN Registration System

Official full-stack MERN repository for **SRIJAN**, a college-level technical fest celebrating student innovation, engineering, and competitive excellence.

---

## 🚀 Full Tech Stack

### Frontend (`client/`)
- **Framework**: React.js 18 (Vite)
- **Styling**: Tailwind CSS (Cosmic Dark & Gold Accent Palette)
- **Routing**: React Router DOM v6
- **Icons**: Lucide React
- **Features**: Responsive layout, cosmic canvas particles, interactive event cards, dynamic registration forms, printable registration receipt.

### Backend (`server/`)
- **Runtime**: Node.js + Express.js
- **Database**: MongoDB Atlas + Mongoose
- **Security & Reliability**: CORS configured, rate limiting (`express-rate-limit`), input sanitization, sequential ID generation, duplicate email check.

---

## 📁 Project Structure

```
Srijan/
├── client/                     # React Frontend
│   ├── public/                 # Static assets & brochures (event-1.pdf, etc.)
│   ├── src/
│   │   ├── assets/             # Brand logos & S mark
│   │   ├── components/         # Reusable UI components
│   │   │   ├── IndividualRegistrationForm.jsx # Single participant form
│   │   │   ├── TeamRegistrationForm.jsx       # Dynamic Hackathon team form
│   │   │   ├── RegistrationSuccess.jsx        # Receipt with Print/Download
│   │   │   ├── RegistrationForm.jsx           # Form orchestrator & event switcher
│   │   │   ├── EventCard.jsx
│   │   │   ├── EventDetails.jsx
│   │   │   └── ...
│   │   ├── data/
│   │   │   └── events.js       # Centralized event data & registration config
│   │   ├── pages/              # Home, Events, EventDetails, Registration, About
│   │   └── services/
│   │       └── api.js          # API client calling Express backend
│   ├── package.json
│   └── vite.config.js          # Configured with /api proxy to http://localhost:5000
│
├── server/                     # Express + MongoDB Backend
│   ├── config/
│   │   └── db.js               # MongoDB Atlas connection handler
│   ├── controllers/
│   │   ├── eventController.js         # Event queries & auto-seeding
│   │   └── registrationController.js  # Registration creation & duplicate validation
│   ├── middleware/
│   │   ├── errorMiddleware.js         # User-friendly error responses
│   │   └── rateLimiter.js             # Spam protection rate limiter
│   ├── models/
│   │   ├── Event.js                   # Event schema
│   │   └── Registration.js            # Registration schema (Individual & Team)
│   ├── routes/
│   │   ├── eventRoutes.js             # /api/events
│   │   └── registrationRoutes.js      # /api/registrations
│   ├── utils/
│   │   └── generateRegistrationId.js  # Sequential ID generator (e.g. SRJ-HACK-0001)
│   ├── data/
│   │   └── seedData.js                # Initial seed data for the 6 competitions
│   ├── server.js                      # Server entry point
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## Secure setup

Follow [the security report](SECURITY_AUDIT.md) before starting the API. Use a separate migration identity and a restricted application identity. Never allow unrestricted network access.

## 🏃 Running the Full MERN Stack

### 1. Start the Backend Server (Port 5000)
```bash
cd server
npm install
npm start
```
> The server will automatically connect to MongoDB Atlas and auto-seed the 6 official Srijan events if the collection is empty.
> Health check: `http://localhost:5000/api/health`

### 2. Start the Frontend Client (Port 3000)
```bash
cd client
npm install
npm run dev
```
> Open your browser at `http://localhost:3000`.

---

## API authorization

See [the endpoint inventory and deployment prerequisites](SECURITY_AUDIT.md).

## 📋 Registration ID Formats
Generated safely and sequentially by the backend:
- **Hackathon**: `SRJ-HACK-0001`, `SRJ-HACK-0002`...
- **KBC Quiz**: `SRJ-KBC-0001`, `SRJ-KBC-0002`...
- **PCB Designing**: `SRJ-PCB-0001`, `SRJ-PCB-0002`...
- **CAD Modeling**: `SRJ-CAD-0001`, `SRJ-CAD-0002`...
- **Bridge Making**: `SRJ-BRG-0001`, `SRJ-BRG-0002`...
- **Circuit Making**: `SRJ-CIRCUIT-0001`, `SRJ-CIRCUIT-0002`...

---

## 🔍 How to Verify Data in MongoDB Atlas
1. Log in to [cloud.mongodb.com](https://cloud.mongodb.com).
2. Go to **Database** -> click on your cluster -> click **"Browse Collections"**.
3. Select database `srijan_db`.
4. Check collections:
   - `events`: Contains the 6 competition definitions.
   - `registrations`: Displays submitted individual and team registration documents.
