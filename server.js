// =====================================================
// ALUMNI NETWORKING PORTAL - BACKEND SERVER
// =====================================================

require("dotenv").config();

const express = require("express");
const path = require("path");
const https = require("https");

const db = require("./database");

const app = express();
const PORT = 3000;

// =====================================================
// MIDDLEWARE
// =====================================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, "public")));

// =====================================================
// HOME ROUTE
// =====================================================

app.get("/", (req, res) => {
    res.redirect("/login.html");
});

// =====================================================
// REGISTER USER
// =====================================================

app.post("/register", (req, res) => {

    const {
        name,
        email,
        password,
        role
    } = req.body;

    if (!name || !email || !password || !role) {

        return res.json({
            success: false,
            message: "Please fill all fields."
        });
    }

    const sql = `
        INSERT INTO users
        (name, email, password, role)
        VALUES (?, ?, ?, ?)
    `;

    db.run(
        sql,
        [name, email, password, role],
        function (err) {

            if (err) {

                console.log(
                    "Register Error:",
                    err.message
                );

                return res.json({
                    success: false,
                    message: "User already exists."
                });
            }

            res.json({
                success: true,
                message: "Registration successful.",
                userId: this.lastID
            });
        }
    );
});

// =====================================================
// LOGIN
// =====================================================

app.post("/login", (req, res) => {

    const {
        email,
        password
    } = req.body;

    if (!email || !password) {

        return res.json({
            success: false,
            message: "Email and password are required."
        });
    }

    const sql = `
        SELECT *
        FROM users
        WHERE email = ?
        AND password = ?
    `;

    db.get(
        sql,
        [email, password],
        (err, row) => {

            if (err) {

                console.log(
                    "Login Error:",
                    err.message
                );

                return res.json({
                    success: false,
                    message: "Database error."
                });
            }

            if (!row) {

                return res.json({
                    success: false,
                    message: "Invalid email or password."
                });
            }

            res.json({
                success: true,
                message: "Login successful.",
                user: row
            });
        }
    );
});

// =====================================================
// SAVE PROFILE
// =====================================================

app.post("/profile", (req, res) => {

    const {
        name,
        email,
        department,
        skills,
        about
    } = req.body;

    if (!name || !email) {

        return res.json({
            success: false,
            message: "Name and email are required."
        });
    }

    const sql = `
        INSERT INTO profiles
        (
            name,
            email,
            department,
            skills,
            about
        )
        VALUES (?, ?, ?, ?, ?)
    `;

    db.run(
        sql,
        [
            name,
            email,
            department || "",
            skills || "",
            about || ""
        ],
        function (err) {

            if (err) {

                console.log(
                    "Profile Error:",
                    err.message
                );

                return res.json({
                    success: false,
                    message: "Profile save failed."
                });
            }

            res.json({
                success: true,
                message: "Profile saved successfully.",
                profileId: this.lastID
            });
        }
    );
});

// =====================================================
// GET JOBS
// ID ORDER: 1, 2, 3, 4...
// =====================================================

app.get("/jobs", (req, res) => {

    db.all(
        "SELECT * FROM jobs ORDER BY id ASC",
        [],
        (err, rows) => {

            if (err) {

                console.log(
                    "Jobs Error:",
                    err.message
                );

                return res.json({
                    success: false,
                    message: "Database error."
                });
            }

            res.json(rows);
        }
    );
});

// =====================================================
// ADD JOB - ADMIN
// =====================================================

app.post("/jobs", (req, res) => {

    const {
        company,
        role,
        location,
        salary
    } = req.body;

    if (!company || !role) {

        return res.json({
            success: false,
            message: "Company and role are required."
        });
    }

    const sql = `
        INSERT INTO jobs
        (
            company,
            role,
            location,
            salary
        )
        VALUES (?, ?, ?, ?)
    `;

    db.run(
        sql,
        [
            company,
            role,
            location || "",
            salary || ""
        ],
        function (err) {

            if (err) {

                return res.json({
                    success: false,
                    message: err.message
                });
            }

            res.json({
                success: true,
                message: "Job added successfully.",
                jobId: this.lastID
            });
        }
    );
});

// =====================================================
// GET MENTORS
// ID ORDER: 1, 2, 3, 4...
// =====================================================

app.get("/mentors", (req, res) => {

    db.all(
        "SELECT * FROM mentors ORDER BY id ASC",
        [],
        (err, rows) => {

            if (err) {

                console.log(
                    "Mentors Error:",
                    err.message
                );

                return res.status(500).json({
                    success: false,
                    message: err.message
                });
            }

            res.json(rows);
        }
    );
});

// =====================================================
// ADD MENTOR - ADMIN
// =====================================================

