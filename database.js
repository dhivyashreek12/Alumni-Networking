const sqlite3 = require("sqlite3").verbose();


// =====================================================
// DATABASE CONNECTION
// =====================================================

const db = new sqlite3.Database("./alumni.db", (err) => {

    if (err) {

        console.log(
            "❌ Database Error:",
            err.message
        );

    } else {

        console.log(
            "✅ SQLite Database Connected"
        );

    }

});


// =====================================================
// USERS TABLE
// =====================================================

db.run(`

    CREATE TABLE IF NOT EXISTS users(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        name TEXT NOT NULL,

        email TEXT UNIQUE NOT NULL,

        password TEXT NOT NULL,

        role TEXT NOT NULL

    )

`, (err) => {

    if (err) {

        console.log(
            "❌ Users Table Error:",
            err.message
        );

    } else {

        console.log(
            "✅ Users Table Ready"
        );

    }

});


// =====================================================
// PROFILES TABLE
// =====================================================

db.run(`

    CREATE TABLE IF NOT EXISTS profiles(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        name TEXT,

        email TEXT,

        department TEXT,

        skills TEXT,

        about TEXT

    )

`, (err) => {

    if (err) {

        console.log(
            "❌ Profiles Table Error:",
            err.message
        );

    } else {

        console.log(
            "✅ Profiles Table Ready"
        );

    }

});


// =====================================================
// JOBS TABLE
// =====================================================

db.run(`

    CREATE TABLE IF NOT EXISTS jobs(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        company TEXT,

        role TEXT,

        location TEXT,

        salary TEXT

    )

`, (err) => {

    if (err) {

        console.log(
            "❌ Jobs Table Error:",
            err.message
        );

    } else {

        console.log(
            "✅ Jobs Table Ready"
        );

    }

});


// =====================================================
// MENTORS TABLE
// =====================================================

db.run(`

    CREATE TABLE IF NOT EXISTS mentors(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        name TEXT,

        company TEXT,

        role TEXT,

        experience TEXT

    )

`, (err) => {

    if (err) {

        console.log(
            "❌ Mentors Table Error:",
            err.message
        );

    } else {

        console.log(
            "✅ Mentors Table Ready"
        );

    }

});


// =====================================================
// MENTORSHIP TABLE
// =====================================================

db.run(`

    CREATE TABLE IF NOT EXISTS mentorship(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        mentor TEXT,

        student TEXT

    )

`, (err) => {

    if (err) {

        console.log(
            "❌ Mentorship Table Error:",
            err.message
        );

    } else {

        console.log(
            "✅ Mentorship Table Ready"
        );

    }

});


// =====================================================
// EVENTS TABLE
// =====================================================

db.run(`

    CREATE TABLE IF NOT EXISTS events(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        title TEXT NOT NULL,

        date TEXT NOT NULL,

        venue TEXT NOT NULL

    )

`, (err) => {

    if (err) {

        console.log(
            "❌ Events Table Error:",
            err.message
        );

    } else {

        console.log(
            "✅ Events Table Ready"
        );

    }

});


// =====================================================
// EVENT REGISTRATIONS TABLE
// =====================================================

db.run(`

    CREATE TABLE IF NOT EXISTS event_registrations(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        event_id INTEGER NOT NULL,

        event_title TEXT NOT NULL,

        name TEXT NOT NULL,

        email TEXT NOT NULL,

        phone TEXT,

        department TEXT,

        registered_at TEXT NOT NULL,

        FOREIGN KEY(event_id)
        REFERENCES events(id)

    )

`, (err) => {

    if (err) {

        console.log(
            "❌ Event Registrations Table Error:",
            err.message
        );

    } else {

        console.log(
            "✅ Event Registrations Table Ready"
        );

    }

});


// =====================================================
// MESSAGES TABLE
// =====================================================

db.run(`

    CREATE TABLE IF NOT EXISTS messages(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        sender TEXT,

        receiver TEXT,

        message TEXT,

        time TEXT

    )

`, (err) => {

    if (err) {

        console.log(
            "❌ Messages Table Error:",
            err.message
        );

    } else {

        console.log(
            "✅ Messages Table Ready"
        );

    }

});


// =====================================================
// CREATE ADMIN
// =====================================================

db.run(`

    INSERT OR IGNORE INTO users

    (name, email, password, role)

    VALUES (?, ?, ?, ?)

`, [

    "Admin",

    "admin@gmail.com",

    "admin123",

    "Admin"

], function(err) {

    if (err) {

        console.log(
            "❌ Admin Creation Error:",
            err.message
        );

    } else {

        console.log(
            "✅ Admin User Ready"
        );

    }

});


// =====================================================
// SAMPLE EVENTS
// =====================================================

db.run(`

    INSERT OR IGNORE INTO events
    (id, title, date, venue)

    VALUES
    (?, ?, ?, ?)

`, [

    1,
    "Alumni Meet 2026",
    "15 September 2026",
    "KRCE Auditorium"

], (err) => {

    if (err) {

        console.log(
            "Sample Event Error:",
            err.message
        );

    }

});


// =====================================================
// SHOW USERS
// =====================================================

db.all(

    "SELECT * FROM users",

    [],

    (err, rows) => {

        if (err) {

            console.log(
                "❌ Unable to fetch users:",
                err.message
            );

        } else {

            console.log(
                "👥 Users:",
                rows
            );

        }

    }

);


// =====================================================
// EXPORT DATABASE
// =====================================================

module.exports = db;