
const http = require('http');
const PORT = 8000;

let courses = [
    {
        id: 101,
        courseName: "Full Stack Development",
        courseCode: "FSD201",
        department: "CSE Data Science"
    }
];

const server = http.createServer((req, res) => {

    res.setHeader('Content-Type', 'application/json');

    // GET ALL COURSES
    if (req.method === 'GET' && req.url === '/courses') {
        res.writeHead(200);
        res.end(JSON.stringify(courses));
    }

    // GET COURSE BY ID
    else if (req.method === 'GET' && req.url.startsWith('/courses/')) {
        const id = parseInt(req.url.split('/')[2]);
        const course = courses.find(c => c.id === id);

        if (!course) {
            res.writeHead(404);
            res.end(JSON.stringify({ message: 'Course not found' }));
        } else {
            res.writeHead(200);
            res.end(JSON.stringify(course));
        }
    }

    // POST - ADD COURSE
    else if (req.method === 'POST' && req.url === '/courses') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            const { id, courseName, courseCode, department } = JSON.parse(body);

            if (!id || !courseName) {
                res.writeHead(400);
                return res.end(JSON.stringify({
                    message: 'id and courseName are required'
                }));
            }

            const newCourse = { id, courseName, courseCode, department };
            courses.push(newCourse);

            res.writeHead(201);
            res.end(JSON.stringify(newCourse));
        });
    }

    // PUT - UPDATE COURSE
    else if (req.method === 'PUT' && req.url.startsWith('/courses/')) {
        const id = parseInt(req.url.split('/')[2]);
        const course = courses.find(c => c.id === id);

        if (!course) {
            res.writeHead(404);
            return res.end(JSON.stringify({ message: 'Course not found' }));
        }

        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            const { courseName, courseCode, department } = JSON.parse(body);

            if (courseName) course.courseName = courseName;
            if (courseCode) course.courseCode = courseCode;
            if (department) course.department = department;

            res.writeHead(200);
            res.end(JSON.stringify(course));
        });
    }

    // DELETE COURSE
    else if (req.method === 'DELETE' && req.url.startsWith('/courses/')) {
        const id = parseInt(req.url.split('/')[2]);
        const index = courses.findIndex(c => c.id === id);

        if (index === -1) {
            res.writeHead(404);
            res.end(JSON.stringify({ message: 'Course not found' }));
        } else {
            courses.splice(index, 1);

            res.writeHead(200);
            res.end(JSON.stringify({ message: 'Course deleted' }));
        }
    }

    // INVALID ROUTE
    else {
        res.writeHead(404);
        res.end(JSON.stringify({ message: 'Route not found' }));
    }

});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
