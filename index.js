//const sql = require("mssql/msnodesqlv8");
const sqlite3 = require("sqlite3").verbose();
const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const PORT = 3000;

const db = new sqlite3.Database("./websitetask.db");

db.run(`
    CREATE TABLE IF NOT EXISTS Tasks(
        ID INTEGER PRIMARY KEY AUTOINCREMENT,
        Title TEXT NOT NULL,
        Description TEXT NOT NULL
    )
`);

app.listen(PORT, () => {
    console.log(`API server running on http://localhost:${PORT}`);
});

app.post("/tasks", (req, res) => {
    const { Title, Description } = req.body;

    if (!Title || !Description) {
        return res.status(400).json({
            error: "Bad Request",
            message: "All fields are required."
        });
    }

    const query = `INSERT INTO Tasks (Title, Description) VALUES (?, ?)`;

    db.run(query, [Title, Description], function (err) {
        if (err) {
            if (err.message.includes("SQLITE_CONSTRAINT")) {
                return res.status(409).json({
                    error: "Constraint Violation",
                    message: "Mail already exists."
                });
            }
            return res.status(500).json({ error: err.message });
        }

        res.status(201).json({
            message: "Task added",
            id: this.lastID
        });
    });
});

app.get("/tasks", (req, res) => {
    db.all(`SELECT * FROM Tasks`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.put("/tasks/:id", (req, res) => {
    const { id } = req.params;
    const { Title, Description } = req.body;


    const query = `UPDATE Tasks SET Title=?, Description=? WHERE ID=?`;

    db.run(query, [Title, Description, id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Task updated" });
    });
});

app.delete("/tasks/:id", (req, res) => {
    const { id } = req.params;

    db.run(`DELETE FROM Tasks WHERE ID=?`, [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Task deleted" });
    });
});