
# 🍦 KONFiZ – Ice Cream & Happiness

### A Modern Ice Cream E-Commerce & Business Management Platform

KONFiZ is a full-stack web application designed to provide a smooth and engaging ice cream shopping experience while offering powerful administrative tools for managing website content, products, customers, enquiries, and business operations.

The platform is developed using the **MERN Stack (MongoDB, Express.js, React.js, and Node.js)** with **Role-Based Access Control (RBAC)** to manage user permissions and secure access to different sections of the application.

---

## 📸 Project Screenshot

<p align="center">
  <img src="./screenshot.png" alt="KONFiZ Website Screenshot" width="100%">
</p>

---

## 🚀 Project Overview

KONFiZ is designed with two major interfaces:

### 1. Customer Website (Frontend)

The customer-facing interface provides an interactive and responsive experience where visitors can explore products, discover flavours, learn about the brand, and connect with KONFiZ.

### 2. Admin Dashboard (Backend Management Interface)

The administration panel allows authorized administrators to manage website content and business information through a centralized dashboard.

The application follows a frontend-backend architecture where React communicates with the Node.js and Express.js REST APIs, while MongoDB stores application data.

---

## ✨ Key Features

### 🛍️ Customer Website

- Modern and responsive website design.
- Interactive homepage and hero slider.
- Dynamic product listing from MongoDB.
- Product details and product categories.
- Product gallery.
- Customer testimonials.
- Brand partner showcase.
- Blog and brand story sections.
- Frequently Asked Questions (FAQ).
- Customer enquiry and contact form.
- Newsletter interface.
- Responsive navigation and footer.

### 🔐 Authentication & RBAC

- Role-Based Access Control (RBAC).
- Customer and administrator access management.
- Protected admin dashboard routes.
- Role-based interface access.
- Authentication context for managing login sessions.
- Restricted access to administrative functionalities.

### ⚙️ Admin Dashboard

- Centralized administrative dashboard.
- Add and manage products.
- Product image management.
- Manage product categories.
- Blog creation and management.
- Customer enquiry management.
- View and manage website content.
- Dynamic content management through APIs.
- MongoDB-based data persistence.

### 📩 Enquiry Management

- Customer enquiry submission.
- Store enquiry information in MongoDB.
- Retrieve enquiries through backend APIs.
- Display enquiry records in the admin dashboard.
- Export enquiry records with date-range filtering.

---

## 🏗️ System Architecture

KONFiZ follows a three-layer application architecture.

```text
             CUSTOMER / ADMIN
                    |
                    |
             REACT FRONTEND
                    |
          HTTP REQUESTS / REST API
                    |
                    ▼
             NODE.JS SERVER
                    |
                    ▼
             EXPRESS.JS API
                    |
          BUSINESS LOGIC & ROUTES
                    |
                    ▼
              MONGODB
                    |
              DATABASE
```

### Frontend – React.js

The frontend is developed using React.js.

Responsibilities:

- Rendering the customer website.
- Building reusable UI components.
- Managing application states.
- Handling navigation using React Router.
- Communicating with backend APIs.
- Displaying dynamically fetched MongoDB data.
- Managing authentication context and user interfaces.

### Backend – Node.js & Express.js

The backend is developed using Node.js and Express.js.

Responsibilities:

- Creating RESTful APIs.
- Handling frontend requests.
- Processing application logic.
- Managing authentication and authorization.
- Performing CRUD operations.
- Connecting frontend services with MongoDB.
- Managing product, blog, and enquiry data.

### Database – MongoDB

MongoDB is used as the primary database.

Responsibilities:

- Storing product information.
- Managing blog records.
- Storing customer enquiries.
- Maintaining application data.
- Supporting dynamic data retrieval and updates.

Mongoose can be used for MongoDB schema definition and database operations.

---

## 🔑 Role-Based Access Control (RBAC)

RBAC stands for **Role-Based Access Control**.