app.post("/mentors", (req, res) => {

    const {
        name,
        company,
        role,
        experience
    } = req.body;

    if (!name || !company || !role) {

        return res.json({
            success: false,
            message: "Name, company and role are required."
        });
    }

    const sql = `
        INSERT INTO mentors
        (
            name,
            company,
            role,
            experience
        )
        VALUES (?, ?, ?, ?)
    `;

    db.run(
        sql,
        [
            name,
            company,
            role,
            experience || ""
        ],
        function (err) {

            if (err) {

                return res.json({
                    success: false,
                    message: err.message
                });
            }

            res.json({
                success: true,
                message: "Mentor added successfully.",
                mentorId: this.lastID
            });
        }
    );
});

// =====================================================
// SEND MENTORSHIP REQUEST
// =====================================================

app.post("/mentor", (req, res) => {

    const {
        mentor,
        student
    } = req.body;

    if (!mentor || !student) {

        return res.json({
            success: false,
            message: "Mentor and student are required."
        });
    }

    const checkSql = `
        SELECT *
        FROM mentorship
        WHERE mentor = ?
        AND student = ?
    `;

    db.get(
        checkSql,
        [mentor, student],
        (err, existing) => {

            if (err) {

                return res.status(500).json({
                    success: false,
                    message: err.message
                });
            }

            if (existing) {

                return res.json({
                    success: false,
                    message: "Mentorship request already exists."
                });
            }

            const sql = `
                INSERT INTO mentorship
                (mentor, student)
                VALUES (?, ?)
            `;

            db.run(
                sql,
                [mentor, student],
                function (err) {

                    if (err) {

                        console.log(
                            "Mentorship Error:",
                            err.message
                        );

                        return res.status(500).json({
                            success: false,
                            message: err.message
                        });
                    }

                    res.json({
                        success: true,
                        message:
                            "Mentorship request sent successfully.",
                        requestId: this.lastID
                    });
                }
            );
        }
    );
});

// =====================================================
// GET EVENTS
// ID ORDER: 1, 2, 3, 4...
// =====================================================

app.get("/events", (req, res) => {

    db.all(
        `
        SELECT *
        FROM events
        ORDER BY id ASC
        `,
        [],
        (err, rows) => {

            if (err) {

                console.log(
                    "Events Error:",
                    err.message
                );

                return res.status(500).json({
                    success: false,
                    message: "Database error."
                });
            }

            res.json(rows);
        }
    );
});

// =====================================================
// GET SINGLE EVENT
// =====================================================

app.get("/events/:id", (req, res) => {

    const eventId = req.params.id;

    db.get(
        `
        SELECT *
        FROM events
        WHERE id = ?
        `,
        [eventId],
        (err, row) => {

            if (err) {

                return res.status(500).json({
                    success: false,
                    message: err.message
                });
            }

            if (!row) {

                return res.status(404).json({
                    success: false,
                    message: "Event not found."
                });
            }

            res.json({
                success: true,
                event: row
            });
        }
    );
});

// =====================================================
// CREATE EVENT - ADMIN
// =====================================================

app.post("/events", (req, res) => {

    const {
        title,
        date,
        venue
    } = req.body;

    if (!title || !date || !venue) {

        return res.json({
            success: false,
            message: "Title, date and venue are required."
        });
    }

    const sql = `
        INSERT INTO events
        (
            title,
            date,
            venue
        )
        VALUES (?, ?, ?)
    `;

    db.run(
        sql,
        [
            title,
            date,
            venue
        ],
        function (err) {

            if (err) {

                console.log(
                    "Create Event Error:",
                    err.message
                );

                return res.status(500).json({
                    success: false,
                    message: err.message
                });
            }

            res.json({
                success: true,
                message: "Event created successfully.",
                eventId: this.lastID
            });
        }
    );
});

// =====================================================
// UPDATE EVENT - ADMIN
// =====================================================

app.put("/events/:id", (req, res) => {

    const eventId = req.params.id;

    const {
        title,
        date,
        venue
    } = req.body;

    if (!title || !date || !venue) {

        return res.json({
            success: false,
            message: "Title, date and venue are required."
        });
    }

    const sql = `
        UPDATE events
        SET
            title = ?,
            date = ?,
            venue = ?
        WHERE id = ?
    `;

    db.run(
        sql,
        [
            title,
            date,
            venue,
            eventId
        ],
        function (err) {

            if (err) {

                console.log(
                    "Update Event Error:",
                    err.message
                );

                return res.status(500).json({
                    success: false,
                    message: err.message
                });
            }

            if (this.changes === 0) {

                return res.status(404).json({
                    success: false,
                    message: "Event not found."
                });
            }

            res.json({
                success: true,
                message: "Event updated successfully."
            });
        }
    );
});

