# 📊 Big Data Sales & Inventory Management System

A full-stack web application designed to handle large datasets (1M+ records) for sales tracking and inventory management. The system features a dual interface: a comprehensive **Admin Dashboard** for data analysis and a **Customer Storefront** for seamless purchasing.
(The project is currently in the development phase. Several features have been implemented with default/placeholder data for testing purposes, including dynamic product images (via API), a functional 'Buy' button for stock management, and an automated inventory tracking system.)


## 🚀 Features

### Admin Side:
* **Real-time Analytics**: Dashboard showing monthly profits, top-selling products, and best clients.
* **Product Management**: Full CRUD operations (Create, Read, Update, Delete) for inventory.
* **Large Data Handling**: Optimized to display and paginate through millions of sales records.
* **Search & Filter**: Advanced filtering by dates and searching by product names.

### Customer Side:
* **Interactive Shop**: A modern grid-view of products with real-time stock status.
* **Instant Purchase**: Automated stock reduction upon successful orders.
* **Out-of-Stock Protection**: Automatically hides or disables products with zero quantity.

---

## 🛠️ Tech Stack

* **Frontend**: HTML5, CSS3 (Bootstrap 5), JavaScript (Vanilla).
* **Backend**: Node.js, Express.js.
* **Database**: PostgreSQL.
* **Data Source**: 1 Million+ records CSV migration.

---

## ⚙️ Installation & Setup

### 1. Prerequisites
* [Node.js](https://nodejs.org/) installed.
* [PostgreSQL](https://www.postgresql.org/) installed and running.

### 2. Database Setup
1. Create a new database in PostgreSQL named `store_db`.
2. Import the database schema and data using the provided backup file:
   ```bash
   psql -U postgres store_db < database/database_backup.sql