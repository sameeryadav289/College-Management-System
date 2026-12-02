
// ===================================
// COLLEGE MANAGEMENT SYSTEM
// ===================================

// Load saved student records
let students = JSON.parse(
    localStorage.getItem("students")
) || [];

let editIndex = -1;

// HTML elements
const form = document.getElementById("studentForm");
const studentList = document.getElementById("studentList");
const feeList = document.getElementById("feeList");

// ===================================
// 1. DATA MIGRATION
// ===================================

// Keep older student records compatible
students = students.map(s => ({
    name: s.name || "",
    roll: s.roll || "",
    email: s.email || "",
    course: s.course || "",
    section: s.section || "A",
    admissionDate: s.admissionDate || "",
    marks: Number(s.marks) || 0,
    attendance: Number(s.attendance) || 0,
    totalFee: Number(s.totalFee) || 0,
    paidFee: Number(s.paidFee) || 0,
    payments: Array.isArray(s.payments) ? s.payments : []
}));

// ===================================
// 2. SAVE DATA
// ===================================

function saveData() {
    localStorage.setItem(
        "students",
        JSON.stringify(students)
    );
}

// ===================================
// 3. GRADE CALCULATION
// ===================================

function getGrade(marks) {
    if (marks >= 90) return "A+";
    if (marks >= 80) return "A";
    if (marks >= 70) return "B";
    if (marks >= 60) return "C";
    if (marks >= 40) return "D";
    return "F";
}

// ===================================
// 4. FEE STATUS
// ===================================

function getDue(student) {
    return Math.max(
        0,
        student.totalFee - student.paidFee
    );
}

function getFeeStatus(student) {
    if (student.totalFee <= 0) return "Unpaid";

    if (student.paidFee >= student.totalFee) {
        return "Paid";
    }

    if (student.paidFee > 0) {
        return "Partial";
    }

    return "Unpaid";
}

// ===================================
// 5. DASHBOARD ANALYTICS
// ===================================

function updateDashboard() {

    document.getElementById("total").textContent =
        students.length;

    const averageMarks = students.length
        ? students.reduce((sum, s) => sum + s.marks, 0)
          / students.length
        : 0;

    const averageAttendance = students.length
        ? students.reduce((sum, s) => sum + s.attendance, 0)
          / students.length
        : 0;

    const collected = students.reduce(
        (sum, s) => sum + s.paidFee, 0
    );

    const pending = students.reduce(
        (sum, s) => sum + getDue(s), 0
    );

    const highestMarks = students.length
        ? Math.max(...students.map(s => s.marks))
        : -1;

    document.getElementById("averageMarks").textContent =
        averageMarks.toFixed(1) + "%";

    document.getElementById("averageAttendance").textContent =
        averageAttendance.toFixed(1) + "%";

    document.getElementById("totalCollected").textContent =
        "₹" + collected.toLocaleString("en-IN");

    document.getElementById("pendingFees").textContent =
        "₹" + pending.toLocaleString("en-IN");

    document.getElementById("topGrade").textContent =
        highestMarks < 0 ? "-" : getGrade(highestMarks);
}

// ===================================
// 6. STUDENT RECORDS (A-Z SORTING)
// ===================================