// =====================================================
// DELETE EVENT - ADMIN
// =====================================================

app.delete("/events/:id", (req, res) => {

    const eventId = req.params.id;

    db.run(
        `
        DELETE FROM events
        WHERE id = ?
        `,
        [eventId],
        function (err) {

            if (err) {

                console.log(
                    "Delete Event Error:",
                    err.message
                );

                return res.status(500).json({
                    success: false,
                    message: err.message
                });
            }

            if (this.changes === 0) {

                return res.status(404).json({
                    success: false,
                    message: "Event not found."
                });
            }

            // Delete registrations belonging to event
            db.run(
                `
                DELETE FROM event_registrations
                WHERE event_id = ?
                `,
                [eventId],
                () => {

                    res.json({
                        success: true,
                        message: "Event deleted successfully."
                    });

                }
            );
        }
    );
});

// =====================================================
// REGISTER FOR EVENT
// =====================================================

app.post("/events/register", (req, res) => {

    const {
        event_id,
        name,
        email
    } = req.body;

    if (!event_id || !name || !email) {

        return res.json({
            success: false,
            message:
                "Event, name and email are required."
        });
    }

    // CHECK EVENT
    db.get(
        `
        SELECT *
        FROM events
        WHERE id = ?
        `,
        [event_id],
        (err, event) => {

            if (err) {

                return res.status(500).json({
                    success: false,
                    message: err.message
                });
            }

            if (!event) {

                return res.status(404).json({
                    success: false,
                    message: "Event not found."
                });
            }

            // CHECK DUPLICATE REGISTRATION
            db.get(
                `
                SELECT *
                FROM event_registrations
                WHERE event_id = ?
                AND email = ?
                `,
                [event_id, email],
                (err, existing) => {

                    if (err) {

                        return res.status(500).json({
                            success: false,
                            message: err.message
                        });
                    }

                    if (existing) {

                        return res.json({
                            success: false,
                            message:
                                "You are already registered for this event."
                        });
                    }

                    // INSERT REGISTRATION
                    const sql = `
                        INSERT INTO event_registrations
                        (
                            event_id,
                            name,
                            email
                        )
                        VALUES (?, ?, ?)
                    `;

                    db.run(
                        sql,
                        [
                            event_id,
                            name,
                            email
                        ],
                        function (err) {

                            if (err) {

                                console.log(
                                    "Event Registration Error:",
                                    err.message
                                );

                                return res.status(500).json({
                                    success: false,
                                    message: err.message
                                });
                            }

                            res.json({
                                success: true,
                                message:
                                    "Successfully registered for the event.",
                                registrationId:
                                    this.lastID
                            });
                        }
                    );
                }
            );
        }
    );
});

// =====================================================
// GET EVENT REGISTRATIONS - ADMIN
// ID ORDER: 1, 2, 3, 4...
// =====================================================

app.get("/event-registrations", (req, res) => {

    const sql = `
        SELECT
            event_registrations.id,
            event_registrations.event_id,
            event_registrations.name,
            event_registrations.email,
            event_registrations.registered_at,
            events.title AS event_title,
            events.date AS event_date,
            events.venue AS event_venue

        FROM event_registrations

        LEFT JOIN events
        ON event_registrations.event_id = events.id

        ORDER BY event_registrations.id ASC
    `;

    db.all(
        sql,
        [],
        (err, rows) => {

            if (err) {

                console.log(
                    "Event Registrations Error:",
                    err.message
                );

                return res.status(500).json({
                    success: false,
                    message: err.message
                });
            }

            res.json(rows);
        }
    );
});

// =====================================================
// GET REGISTRATIONS FOR ONE EVENT
// ID ORDER: 1, 2, 3, 4...
// =====================================================

app.get(
    "/events/:id/registrations",
    (req, res) => {

        const eventId = req.params.id;

        const sql = `
            SELECT *
            FROM event_registrations
            WHERE event_id = ?
            ORDER BY id ASC
        `;

        db.all(
            sql,
            [eventId],
            (err, rows) => {

                if (err) {

                    return res.status(500).json({
                        success: false,
                        message: err.message
                    });
                }

                res.json({
                    success: true,
                    registrations: rows
                });
            }
        );
    }
);

// =====================================================
// LOCAL AI RESPONSE ENGINE
// =====================================================

