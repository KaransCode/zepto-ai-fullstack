# Zepto Inventory Management System

A robust, full-stack inventory management application built with the MERN-like stack (MongoDB, Express.js, React, Node.js). It features a beautiful, dynamic glassmorphism user interface allowing you to create, read, update, and delete (CRUD) products seamlessly.

---

## 🚀 Features

- **Full CRUD Operations:** Add, view, edit, and delete products from your inventory.
- **Real-Time Cloud Sync:** Data is securely saved to a MongoDB Atlas cloud database.
- **Premium User Interface:** A visually stunning frontend built with React, featuring a modern dark-mode glassmorphism aesthetic, custom animations, and responsive design.
- **Secure Configuration:** Environment variables (`.env`) are used to protect database connection strings and sensitive information.

---

## 💻 Tech Stack

- **Frontend:** React (React Hooks, Axios), Vanilla CSS for custom aesthetic styling.
- **Backend:** Node.js, Express.js.
- **Database:** MongoDB Atlas (Cloud), Mongoose (ODM).

---

## 🛠️ Prerequisites

Before you begin, ensure you have the following installed on your target system:
- [Node.js](https://nodejs.org/en/) (v14 or higher)
- NPM (comes pre-installed with Node.js)

---

## ⚙️ Installation & Setup

### 1. Extract/Clone the Repository
Ensure you have the full `zepto-ai-fullstack` directory on your local machine.

### 2. Configure Environment Variables
In the root directory of the project (`zepto-ai-fullstack/`), create a file named exactly `.env` and add your database configuration:

```env
MONGO_URI=your_mongodb_cluster_connection_string
PORT=5000
```
> **Note:** If you are the original author, ensure you copy the `MONGO_URI` from your secure notes or the provided `.env` file into this directory.

### 3. Start the Backend Server

Open your terminal and navigate to the project root directory:

```bash
# Navigate to the root folder
cd path/to/zepto-ai-fullstack

# Install backend dependencies
npm install

# Start the Expres backend
node backened/server.js
```
*If successful, you will see `Server started on port 5000` and `MongoDB Connected ✅`.*

### 4. Start the Frontend User Interface

Leave the backend terminal running, and **open a new terminal window**:

```bash
# Navigate to the frontend directory
cd path/to/zepto-ai-fullstack/frontend

# Install frontend UI dependencies
npm install

# Launch the React Application
npm start
```
*This will automatically launch the UI in your web browser at `http://localhost:3000`.*

---

## 📝 Folder Structure

```text
📁 zepto-ai-fullstack
│   .env                  # Private Environment config
│   package.json          # Backend Dependencies
│   README.md             # Project Documentation
│
└─── 📁 backened          # Node.js + Express Backend Server
│       server.js         # API Endpoints (CRUD) and Database config
│
└─── 📁 frontend          # React Frontend UI
        package.json      # Frontend Dependencies
        └── 📁 src
                 App.js       # Main React logic and Axios Calls
                 index.css    # Premium Glassmorphism styling rules
```
