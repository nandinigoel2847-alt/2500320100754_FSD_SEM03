const fs = require('fs');

fs.writeFileSync(
    'student.txt',
    'Name: Nandini\nCourse: CSE'
);

console.log("File created");

let data = fs.readFileSync('student.txt', 'utf8');

console.log(data);

fs.appendFileSync(
    'student.txt',
    '\nExperiment: FSD'
);

console.log("File updated");

data = fs.readFileSync('student.txt', 'utf8');

console.log(data);

fs.unlinkSync('student.txt');

console.log("File deleted");