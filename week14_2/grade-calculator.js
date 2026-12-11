const sampleStudents = [
  { name: 'Aayush Pandey', scores: [92, 88, 95] },
  { name: 'Student 02', scores: [78, 83, 81] },
  { name: 'Student 03', scores: [89, 94, 91] },
  { name: 'Student 04', scores: [68, 72, 65] },
  { name: 'Student 05', scores: [55, 61, 58] },
];

const grades = [
  { grade: 'A', minimum: 90 },
  { grade: 'B', minimum: 80 },
  { grade: 'C', minimum: 70 },
  { grade: 'D', minimum: 60 },
  { grade: 'F', minimum: 0 },
];

const studentRows = document.querySelector('#student-rows');
const resultRows = document.querySelector('#result-rows');
const message = document.querySelector('#calculator-message');

function renderStudentInputs(students) {
  studentRows.replaceChildren();

  students.forEach((student, studentIndex) => {
    const row = document.createElement('tr');
    const numberCell = document.createElement('td');
    numberCell.textContent = String(studentIndex + 1).padStart(2, '0');
    row.append(numberCell);

    const nameCell = document.createElement('td');
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.value = student.name;
    nameInput.maxLength = 80;
    nameInput.setAttribute('aria-label', `Student ${studentIndex + 1} name`);
    nameInput.dataset.student = String(studentIndex);
    nameInput.dataset.field = 'name';
    nameCell.append(nameInput);
    row.append(nameCell);

    student.scores.forEach((score, scoreIndex) => {
      const scoreCell = document.createElement('td');
      const scoreInput = document.createElement('input');
      scoreInput.type = 'number';
      scoreInput.min = '0';
      scoreInput.max = '100';
      scoreInput.step = 'any';
      scoreInput.value = String(score);
      scoreInput.setAttribute('aria-label', `Student ${studentIndex + 1} score ${scoreIndex + 1}`);
      scoreInput.dataset.student = String(studentIndex);
      scoreInput.dataset.score = String(scoreIndex);
      scoreCell.append(scoreInput);
      row.append(scoreCell);
    });

    studentRows.append(row);
  });
}

function readStudents() {
  const rows = [...studentRows.querySelectorAll('tr')];
  const students = rows.map((row) => {
    const nameInput = row.querySelector('[data-field="name"]');
    const scoreInputs = [...row.querySelectorAll('[data-score]')];
    return {
      name: nameInput.value.trim(),
      scores: scoreInputs.map((input) => input.value.trim() === '' ? NaN : Number(input.value)),
      inputs: [nameInput, ...scoreInputs],
    };
  });

  const errors = [];
  students.forEach((student, index) => {
    if (!student.name) errors.push(`Student ${index + 1} needs a name.`);
    if (student.scores.some((score) => !Number.isFinite(score) || score < 0 || score > 100)) {
      errors.push(`Student ${index + 1} must have three scores from 0 to 100.`);
    }
    student.inputs.forEach((input) => {
      const invalid = input.dataset.field === 'name'
        ? !input.value.trim()
        : input.value.trim() === '' || !Number.isFinite(Number(input.value)) || Number(input.value) < 0 || Number(input.value) > 100;
      input.setAttribute('aria-invalid', String(invalid));
    });
  });

  if (errors.length) throw new Error(errors[0]);
  return students.map(({ name, scores }) => ({ name, scores }));
}

function buildReport(students) {
  const gradeCounts = { A: 0, B: 0, C: 0, D: 0, F: 0 };
  const results = students.map(({ name, scores }) => {
    const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    const grade = grades.find(({ minimum }) => average >= minimum).grade;
    gradeCounts[grade] += 1;
    return { name, average: Number(average.toFixed(2)), grade };
  });

  const scoreCount = students.reduce((count, student) => count + student.scores.length, 0);
  const classAverage = students.reduce(
    (total, student) => total + student.scores.reduce((sum, score) => sum + score, 0),
    0,
  ) / scoreCount;
  return { students: results, classAverage: Number(classAverage.toFixed(2)), gradeCounts };
}

function renderReport() {
  try {
    const report = buildReport(readStudents());
    resultRows.replaceChildren();
    report.students.forEach(({ name, average, grade }) => {
      const row = document.createElement('tr');
      const nameCell = document.createElement('td');
      const averageCell = document.createElement('td');
      const gradeCell = document.createElement('td');
      const badge = document.createElement('span');

      nameCell.textContent = name;
      averageCell.textContent = average.toFixed(2);
      badge.className = 'grade-badge';
      badge.textContent = grade;
      gradeCell.append(badge);
      row.append(nameCell, averageCell, gradeCell);
      resultRows.append(row);
    });

    document.querySelector('#student-count').textContent = String(report.students.length);
    document.querySelector('#class-average').textContent = report.classAverage.toFixed(2);
    document.querySelector('#passing-count').textContent = String(report.students.filter(({ grade }) => grade !== 'F').length);
    document.querySelector('#grade-counts').textContent =
      `Grade counts · ${Object.entries(report.gradeCounts).map(([grade, count]) => `${grade}: ${count}`).join(' · ')}`;
    message.textContent = 'All scores are valid. The report is up to date.';
    message.classList.remove('error');
    return { students: readStudents(), report };
  } catch (error) {
    resultRows.replaceChildren();
    document.querySelector('#student-count').textContent = '—';
    document.querySelector('#class-average').textContent = '—';
    document.querySelector('#passing-count').textContent = '—';
    document.querySelector('#grade-counts').textContent = '';
    message.textContent = error.message;
    message.classList.add('error');
    return null;
  }
}

function downloadJson(filename, data) {
  const file = new Blob([`${JSON.stringify(data, null, 2)}\n`], { type: 'application/json' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

studentRows.addEventListener('input', renderReport);
document.querySelector('#reset-scores').addEventListener('click', () => {
  renderStudentInputs(sampleStudents);
  renderReport();
});

const serverStatus = document.querySelector('#server-status');
const serverOutput = document.querySelector('#server-output');
const sampleServerData = {
  course: 'Web Programming',
  week: '14_2',
  topic: 'Introduction to Node.js',
};

document.querySelectorAll('[data-route]').forEach((button) => {
  button.addEventListener('click', () => {
    const route = button.dataset.route;
    if (route === '/') {
      serverStatus.textContent = '200 OK · text/plain';
      serverOutput.textContent = 'Welcome';
    } else if (route === '/time') {
      serverStatus.textContent = '200 OK · application/json';
      serverOutput.textContent = JSON.stringify({ time: new Date().toISOString() }, null, 2);
    } else if (route === '/data') {
      serverStatus.textContent = '200 OK · application/json';
      serverOutput.textContent = JSON.stringify(sampleServerData, null, 2);
    } else {
      serverStatus.textContent = '404 Not Found · application/json';
      serverOutput.textContent = JSON.stringify({ error: 'Route not found: /other' }, null, 2);
    }
  });
});

document.querySelector('#download-input').addEventListener('click', () => {
  const current = renderReport();
  if (current) downloadJson('students.json', current.students);
});
document.querySelector('#download-report').addEventListener('click', () => {
  const current = renderReport();
  if (current) downloadJson('grades.json', current.report);
});

renderStudentInputs(sampleStudents);
renderReport();