function getLocalAIResponse(
    message,
    conversation = []
) {

    const text = message
        .toLowerCase()
        .trim();

    // =================================================
    // GREETINGS
    // =================================================

    if (
        text === "hi" ||
        text === "hello" ||
        text === "hey"
    ) {

        return `Hello! 👋

I am your Alumni Portal AI Assistant.

I can help you with:

• Programming
• Java
• Python
• C / C++
• JavaScript
• HTML / CSS
• React
• Node.js
• SQL / DBMS
• Artificial Intelligence
• Machine Learning
• Careers
• Resumes
• Interviews
• College Projects
• Alumni Portal features

What would you like to learn today?`;
    }

    // =================================================
    // HOW ARE YOU
    // =================================================

    if (text.includes("how are you")) {

        return `I am doing great! 🤖

I am ready to help you with programming, careers, projects, interviews and technology.

Ask me any question!`;
    }

    // =================================================
    // JAVA
    // =================================================

    if (
        text.includes("what is java") ||
        (
            text.includes("java") &&
            (
                text.includes("what") ||
                text.includes("explain")
            )
        )
    ) {

        return `Java is a high-level, object-oriented programming language.

Java is widely used for:

• Web applications
• Android applications
• Desktop applications
• Enterprise software
• Backend development
• Cloud applications

One of Java's main advantages is platform independence.

Java source code is compiled into bytecode, which can run on the Java Virtual Machine (JVM).

Example:

public class Main {

    public static void main(String[] args) {

        System.out.println("Hello World");

    }
}

In simple words:

Java allows developers to write code once and run it on different platforms using the JVM.`;
    }

    // =================================================
    // INHERITANCE
    // =================================================

    if (text.includes("inheritance")) {

        return `Inheritance is an Object-Oriented Programming concept where one class acquires the properties and methods of another class.

The existing class is called the parent class or superclass.

The new class is called the child class or subclass.

Example:

class Animal {

    void eat() {

        System.out.println("Eating");

    }

}

class Dog extends Animal {

    void bark() {

        System.out.println("Barking");

    }

}

Here, Dog inherits the eat() method from Animal.

Main benefits:

• Code reusability
• Reduced duplicate code
• Better maintainability
• Class relationships`;
    }

    // =================================================
    // POLYMORPHISM
    // =================================================

    if (text.includes("polymorphism")) {

        return `Polymorphism means "many forms".

In Java, polymorphism allows the same method or interface to behave differently depending on the object.

Two major types:

1. Compile-time polymorphism
   • Method overloading

2. Runtime polymorphism
   • Method overriding

Example:

class Animal {

    void sound() {

        System.out.println("Animal sound");

    }
}

class Dog extends Animal {

    @Override
    void sound() {

        System.out.println("Dog barks");

    }
}

The same sound() method behaves differently for different objects.`;
    }

    // =================================================
    // ENCAPSULATION
    // =================================================

    if (text.includes("encapsulation")) {

        return `Encapsulation is an Object-Oriented Programming concept that combines data and methods inside a class and protects the data from direct access.

In Java, encapsulation is commonly achieved using private variables and public getter and setter methods.

Example:

class Student {

    private String name;

    public void setName(String name) {

        this.name = name;

    }

    public String getName() {

        return name;

    }

}

Benefits:

• Data security
• Controlled access
• Better maintainability
• Better code organization`;
    }

    // =================================================
    // ABSTRACTION
    // =================================================

    if (text.includes("abstraction")) {

        return `Abstraction means hiding implementation details and showing only the essential features.

Java supports abstraction using:

• Abstract classes
• Interfaces

Example:

abstract class Animal {

    abstract void sound();

}

A user knows what the method does without needing to know its internal implementation.

For example, when using an ATM, you know how to withdraw money, but you do not need to know the internal banking process.`;
    }

    // =================================================
    // OOP
    // =================================================

    if (
        text.includes("what is oop") ||
        text.includes("object oriented programming")
    ) {

        return `Object-Oriented Programming (OOP) is a programming approach based on objects and classes.

The four main OOP concepts are:

1. Encapsulation
2. Inheritance
3. Polymorphism
4. Abstraction

Languages that support OOP include:

• Java
• C++
• Python
• C#
• JavaScript

OOP helps developers create reusable, organized and maintainable software.`;
    }

    // =================================================
    // PYTHON
    // =================================================

    if (text.includes("python")) {

        return `Python is a high-level, interpreted programming language known for its simple and readable syntax.

Python is commonly used for:

• Web development
• Data Science
• Artificial Intelligence
• Machine Learning
• Automation
• Scripting

Example:

name = "Student"

print("Hello", name)

Python is popular because it is easy to learn and has a large collection of libraries.`;
    }

    // =================================================
    // C
    // =================================================

    if (
        text === "c" ||
        text.includes("what is c programming") ||
        text.includes("c programming")
    ) {

        return `C is a general-purpose procedural programming language.

It is widely used for:

• Operating systems
• Embedded systems
• System programming
• Microcontrollers
• Hardware-related applications

Example:

#include <stdio.h>

int main() {

    printf("Hello World");

    return 0;
}

C is useful for understanding memory, pointers and low-level programming.`;
    }

    // =================================================
    // C++
    // =================================================

    if (
        text.includes("c++") ||
        text.includes("cpp")
    ) {

        return `C++ is a general-purpose programming language that supports procedural and object-oriented programming.

Important features:

• Classes and objects
• Inheritance
• Polymorphism
• Templates
• STL
• Memory management

Example:

#include <iostream>

using namespace std;

int main() {

    cout << "Hello World";

    return 0;
}`;
    }

    // =================================================
    // JAVASCRIPT
    // =================================================

    if (
        text.includes("javascript") ||
        text.includes("what is js")
    ) {

        return `JavaScript is a programming language mainly used to make web pages interactive.

It is commonly used with:

• HTML
• CSS
• React
• Node.js
• Express.js

Example:

let name = "Student";

console.log("Hello " + name);

JavaScript can run inside browsers and also on servers using Node.js.`;
    }

    // =================================================
    // HTML
    // =================================================

    if (
        text.includes("html") ||
        text.includes("what is html")
    ) {

        return `HTML stands for HyperText Markup Language.

HTML is used to create the structure of web pages.

Common HTML elements include:

• <h1> for headings
• <p> for paragraphs
• <img> for images
• <a> for links
• <form> for forms
• <button> for buttons

HTML provides the structure of a webpage.

CSS controls appearance.

JavaScript controls behavior.`;
    }

    // =================================================
    // CSS
    // =================================================

    if (
        text.includes("css") ||
        text.includes("what is css")
    ) {

        return `CSS stands for Cascading Style Sheets.

CSS is used to control the visual appearance of web pages.

CSS can control:

• Colors
• Fonts
• Spacing
• Layout
• Animations
• Responsive design

Example:

body {

    background: blue;

    color: white;

}

HTML provides structure and CSS provides design.`;
    }

    // =================================================
    // REACT
    // =================================================

    if (
        text.includes("react") ||
        text.includes("what is react")
    ) {

        return `React is a JavaScript library used for building user interfaces.

Important React concepts include:

• Components
• Props
• State
• Hooks
• Events
• Conditional rendering
• Routing

React applications are built using reusable components.

Example:

function Welcome() {

    return <h1>Hello World</h1>;

}

React is commonly used for modern single-page applications.`;
    }

    // =================================================
    // NODE.JS
    // =================================================

    if (
        text.includes("node.js") ||
        text.includes("nodejs") ||
        text.includes("what is node")
    ) {

        return `Node.js is a JavaScript runtime environment that allows JavaScript to run outside a web browser.

It is commonly used for backend development.

Node.js is useful for:

• REST APIs
• Web servers
• Real-time applications
• Backend services

Node.js is commonly combined with Express.js for backend development.`;
    }

    // =================================================
    // SQL
    // =================================================

    if (
        text.includes("sql") ||
        text.includes("database")
    ) {

        return `SQL stands for Structured Query Language.

SQL is used to communicate with relational databases.

Common SQL operations include:

• SELECT
• INSERT
• UPDATE
• DELETE
• CREATE
• ALTER
• DROP

Example:

SELECT * FROM students;

Popular relational databases include:

• MySQL
• SQLite
• PostgreSQL
• Oracle
• SQL Server`;
    }

    // =================================================
    // AI
    // =================================================

    if (
        text.includes("artificial intelligence") ||
        text === "what is ai" ||
        text.includes("what is ai")
    ) {

        return `Artificial Intelligence (AI) is a field of computer science that focuses on creating systems that can perform tasks that normally require human intelligence.

AI can be used for:

• Natural Language Processing
• Computer Vision
• Speech Recognition
• Recommendation Systems
• Robotics
• Predictive Analytics

Examples include:

• AI chatbots
• Voice assistants
• Recommendation systems
• Image recognition systems`;
    }

    // =================================================
    // MACHINE LEARNING
    // =================================================

    if (
        text.includes("machine learning") ||
        text.includes("what is ml")
    ) {

        return `Machine Learning is a branch of Artificial Intelligence where computers learn patterns from data and use those patterns to make predictions or decisions.

Major types include:

1. Supervised Learning
2. Unsupervised Learning
3. Reinforcement Learning

Examples:

• Spam detection
• Recommendation systems
• Fraud detection
• Image classification
• Predictive analytics`;
    }

    // =================================================
    // DBMS
    // =================================================

    if (
        text.includes("dbms") ||
        text.includes("what is dbms")
    ) {

        return `DBMS stands for Database Management System.

A DBMS is software used to create, store, manage and retrieve data from databases.

Examples:

• MySQL
• Oracle
• PostgreSQL
• SQL Server
• SQLite

Main advantages:

• Data security
• Data consistency
• Data organization
• Backup and recovery
• Multiple-user access`;
    }

    // =================================================
    // RESUME
    // =================================================

    if (
        text.includes("resume") ||
        text.includes("cv")
    ) {

        return `A good resume should be clear, concise and focused on your skills and achievements.

Recommended sections:

1. Name and contact details
2. Career objective or summary
3. Education
4. Technical skills
5. Projects
6. Internship or experience
7. Certifications
8. Achievements

For a fresher, projects and technical skills are especially important.

Keep your resume concise and preferably within one or two pages.`;
    }

    // =================================================
    // INTERVIEW
    // =================================================

    if (text.includes("interview")) {

        return `For technical interviews, prepare these areas:

1. Programming fundamentals
2. Data Structures and Algorithms
3. Object-Oriented Programming
4. DBMS and SQL
5. Operating Systems
6. Computer Networks
7. Academic projects
8. Behavioral questions

For project questions, prepare to explain:

• Problem statement
• Technologies used
• Your contribution
• Challenges
• Solution
• Final result`;
    }

    // =================================================
    // CAREER
    // =================================================

    if (
        text.includes("career") ||
        text.includes("job")
    ) {

        return `For a Computer Science student, a strong career preparation plan can be:

1. Choose one primary programming language.
2. Learn Data Structures and Algorithms.
3. Build 2–3 practical projects.
4. Learn Git and GitHub.
5. Understand SQL and DBMS.
6. Practice technical interviews.
7. Create a strong resume.
8. Apply for internships.
9. Improve communication skills.
10. Practice coding regularly.

Consistency is more important than trying to learn everything at once.`;
    }

    // =================================================
    // PROJECT IDEAS
    // =================================================

    if (
        text.includes("project idea") ||
        text.includes("project ideas")
    ) {

        return `Here are some useful Computer Science project ideas:

1. Alumni Networking Portal
2. College ERP System
3. AI Resume Analyzer
4. Smart Attendance System
5. Job Recommendation System
6. Online Mentorship Platform
7. Student Performance Prediction
8. Lost and Found Portal
9. AI Chatbot
10. Smart Event Management System

For a college project, choose a problem with a clear real-world use case and demonstrate both frontend and backend functionality.`;
    }

    // =================================================
    // THANK YOU
    // =================================================

    if (
        text.includes("thank you") ||
        text === "thanks"
    ) {

        return "You're welcome! 😊 Feel free to ask me another question.";
    }

    // =================================================
    // GOODBYE
    // =================================================

    if (
        text === "bye" ||
        text === "goodbye"
    ) {

        return "Goodbye! 👋 Have a great day and keep learning!";
    }

    // =================================================
    // DEFAULT
    // =================================================

    return `I can help you with many topics.

Try asking:

• What is Java?
• What is inheritance?
• Explain polymorphism
• What is Python?
• What is React?
• What is SQL?
• What is DBMS?
• What is Artificial Intelligence?
• Explain Machine Learning
• Give me interview tips
• How can I improve my resume?
• Give me CSE project ideas
• How should I prepare for placements?

Ask me your question and I will try to help.`;
}

