# Smart Expense Tracker Web App

A full-stack MERN smart expense tracker that helps users manage income, expenses, budgets, reports, CSV imports, receipt OCR scanning, and currency conversion through a modern dashboard.

## Project Overview

Smart Expense Tracker Web App is a personal finance management application built for tracking daily income and expenses. Users can register, login, add transactions, create category-wise budgets, view analytics, import bank-style CSV files, and scan receipts using OCR.

This project is designed as a portfolio-ready full-stack development project for students and aspiring MERN stack developers.

## Features

- User registration and login
- JWT-based authentication
- Add income and expense transactions
- Edit and delete transaction records
- Category-wise expense tracking
- Monthly budget management
- Budget alert system
- Dashboard with income, expense, balance, and recent transactions
- Reports with charts and category ranking
- CSV import for bank-style transaction data
- Receipt OCR scanning using Tesseract.js
- Currency detection and conversion to INR
- Responsive modern UI
- MongoDB database integration
- REST API architecture

## Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Axios
- React Router
- Recharts
- Lucide React
- PapaParse
- Tesseract.js

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- CORS
- dotenv

## Project Architecture

```txt
User
  ↓
React Frontend
  ↓
Axios API Calls
  ↓
Express REST API
  ↓
Controller Logic
  ↓
Mongoose Models
  ↓
MongoDB Database

Folder Structure

Smart-Expense-Tracker-Web-App/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── docs/
│   └── screenshots/
│
├── README.md
├── .gitignore
└── package.json

```
Installation and Setup
1. Clone the Repository
git clone https://github.com/your-username/smart-expense-tracker-mern.git
cd smart-expense-tracker-mern

2. Backend Setup
cd server
npm install
Create a .env file inside the server folder:

PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/smart-expense-tracker
JWT_SECRET=your_jwt_secret_here
Start backend server:

npm run dev
Backend will run on:

http://localhost:5000

3. Frontend Setup
Open a new terminal:

cd client
npm install
Create a .env file inside the client folder:

VITE_API_URL=http://localhost:5000/api

Start frontend:

npm run dev
Frontend will run on:

http://localhost:5173

## Database Models
User Model

Stores user account details.

- name
- email
- password
- currency
- createdAt
- updatedAt


## Transaction Model
Stores income and expense records.

- user
- type
- amount
- category
- description
- currency
- source
- date
- createdAt
- updatedAt



## Budget Model
Stores category-wise monthly budgets.

- user
- category
- amount
- month
- currency
- createdAt
- updatedAt


## Main Pages
- Register Page
- Login Page
- Dashboard
- Transactions Page
- Budgets Page
- Reports Page
- CSV and OCR Import Page

## Screenshots

![Dashboard](docs/screenshots/dashboard.jpeg)


![Models](docs/screenshots/Graph-models.jpeg)


![Transaction](docs/screenshots/transaction-page.jpeg)


![Receipt OCR](docs/screenshots/ocr_import.jpeg)


## How the App Works
- User registers or logs in.
- User adds income and expense transactions.
- Transactions are saved in MongoDB.
- Dashboard calculates total income, total expense, - balance, category spending, and recent activity.
- User creates category-wise monthly budgets.
- Budget alert system compares spending with budget  limits.
- Reports page shows visual analytics.
- CSV import extracts transaction rows from uploaded CSV files.
- Receipt OCR extracts receipt data from images.
- Foreign currency expenses are converted into INR.

## OCR and Currency Conversion
The receipt OCR feature uses Tesseract.js to extract text from receipt images.

It detects:

- Merchant or description
- Final bill amount
- Date
- Category
- Currency

## Supported currencies:

- INR
- USD
- EUR
- GBP

Example:

- Original receipt amount: 670 USD
- Conversion rate: 1 USD = 83 INR
- Saved expense: 55,610 INR

## Learning Outcomes
This project demonstrates:

- MERN stack development
- REST API design
- JWT authentication
- MongoDB schema design
- Protected routes
- CRUD operations
- File parsing
- OCR integration
- Currency conversion logic
- Dashboard analytics
- Data visualization
- Responsive UI design
- GitHub documentation

## Future Improvements

- Real-time currency exchange API
- Advanced OCR using cloud vision APIs
- Recurring expense automation
- Email budget alerts
- Export reports as PDF
- Advanced filters and search
- Multi-user family budget sharing
- PWA offline support

## Project Use Cases
This project is useful for:

- Students managing monthly expenses
- Employees tracking salary and spending
- Freelancers managing payments and costs
- Families monitoring budgets
- Small businesses tracking simple cashflow

## Author
Sakshi Ramakabal Maurya B.Tech in Information Technology at K.j. Somaiya institute of technology