function displayStudents(data = students) {

    studentList.innerHTML = "";

    const sortedStudents = [...data].sort(
        (a, b) => a.name.localeCompare(b.name, "en",
            { sensitivity: "base" })
    );

    if (sortedStudents.length === 0) {
        studentList.innerHTML =
            '<tr><td colspan="9">No students found</td></tr>';
        return;
    }

    sortedStudents.forEach(student => {

        const index = students.indexOf(student);
        const row = document.createElement("tr");

        const values = [
            student.name,
            student.roll,
            student.course,
            student.section,
            student.admissionDate || "-",
            student.marks + "%",
            student.attendance + "%",
            getGrade(student.marks)
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit";
        editButton.onclick = () => editStudent(index);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete";
        deleteButton.onclick = () => deleteStudent(index);

        actionCell.append(editButton, deleteButton);
        row.appendChild(actionCell);

        studentList.appendChild(row);
    });
}

// ===================================
// 7. ADD AND UPDATE STUDENTS
// ===================================

form.addEventListener("submit", function(e) {

    e.preventDefault();

    const student = {
        name: document.getElementById("name").value.trim(),
        roll: document.getElementById("roll").value.trim(),
        email: document.getElementById("email").value.trim(),
        course: document.getElementById("course").value,
        section: document.getElementById("section").value,
        admissionDate: document.getElementById("admissionDate").value,
        marks: Number(document.getElementById("marks").value),
        attendance: Number(document.getElementById("attendance").value),
        totalFee: Number(document.getElementById("totalFee").value),
        paidFee: Number(document.getElementById("paidFee").value),
        payments: editIndex >= 0
            ? [...students[editIndex].payments]
            : []
    };

    if (
        student.marks < 0 || student.marks > 100 ||
        student.attendance < 0 || student.attendance > 100 ||
        student.totalFee < 0 ||
        student.paidFee < 0 ||
        student.paidFee > student.totalFee
    ) {
        alert("Please check marks, attendance and fee amounts.");
        return;
    }

    const duplicate = students.some((s, i) =>
        s.roll.toLowerCase() === student.roll.toLowerCase()
        && i !== editIndex
    );

    if (duplicate) {
        alert("This roll number already exists!");
        return;
    }

    if (editIndex === -1) {
        students.push(student);
        alert("Student added successfully!");
    } else {
        students[editIndex] = student;
        editIndex = -1;

        document.getElementById("submitBtn").textContent =
            "Add Student";

        alert("Student updated successfully!");
    }

    saveData();
    form.reset();
    refreshAll();
});

// ===================================
// 8. EDIT STUDENT
// ===================================

function editStudent(index) {

    const s = students[index];

    document.getElementById("name").value = s.name;
    document.getElementById("roll").value = s.roll;
    document.getElementById("email").value = s.email;
    document.getElementById("course").value = s.course;
    document.getElementById("section").value = s.section;
    document.getElementById("admissionDate").value = s.admissionDate;
    document.getElementById("marks").value = s.marks;
    document.getElementById("attendance").value = s.attendance;
    document.getElementById("totalFee").value = s.totalFee;
    document.getElementById("paidFee").value = s.paidFee;

    editIndex = index;

    document.getElementById("submitBtn").textContent =
        "Update Student";

    form.scrollIntoView({ behavior: "smooth" });
}

// ===================================
// 9. DELETE STUDENT
// ===================================

function deleteStudent(index) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    students.splice(index, 1);

    if (editIndex === index) {
        editIndex = -1;
        form.reset();
        document.getElementById("submitBtn").textContent =
            "Add Student";
    } else if (editIndex > index) {
        editIndex--;
    }

    saveData();
    refreshAll();
}

// ===================================
// 10. FEE MANAGEMENT TABLE
// ===================================