// =====================================================
// AI ASSISTANT
// =====================================================

app.post("/ai-message", (req, res) => {

    const {
        message,
        conversation
    } = req.body;

    if (
        !message ||
        message.trim() === ""
    ) {

        return res.json({
            success: false,
            message: "Message cannot be empty."
        });
    }

    const apiKey =
        process.env.OPENAI_API_KEY;

    // =================================================
    // OPENAI API
    // =================================================

    if (apiKey) {

        const messages = [

            {
                role: "system",

                content: `
You are a professional AI assistant for an Alumni Networking Portal.

IMPORTANT LANGUAGE RULES:

1. Always respond in English.
2. Never respond in Tamil.
3. Never respond in Tanglish.
4. Never mix Tamil words with English.
5. If the user asks in Tamil or Tanglish, understand the question and answer completely in English.
6. Answer general questions naturally.
7. Do not restrict answers only to alumni-related topics.
8. Maintain conversation context.
9. Give accurate and useful explanations.
10. Use examples when helpful.
11. For programming questions, provide code when appropriate.
12. Do not mention API keys, credits or internal configuration unless specifically asked.

You can answer questions about:

Programming,
Java,
Python,
C,
C++,
JavaScript,
HTML,
CSS,
React,
Node.js,
SQL,
DBMS,
Artificial Intelligence,
Machine Learning,
Data Science,
Software Development,
Career,
Resume,
Interview Preparation,
College Projects,
Education,
Technology,
Networking,
Mentorship,
Alumni Portal,
Events,
and general knowledge.

Always answer in clear professional English.
`
            }

        ];

        if (Array.isArray(conversation)) {

            const previousMessages =
                conversation
                    .filter(item =>
                        item &&
                        (
                            item.role === "user" ||
                            item.role === "assistant"
                        ) &&
                        typeof item.content === "string"
                    )
                    .slice(-10);

            messages.push(
                ...previousMessages
            );
        }

        messages.push({
            role: "user",
            content: message
        });

        const requestData =
            JSON.stringify({

                model: "gpt-4o-mini",

                messages: messages,

                temperature: 0.7,

                max_tokens: 700

            });

        const options = {

            hostname:
                "api.openai.com",

            path:
                "/v1/chat/completions",

            method:
                "POST",

            headers: {

                "Content-Type":
                    "application/json",

                "Authorization":
                    `Bearer ${apiKey}`,

                "Content-Length":
                    Buffer.byteLength(requestData)

            }

        };

        const request =
            https.request(
                options,
                response => {

                    let data = "";

                    response.on(
                        "data",
                        chunk => {

                            data += chunk;

                        }
                    );

                    response.on(
                        "end",
                        () => {

                            try {

                                const result =
                                    JSON.parse(data);

                                if (
                                    response.statusCode >= 200 &&
                                    response.statusCode < 300
                                ) {

                                    const reply =
                                        result
                                            ?.choices?.[0]
                                            ?.message?.content;

                                    if (reply) {

                                        return res.json({

                                            success: true,

                                            reply:
                                                reply.trim(),

                                            source:
                                                "openai"

                                        });
                                    }
                                }

                                console.log(
                                    "OpenAI unavailable. Using local AI fallback."
                                );

                                return res.json({

                                    success: true,

                                    reply:
                                        getLocalAIResponse(
                                            message,
                                            conversation
                                        ),

                                    source:
                                        "local"

                                });

                            }
                            catch (error) {

                                console.log(
                                    "OpenAI response error:",
                                    error.message
                                );

                                return res.json({

                                    success: true,

                                    reply:
                                        getLocalAIResponse(
                                            message,
                                            conversation
                                        ),

                                    source:
                                        "local"

                                });
                            }

                        }
                    );

                }
            );

        request.on(
            "error",
            error => {

                console.log(
                    "OpenAI connection error:",
                    error.message
                );

                return res.json({

                    success: true,

                    reply:
                        getLocalAIResponse(
                            message,
                            conversation
                        ),

                    source:
                        "local"

                });

            }
        );

        request.write(requestData);

        request.end();

        return;
    }

    // =================================================
    // LOCAL AI FALLBACK
    // =================================================

    console.log(
        "OpenAI API key not available. Using local AI."
    );

    const reply =
        getLocalAIResponse(
            message,
            conversation
        );

    return res.json({

        success: true,

        reply: reply,

        source: "local"

    });

});

