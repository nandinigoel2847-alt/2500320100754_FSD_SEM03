const http = require('http');

let students = [
    { id: 1, name: "Nandini" },
    { id: 2, name: "Rahul" }
];

const server = http.createServer((req, res) => {

    const url = new URL(req.url, 'http://localhost:5000');

    if (req.method === 'GET' && url.pathname === '/students') {

        res.writeHead(200, {
            'Content-Type': 'application/json'
        });

        res.end(JSON.stringify(students));

    }

    else if (req.method === 'POST' && url.pathname === '/students') {

        let body = '';

        req.on('data', chunk => {
            body += chunk;
        });

        req.on('end', () => {

            const student = JSON.parse(body);

            student.id = Date.now();

            students.push(student);

            res.writeHead(201, {
                'Content-Type': 'application/json'
            });

            res.end(JSON.stringify(student));

        });

    }

    else if (req.method === 'PUT' && url.pathname.startsWith('/students/')) {

        const id = Number(url.pathname.split('/')[2]);

        let body = '';

        req.on('data', chunk => {
            body += chunk;
        });

        req.on('end', () => {

            const student = students.find(s => s.id === id);

            if (!student) {
                res.writeHead(404);
                return res.end("Student not found");
            }

            Object.assign(student, JSON.parse(body));

            res.writeHead(200, {
                'Content-Type': 'application/json'
            });

            res.end(JSON.stringify(student));

        });

    }

    else if (req.method === 'DELETE' && url.pathname.startsWith('/students/')) {

        const id = Number(url.pathname.split('/')[2]);

        const oldLength = students.length;

        students = students.filter(s => s.id !== id);

        if (students.length === oldLength) {
            res.writeHead(404);
            res.end("Student not found");
        } else {
            res.writeHead(200);
            res.end("Student deleted successfully");
        }

    }

    else {

        res.writeHead(404);
        res.end("Route not found");

    }

});

server.listen(5000, () => {
    console.log("Server running on port 5000");
});