# 🩸 Lifeline – Blood Donation Application

Lifeline is a modern blood donation platform designed to connect blood donors with people in need of blood. It makes the blood donation process easier by allowing users to find donors, create donation requests, and manage donation activities.

## 🌐 Live Website

**Live URL:** https://blood-donation-client-seven-dusky.vercel.app

**Frontend Repository:** https://github.com/rezwankabir2007/blood_donation_client

**Backend Repository:** https://github.com/rezwankabir2007/blood_donation_server

## 🎯 Project Purpose

The main purpose of Lifeline is to build a user-friendly platform that helps people find blood donors quickly and efficiently. It connects donors, recipients, volunteers, and administrators through a centralized blood donation management system.

## ✨ Key Features

- User registration and secure login.
- Role-based access control for Admin, Donor, and Volunteer.
- User profile management with avatar upload.
- Blood donor search by blood group, district, and upazila.
- Create, view, update, and delete blood donation requests.
- Donation request status management.
- Public blood donation request listing.
- Private donation request details.
- Admin dashboard with statistics and user management.
- Volunteer dashboard with restricted permissions.
- User blocking and unblocking system.
- Funding system with payment integration support.
- AI-powered blood donation chatbot.
- Responsive design for desktop, tablet, and mobile devices.
- Secure API communication and protected routes.

## 🛠️ Technology Stack

### Frontend
- Next.js (App Router)
- JavaScript
- Tailwind CSS
- shadcn/ui
- Lucide React
- React Hook Form
- Zod
- Axios
- React Toastify
- Recharts
- Framer Motion

### Authentication
- Better Auth
- JWT
- MongoDB Adapter

## 📦 Important npm Packages

- next
- react
- react-dom
- better-auth
- @better-auth/mongo-adapter
- axios
- tailwindcss
- lucide-react
- react-hook-form
- zod
- react-toastify
- recharts
- framer-motion

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/rezwankabir2007/blood_donation_client.git
```

### 2. Navigate to the Project Directory

```bash
cd blood_donation_client
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root and configure the required environment variables.

```env
BACKEND_API_URL=http://localhost:5000/api
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:5000/api/auth
```

For production, configure `BACKEND_API_URL` in the frontend Vercel project as
`https://blood-donation-server-flame.vercel.app/api` and set
`NEXT_PUBLIC_BETTER_AUTH_URL` to the frontend's `/api/auth` URL. Browser API
and Better Auth requests use the same-origin `/api` and `/api/auth` paths and
are proxied to the backend URL. Do not put secrets in frontend environment
variables.

### 5. Run the Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### 6. Build for Production

```bash
npm run build
```

## 🔐 Security

- Environment variables are used for application configuration.
- Protected routes require authentication.
- Role-based authorization controls dashboard access.
- Sensitive backend credentials are not stored in the frontend repository.

## 👨‍💻 Developer

**Project:** Lifeline – Blood Donation Application

**Category:** Assignment-10_CAT_0002