// =====================================================
// SEND MESSAGE
// =====================================================

app.post("/message", (req, res) => {

    const {
        sender,
        receiver,
        message
    } = req.body;

    if (
        !sender ||
        !receiver ||
        !message
    ) {

        return res.json({
            success: false,
            message: "All fields are required."
        });
    }

    const time =
        new Date().toLocaleString("en-IN");

    const sql = `
        INSERT INTO messages
        (
            sender,
            receiver,
            message,
            time
        )
        VALUES (?, ?, ?, ?)
    `;

    db.run(
        sql,
        [
            sender,
            receiver,
            message,
            time
        ],
        function (err) {

            if (err) {

                console.log(
                    "Message Error:",
                    err.message
                );

                return res.json({
                    success: false,
                    message: err.message
                });
            }

            res.json({
                success: true,
                message: "Message sent successfully.",
                messageId: this.lastID
            });
        }
    );
});

// =====================================================
// GET MESSAGES
// ID ORDER: 1, 2, 3, 4...
// =====================================================

app.get("/messages", (req, res) => {

    const sql = `
        SELECT *
        FROM messages
        ORDER BY id ASC
    `;

    db.all(
        sql,
        [],
        (err, rows) => {

            if (err) {

                return res.json({
                    success: false,
                    message: "Database error."
                });
            }

            res.json(rows);
        }
    );
});

