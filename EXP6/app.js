const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();

app.get('/', (req, res) => {

    fs.readFile(path.join(__dirname, 'pages', 'home.html'), 'utf8', (err, data) => {

        if (err) {
            return res.send("Error loading page");
        }

        res.send(data);

    });

});

app.get('/about', (req, res) => {

    fs.readFile(path.join(__dirname, 'pages', 'about.html'), 'utf8', (err, data) => {

        if (err) {
            return res.send("Error loading page");
        }

        res.send(data);

    });

});

app.get('/contact', (req, res) => {

    fs.readFile(path.join(__dirname, 'pages', 'contact.html'), 'utf8', (err, data) => {

        if (err) {
            return res.send("Error loading page");
        }

        res.send(data);

    });

});

app.listen(3001, () => {
    console.log("Server running on port 3001");
});