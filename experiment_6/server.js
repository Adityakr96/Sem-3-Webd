const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();

function servePage(file) {
  return (req, res) => {
    fs.readFile(path.join(__dirname, file), 'utf8', (err, data) => {
      if (err) return res.status(500).send("Error loading page");
      res.send(data);
    });
  };
}

app.get('/', servePage('index.html'));
app.get('/about', servePage('about.html'));
app.get('/contact', servePage('contact.html'));

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});