// =====================================================
// ADMIN - GET USERS
// ID ORDER: 1, 2, 3, 4...
// =====================================================

app.get("/admin/users", (req, res) => {

    db.all(
        `
        SELECT *
        FROM users
        ORDER BY id ASC
        `,
        [],
        (err, rows) => {

            if (err) {

                console.log(
                    "Admin Users Error:",
                    err.message
                );

                return res.json({
                    success: false,
                    message: "Database error."
                });
            }

            res.json(rows);
        }
    );
});

// =====================================================
// ADMIN - GET PROFILES
// ID ORDER: 1, 2, 3, 4...
// =====================================================

app.get("/admin/profiles", (req, res) => {

    db.all(
        `
        SELECT *
        FROM profiles
        ORDER BY id ASC
        `,
        [],
        (err, rows) => {

            if (err) {

                return res.json({
                    success: false,
                    message: err.message
                });
            }

            res.json(rows);
        }
    );
});

// =====================================================
// ADMIN - GET MENTORSHIP REQUESTS
// ID ORDER: 1, 2, 3, 4...
// =====================================================

app.get("/admin/mentorship", (req, res) => {

    db.all(
        `
        SELECT *
        FROM mentorship
        ORDER BY id ASC
        `,
        [],
        (err, rows) => {

            if (err) {

                console.log(
                    "Admin Mentorship Error:",
                    err.message
                );

                return res.json({
                    success: false,
                    message: err.message
                });
            }

            res.json(rows);
        }
    );
});

