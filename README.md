# Universidad de Dagupan (UDD) - Library Reservation System

A beautiful, professional, full-stack Academic Library Reservation Portal built for the **Software Development 2 (SD2)** course in the **College of Computer Engineering** at **Universidad de Dagupan (UDD)**.

---

## 🎓 Academic Context
* **Course Subject:** Software Development 2 (CPENG-SD2)
* **Degree Program:** College of Computer Engineering
* **Institution:** Universidad de Dagupan (UDD)
* **System Specification:** Local python-driven desktop portal using SQLite and Django

---

## 🛠️ Technology Stack
To strictly align with course constraints, this project uses:
* **Backend Framework:** Python 3, Django framework, RESTful API (JSON protocol)
* **Database Layer:** SQLite 3, Django Object-Relational Mapper (ORM)
* **Frontend Delivery:** Django static/template engine serving pre-compiled web portal

*100% Python-driven stack. No Node.js, Express, PHP, Laravel, Firebase, Supabase, MongoDB, PostgreSQL, MySQL, Next.js, or Prisma required.*

---

## 🌟 Core Features

### 🔐 Multi-Role Authentication
* **Librarian / Admin Access:** Special system desk to manage books, approve borrow tickets, and inspect students.
* **Student Access:** Personal portal to search books, request pickup reservations, and track borrow logs.

### 📚 Book Catalog Shelf
* Live search by Title, Author, or ISBN.
* Category filtering matching UDD Computer Engineering curriculum domains.
* Automatic real-time tracking of book stock availability.

### 🎫 Interactive Reservations
* Date & pickup hour-slot selection.
* Real-time validation preventing over-booking.
* Automated unique booking ticket numbers (e.g., `UDD-RES-XXXXX`).
* Beautiful, printable formal reservation receipt card with layout styling.

### 📅 Borrower Ledger & History
* Historic borrow records list.
* Real-time overdue and fine-penalty counter calculations.

### 🛡️ Librarian Circulation Controls (Admin Panel)
* **Register Book:** Form to insert new book volumes with category selection.
* **Edit/Delete Book:** Fully functional database CRUD operations.
* **Circulation Ticket Workflows:**
  * Transition reservations from `Pending` ➔ `Approved` ➔ `Ready for Pickup` ➔ `Borrowed` ➔ `Returned`.
  * Returns automatically update the shelf stock counts in the SQLite database and log fine stats.
* **Student Directory:** View registered students and accounts.

---

## 🚀 How to Run Locally

### Run the Full-Stack Python App
Navigate to the root directory of the repository and run:
```bash
python app.py
```
*This single command automatically runs database migrations, seeds initial data, and starts the Django server serving both the web application interface and REST API on **`http://127.0.0.1:5000`**.*

---

## 🔑 Seeding / Login Credentials
The system comes pre-seeded with the following credentials for testing:

### 👤 Librarian Account (Admin Access)
* **Student/ID Number:** `admin` *(or `2026-0000`)*
* **Password:** `admin123`

### 🎓 Student Accounts
* **Student/ID Number:** `23-0214-418` *(or `2026-1001`)*
* **Password:** `password123`
