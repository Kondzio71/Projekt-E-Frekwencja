// Pobieranie elementów HTML

const taskForm = document.getElementById("taskForm");
const taskName = document.getElementById("taskName");
const taskSubject = document.getElementById("taskSubject");
const taskDate = document.getElementById("taskDate");
const taskList = document.getElementById("taskList");
const taskMessage = document.getElementById("taskMessage");

const attendanceForm = document.getElementById("attendanceForm");
const attendanceSubject = document.getElementById("attendanceSubject");
const attendanceStatus = document.getElementById("attendanceStatus");
const attendanceList = document.getElementById("attendanceList");

const presentCount = document.getElementById("presentCount");
const absentCount = document.getElementById("absentCount");
const lateCount = document.getElementById("lateCount");
const percentage = document.getElementById("percentage");
const warning = document.getElementById("warning");


// Wczytywanie danych z localStorage

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let attendance = JSON.parse(localStorage.getItem("attendance")) || [];


// Wczytywanie przedmiotów z pliku JSON

fetch("./dane.json")
    .then(function(response) {
        if (!response.ok) {
            throw new Error("Nie znaleziono pliku dane.json");
        }

        return response.json();
    })
    .then(function(data) {

        data.przedmioty.forEach(function(subject) {

            const option1 = document.createElement("option");
            option1.value = subject;
            option1.textContent = subject;

            const option2 = document.createElement("option");
            option2.value = subject;
            option2.textContent = subject;

            taskSubject.appendChild(option1);
            attendanceSubject.appendChild(option2);
        });

    })
    .catch(function(error) {
        console.error("Błąd wczytywania JSON:", error);
        taskMessage.textContent =
            "Nie udało się wczytać przedmiotów. Sprawdź plik dane.json.";
    });


// Zapisywanie zadań

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


// Wyświetlanie zadań

function showTasks() {

    taskList.innerHTML = "";

    tasks.forEach(function(task) {

        const li = document.createElement("li");

        if (task.done) {
            li.classList.add("done");
        }

        const info = document.createElement("div");
        info.className = "task-info";

        const name = document.createElement("strong");
        name.className = "task-name";
        name.textContent = task.name;

        const details = document.createElement("small");
        details.textContent = task.subject + " | Termin: " + task.date;

        info.appendChild(name);
        info.appendChild(details);

        const buttons = document.createElement("div");
        buttons.className = "task-buttons";

        const doneButton = document.createElement("button");
        doneButton.textContent = task.done
            ? "Cofnij wykonanie"
            : "Wykonane";

        doneButton.addEventListener("click", function() {
            task.done = !task.done;
            saveTasks();
            showTasks();
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Usuń";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", function() {
            tasks = tasks.filter(function(item) {
                return item.id !== task.id;
            });

            saveTasks();
            showTasks();
        });

        buttons.appendChild(doneButton);
        buttons.appendChild(deleteButton);

        li.appendChild(info);
        li.appendChild(buttons);

        taskList.appendChild(li);
    });
}


// Dodawanie zadania

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = taskName.value.trim();
    const subject = taskSubject.value;
    const date = taskDate.value;

    if (!name || !subject || !date) {
        taskMessage.textContent = "Uzupełnij wszystkie pola!";
        return;
    }

    const newTask = {
        id: Date.now(),
        name: name,
        subject: subject,
        date: date,
        done: false
    };

    tasks.push(newTask);

    saveTasks();
    showTasks();

    taskForm.reset();
    taskMessage.textContent = "";
});


// Zapisywanie frekwencji

function saveAttendance() {
    localStorage.setItem("attendance", JSON.stringify(attendance));
}


// Wyświetlanie statystyk frekwencji

function showAttendance() {

    let present = 0;
    let absent = 0;
    let late = 0;

    attendance.forEach(function(record) {

        if (record.status === "present") {
            present++;
        }

        if (record.status === "absent") {
            absent++;
        }

        if (record.status === "late") {
            late++;
        }
    });

    presentCount.textContent = present;
    absentCount.textContent = absent;
    lateCount.textContent = late;

    const total = present + absent + late;

    let result = 0;

    if (total > 0) {
        result = Math.round(((present + late) / total) * 100);
    }

    percentage.textContent = result + "%";

    if (total > 0 && result < 80) {
        warning.textContent =
            "Uwaga! Twoja frekwencja spadła poniżej 80%!";
    } else {
        warning.textContent = "";
    }

    // Wyświetlanie ostatnich wpisów

    attendanceList.innerHTML = "";

    attendance.slice().reverse().forEach(function(record) {

        const li = document.createElement("li");

        let statusText = "";

        if (record.status === "present") {
            statusText = "Obecny";
        } else if (record.status === "absent") {
            statusText = "Nieobecny";
        } else {
            statusText = "Spóźniony";
        }

        li.textContent = record.subject + " - " + statusText;

        attendanceList.appendChild(li);
    });
}


// Dodawanie obecności

attendanceForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const subject = attendanceSubject.value;
    const status = attendanceStatus.value;

    if (!subject || !status) {
        alert("Wybierz przedmiot i obecność!");
        return;
    }

    const newRecord = {
        subject: subject,
        status: status
    };

    attendance.push(newRecord);

    saveAttendance();
    showAttendance();

    attendanceForm.reset();
});


// Uruchomienie aplikacji

showTasks();
showAttendance();