// =====================================================
// ADMIN STATISTICS
// =====================================================

app.get("/admin/stats", (req, res) => {

    const stats = {};

    db.get(
        "SELECT COUNT(*) AS total FROM users",
        (err, users) => {

            if (err) {

                return res.json({
                    success: false,
                    message: err.message
                });
            }

            stats.users = users.total;

            db.get(
                "SELECT COUNT(*) AS total FROM jobs",
                (err, jobs) => {

                    if (err) {

                        return res.json({
                            success: false,
                            message: err.message
                        });
                    }

                    stats.jobs = jobs.total;

                    db.get(
                        "SELECT COUNT(*) AS total FROM events",
                        (err, events) => {

                            if (err) {

                                return res.json({
                                    success: false,
                                    message: err.message
                                });
                            }

                            stats.events =
                                events.total;

                            db.get(
                                "SELECT COUNT(*) AS total FROM mentors",
                                (err, mentors) => {

                                    if (err) {

                                        return res.json({
                                            success: false,
                                            message: err.message
                                        });
                                    }

                                    stats.mentors =
                                        mentors.total;

                                    db.get(
                                        `
                                        SELECT COUNT(*) AS total
                                        FROM mentorship
                                        `,
                                        (err, requests) => {

                                            if (err) {

                                                return res.json({
                                                    success: false,
                                                    message: err.message
                                                });
                                            }

                                            stats.mentorshipRequests =
                                                requests.total;

                                            db.get(
                                                `
                                                SELECT COUNT(*) AS total
                                                FROM messages
                                                `,
                                                (err, messages) => {

                                                    if (err) {

                                                        return res.json({
                                                            success: false,
                                                            message: err.message
                                                        });
                                                    }

                                                    stats.messages =
                                                        messages.total;

                                                    db.get(
                                                        `
                                                        SELECT COUNT(*) AS total
                                                        FROM event_registrations
                                                        `,
                                                        (err, registrations) => {

                                                            if (err) {

                                                                return res.json({
                                                                    success: false,
                                                                    message: err.message
                                                                });
                                                            }

                                                            stats.eventRegistrations =
                                                                registrations.total;

                                                            res.json({

                                                                success: true,

                                                                stats:
                                                                    stats

                                                            });

                                                        }
                                                    );

                                                }
                                            );

                                        }
                                    );

                                }
                            );

                        }
                    );

                }
            );

        }
    );

});

// =====================================================
// HEALTH CHECK
// =====================================================

app.get("/health", (req, res) => {

    res.json({
        success: true,
        message: "Alumni Portal Server is running.",
        time: new Date().toISOString()
    });

});

// =====================================================
// START SERVER
// =====================================================

app.listen(
    PORT,
    () => {

        console.log(
            "========================================"
        );

        console.log(
            "🎓 ALUMNI NETWORKING PORTAL"
        );

        console.log(
            "========================================"
        );

        console.log(
            "SQLite Database Connected"
        );

        console.log(
            `🚀 Server Running: http://localhost:${PORT}`
        );

        console.log(
            "🤖 AI Assistant Ready"
        );

        console.log(
            "📅 Event Management Ready"
        );

        console.log(
            "📝 Event Registration Ready"
        );

        console.log(
            "👨‍💼 Admin API Ready"
        );

        console.log(
            "========================================"
        );

    }
);