KONFiZ uses role-based access management to separate customer-level access from administrative access.

| Role | Access |
|---|---|
| Guest | Public website pages |
| Customer | Customer-specific features |
| Admin | Administrative dashboard and management features |

### How RBAC Works

1. A user authenticates through the login interface.
2. The backend verifies the user's credentials.
3. The user's role determines their access permissions.
4. Protected frontend routes restrict unauthorized navigation.
5. Backend authorization middleware validates permissions before allowing protected operations.

**Security Note:** Frontend route protection is not sufficient on its own. Authorization must also be enforced by the backend API.

---

## 🛠️ Technologies Used

### Frontend

- React.js
- JavaScript (ES6+)
- HTML5
- CSS3
- React Router DOM
- Context API
- Fetch API

### Backend

- Node.js
- Express.js
- REST API
- JavaScript

### Database

- MongoDB
- Mongoose

### Development Tools

- Visual Studio Code
- npm
- Git
- GitHub
- Postman

---

## 📁 Project Structure

The application is organized into separate frontend and backend directories.

```text
KONFiZ/
│
├── frontend/
│   │
│   ├── public/
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar/
│   │   │   ├── Footer/
│   │   │   ├── ProductGallery/
│   │   │   ├── Testimonials/
│   │   │   └── ReachOut/
│   │   │
│   │   ├── pages/
│   │   │   ├── Home/
│   │   │   ├── Product/
│   │   │   ├── Cart/
│   │   │   └── Admin/
│   │   │
│   │   ├── context/
│   │   ├── data/
│   │   ├── style/
│   │   ├── App.js
│   │   └── index.js
│   │
│   └── package.json
│
├── backend/
│   │
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   ├── config/
│   ├── uploads/
│   ├── db.js
│   ├── api.js
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

*Note: The structure above represents the recommended logical organization. Adjust the directory names to match the actual repository.*

---

## ⚙️ Installation & Setup

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- MongoDB (local installation or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
```

```bash
cd KONFiZ
```

### 2. Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React application:

```bash
npm start
```

Frontend will run at:

```text
http://localhost:3000
```

### 3. Backend Setup

Open another terminal and navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Configure environment variables in a `.env` file:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend server:

```bash
npm start
```

Backend API will run at:

```text
http://localhost:5000
```

*Make sure the environment variable names match your actual backend configuration.*

---

## 🔄 Application Workflow

1. Customers access the React-based website.
2. React requests dynamic information from the Express API.
3. Express processes the incoming requests.
4. MongoDB retrieves or stores the required information.
5. The backend returns JSON responses.
6. React updates the interface using the received data.

For administrative operations, the backend checks the authenticated user's role before allowing protected database operations.

---

## 🔒 Security Considerations

- Role-based authorization.
- Protected administrative APIs.
- Secure environment variable management.
- Input validation and error handling.
- Password hashing for authentication.
- Backend-side permission verification.
- Restricted access to sensitive operations.

---

## 🚀 Production Deployment

The application can be deployed using separate frontend and backend hosting services.

Possible deployment options:

| Application Part | Deployment |
|---|---|
| React Frontend | Vercel |
| Node.js Backend | Render / Railway |
| MongoDB Database | MongoDB Atlas |

Configure production API URLs, database connection strings, CORS settings, and environment variables before deployment.

---

## 🔮 Future Enhancements

- Online payment gateway integration.
- Razorpay and UPI payment support.
- Advanced customer account management.
- Order tracking and management.
- Inventory management.
- Advanced analytics and reports.
- Email notifications.
- Improved product recommendation system.
- SEO optimization.
- Performance optimization.

---

## 👨‍💻 Developer

Developed as a full-stack web development project with a focus on:

- Scalable application architecture.
- Secure role-based access management.
- Reusable React components.
- RESTful API development.
- MongoDB database integration.
- Responsive user interface design.

---

## 📄 License

This project is developed for KONFiZ.

All rights reserved.