function displayFees() {

    feeList.innerHTML = "";

    const query = document.getElementById("feeSearch")
        .value.toLowerCase();

    const filter = document.getElementById("feeFilter").value;

    const sorted = [...students].sort((a, b) =>
        a.name.localeCompare(b.name, "en",
            { sensitivity: "base" })
    );

    const filtered = sorted.filter(s => {

        const matchesSearch =
            s.name.toLowerCase().includes(query) ||
            s.roll.toLowerCase().includes(query);

        const matchesStatus =
            !filter || getFeeStatus(s) === filter;

        return matchesSearch && matchesStatus;
    });

    if (filtered.length === 0) {
        feeList.innerHTML =
            '<tr><td colspan="7">No fee records found</td></tr>';
        return;
    }

    filtered.forEach(student => {

        const index = students.indexOf(student);
        const due = getDue(student);
        const status = getFeeStatus(student);

        const row = document.createElement("tr");

        const values = [
            student.name,
            student.roll,
            "₹" + student.totalFee.toLocaleString("en-IN"),
            "₹" + student.paidFee.toLocaleString("en-IN"),
            "₹" + due.toLocaleString("en-IN")
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const statusCell = document.createElement("td");
        const badge = document.createElement("span");

        badge.className = "status " + status.toLowerCase();
        badge.textContent = status;

        statusCell.appendChild(badge);
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");

        if (due > 0) {
            const payButton = document.createElement("button");

            payButton.textContent = "Pay Fee";
            payButton.className = "pay-btn";
            payButton.onclick = () => makePayment(index);

            actionCell.appendChild(payButton);
        }

        const receiptButton = document.createElement("button");

        receiptButton.textContent = "Receipt";
        receiptButton.className = "receipt-btn";
        receiptButton.onclick = () => printReceipt(index);

        actionCell.appendChild(receiptButton);

        row.appendChild(actionCell);
        feeList.appendChild(row);
    });
}

// ===================================
// 11. RECORD FEE PAYMENT
// ===================================

function makePayment(index) {

    const student = students[index];
    const due = getDue(student);

    if (due <= 0) {
        alert("All fees are already paid.");
        return;
    }

    const amount = Number(prompt(
        "Student: " + student.name +
        "\nPending Fee: ₹" + due +
        "\n\nEnter payment amount:"
    ));

    if (amount === 0 || !Number.isFinite(amount)) {
        alert("Invalid payment amount.");
        return;
    }

    if (amount < 0 || amount > due) {
        alert("Payment cannot exceed pending fees.");
        return;
    }

    student.paidFee += amount;

    const payment = {
        amount: amount,
        date: new Date().toLocaleString("en-IN"),
        receiptNo: "FEE-" + Date.now()
    };

    student.payments.push(payment);

    saveData();
    refreshAll();

    alert(
        "Payment recorded successfully!\n" +
        "Receipt Number: " + payment.receiptNo +
        "\nAmount: ₹" + amount
    );

    printReceipt(index);
}

// ===================================
// 12. PRINT FEE RECEIPT
// ===================================

function printReceipt(index) {

    const student = students[index];

    const latestPayment = student.payments[
        student.payments.length - 1
    ];

    const receiptWindow = window.open(
        "", "_blank", "width=650,height=700"
    );

    if (!receiptWindow) {
        alert("Please allow pop-ups to print receipts.");
        return;
    }

    const receiptNo = latestPayment
        ? latestPayment.receiptNo
        : "INITIAL-" + student.roll;

    const amount = latestPayment
        ? latestPayment.amount
        : student.paidFee;

    const date = latestPayment
        ? latestPayment.date
        : "Initial fee record";

    const safe = value => String(value).replace(
        /[&<>"']/g,
        ch => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[ch]
    );

    receiptWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Fee Receipt</title>
            <style>
                body {
                    font-family: Arial;
                    padding: 35px;
                    color: #222;
                }
                .receipt {
                    border: 2px solid #1e3a8a;
                    padding: 25px;
                    max-width: 500px;
                    margin: auto;
                }
                h1, h2 {
                    text-align: center;
                    color: #1e3a8a;
                }
                p {
                    padding: 9px;
                    border-bottom: 1px solid #ddd;
                }
                button {
                    display: block;
                    margin: 25px auto;
                    padding: 12px 25px;
                    cursor: pointer;
                }
                @media print {
                    button { display: none; }
                }
            </style>
        </head>
        <body>
            <div class="receipt">
                <h1>COLLEGE MANAGEMENT SYSTEM</h1>
                <h2>FEE PAYMENT RECEIPT</h2>
                <p>Receipt No: ${safe(receiptNo)}</p>
                <p>Date: ${safe(date)}</p>
                <p>Student Name: ${safe(student.name)}</p>
                <p>Roll Number: ${safe(student.roll)}</p>
                <p>Course: ${safe(student.course)}</p>
                <p>Section: ${safe(student.section)}</p>
                <p>Total Fee: ₹${student.totalFee}</p>
                <p>Current Payment: ₹${amount}</p>
                <p>Total Paid: ₹${student.paidFee}</p>
                <p>Remaining Fee: ₹${getDue(student)}</p>
                <h3>Payment recorded successfully</h3>
            </div>
            <button onclick="window.print()">Print Receipt</button>
        </body>
        </html>
    `);

    receiptWindow.document.close();
}

// ===================================
// 13. STUDENT SEARCH AND FILTER
// ===================================

function filterStudents() {

    const query = document.getElementById("search")
        .value.toLowerCase();

    const course = document.getElementById("filterCourse").value;
    const section = document.getElementById("filterSection").value;

    const filtered = students.filter(s => {

        const matchesSearch =
            s.name.toLowerCase().includes(query) ||
            s.roll.toLowerCase().includes(query);

        const matchesCourse =
            !course || s.course === course;

        const matchesSection =
            !section || s.section === section;

        return matchesSearch && matchesCourse && matchesSection;
    });

    displayStudents(filtered);
}

document.getElementById("search")
    .addEventListener("input", filterStudents);

document.getElementById("filterCourse")
    .addEventListener("change", filterStudents);

document.getElementById("filterSection")
    .addEventListener("change", filterStudents);

// ===================================
// 14. FEE SEARCH AND FILTER
// ===================================

document.getElementById("feeSearch")
    .addEventListener("input", displayFees);

document.getElementById("feeFilter")
    .addEventListener("change", displayFees);

// ===================================
// 15. EXPORT STUDENT CSV
// ===================================

document.getElementById("exportBtn")
    .addEventListener("click", function() {

        const headers = [
            "Name", "Roll Number", "Email",
            "Course", "Section", "Admission Date",
            "Marks", "Attendance", "Grade",
            "Total Fee", "Paid Fee", "Due Fee"
        ];

        const rows = students.map(s => [
            s.name,
            s.roll,
            s.email,
            s.course,
            s.section,
            s.admissionDate,
            s.marks,
            s.attendance,
            getGrade(s.marks),
            s.totalFee,
            s.paidFee,
            getDue(s)
        ]);

        const csv = [headers, ...rows]
            .map(row => row.map(value =>
                '"' + String(value).replace(/"/g, '""') + '"'
            ).join(","))
            .join("\r\n");

        const blob = new Blob(
            ["\uFEFF" + csv],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "college-student-records.csv";
        link.click();

        URL.revokeObjectURL(url);
    });

// ===================================
// 16. DARK MODE
// ===================================

document.getElementById("themeBtn")
    .addEventListener("click", function() {

        document.body.classList.toggle("dark");

        const dark = document.body.classList.contains("dark");

        this.textContent = dark
            ? "☀ Light Mode"
            : "🌙 Dark Mode";

        localStorage.setItem("darkMode", dark);
    });

if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
    document.getElementById("themeBtn").textContent =
        "☀ Light Mode";
}

// ===================================
// 17. REFRESH ALL TABLES
// ===================================

function refreshAll() {

    updateDashboard();
    filterStudents();
    displayFees();
}

// Initial loading
saveData();
refreshAll();
