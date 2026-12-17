// Load saved patients from Local Storage
let patientCollection = [];

try {
    const savedPatients = JSON.parse(
        localStorage.getItem("patients")
    );

    if (Array.isArray(savedPatients)) {
        patientCollection = savedPatients;
    }
} catch (error) {
    console.error("Could not load patient records.", error);
}

// Work out the next available patient ID
let nextPatientId = patientCollection.reduce(
    (highest, patient) => Math.max(highest, Number(patient.id) || 0),
    0
) + 1;

const savedNextId = Number(
    localStorage.getItem("nextPatientId")
);

if (Number.isSafeInteger(savedNextId) &&
    savedNextId > nextPatientId) {
    nextPatientId = savedNextId;
}

// Add patient button
document.getElementById("addPatientBtn")
    .addEventListener("click", addPatient);


// Function to add a patient
function addPatient() {

    let firstName = document.getElementById("firstName").value.trim();
    let lastName = document.getElementById("lastName").value.trim();
    let dob = document.getElementById("dob").value;
    let gender = document.getElementById("gender").value;
    let height = document.getElementById("height").value;
    let weight = document.getElementById("weight").value;
    let phone = document.getElementById("phone").value.trim();
    let email = document.getElementById("email").value.trim();
    let condition = document.getElementById("condition").value.trim();

    let message = document.getElementById("message");

    // Temporary basic validation
    if (!firstName || !lastName || !dob || !gender ||
        !height || !weight || !phone || !email) {

        message.textContent = "Please complete all required fields.";
        return;
    }
// Calculate age, BMI and BMI category
const age = calculateAge(dob);

const bmi = calculateBMI(
    Number(height),
    Number(weight)
);

const bmiCategory = getBMICategory(bmi);

    // Create a patient object
let patient = {
    id: editingPatientId === null
    ? nextPatientId
    : editingPatientId,
    firstName: firstName,
    lastName: lastName,
    dob: dob,
    gender: gender,
    height: Number(height),
    weight: Number(weight),
    phone: phone,
    email: email,
    condition: condition,
    age: age,
    bmi: bmi,
    bmiCategory: bmiCategory
};

// Validate patient before saving
let validationErrors = validatePatient(patient);

if (validationErrors.length > 0) {

    message.textContent = validationErrors.join(" ");

    return;
}
   // Save a new patient or update an existing patient
const isEditing = editingPatientId !== null;

// Keep a copy in case saving fails
const previousPatients = [...patientCollection];

if (isEditing) {

    // Find the existing patient's position
    const patientIndex = patientCollection.findIndex(
        function(p) {
            return p.id === editingPatientId;
        }
    );

    if (patientIndex === -1) {
        message.textContent = "Patient not found.";
        return;
    }

    // Replace the existing patient record
    patientCollection[patientIndex] = patient;

} else {

    // Add a new patient
    patientCollection.push(patient);
}

// Save changes to Local Storage
try {

    localStorage.setItem(
        "patients",
        JSON.stringify(patientCollection)
    );

    if (!isEditing) {
        localStorage.setItem(
            "nextPatientId",
            String(nextPatientId + 1)
        );

        nextPatientId++;
    }

} catch (error) {

    patientCollection = previousPatients;

    message.textContent =
        "Unable to save patient. Please try again.";

    return;
}


// Reset editing mode
editingPatientId = null;

document.getElementById("addPatientBtn").textContent =
    "Add Patient";


// Refresh the patient table
    displayPatients();

    // Clear the form
    document.getElementById("firstName").value = "";
    document.getElementById("lastName").value = "";
    document.getElementById("dob").value = "";
    document.getElementById("gender").value = "";
    document.getElementById("height").value = "";
    document.getElementById("weight").value = "";
    document.getElementById("phone").value = "";
    document.getElementById("email").value = "";
    document.getElementById("condition").value = "";
}
// Validate patient information
function validatePatient(patient) {

    let errors = [];

    // Check first name
    if (!/^[a-zA-Z'-]{2,20}$/.test(patient.firstName)) {
        errors.push(
            "First name must contain 2-20 valid characters."
        );
    }

    // Check last name
    if (!/^[a-zA-Z'-]{2,30}$/.test(patient.lastName)) {
        errors.push(
            "Last name must contain 2-30 valid characters."
        );
    }

   // Check date of birth and age
const today = new Date();

const dateParts = patient.dob.split("-");

const year = Number(dateParts[0]);
const month = Number(dateParts[1]);
const day = Number(dateParts[2]);

const dob = new Date(year, month - 1, day);

const validDate =
    /^\d{4}-\d{2}-\d{2}$/.test(patient.dob) &&
    dob.getFullYear() === year &&// Show
    dob.getMonth() === month - 1 &&
    dob.getDate() === day;

let age = today.getFullYear() - year;

const birthdayPassed =
    today.getMonth() > month - 1 ||
    (today.getMonth() === month - 1 &&
     today.getDate() >= day);

if (!birthdayPassed) {
    age--;
}

if (!validDate ||
    dob > today ||
    age < 0 ||
    age > 120) {

    errors.push(
        "Enter a valid date of birth giving an age between 0 and 120."
    );
}

    // Check height
    if (!Number.isFinite(patient.height) ||
        patient.height < 30 ||
        patient.height > 200) {

        errors.push(
            "Height must be between 30 and 200 cm."
        );
    }

    // Check weight
    if (!Number.isFinite(patient.weight) ||
        patient.weight < 1 ||
        patient.weight > 200) {

        errors.push(
            "Weight must be between 1 and 200 kg."
        );
    }

    // Check sex
    if (patient.gender !== "Male" &&
        patient.gender !== "Female") {

        errors.push(
            "Please select Male or Female."
        );
    }

    // Check UK mobile number
    if (!/^07\d{9}$/.test(patient.phone)) {
        errors.push(
            "Mobile number must contain 11 digits and begin with 07."
        );
    }

    // Check email address
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patient.email)) {
        errors.push(
            "Please enter a valid email address."
        );
    }

    return errors;
}
// Calculate patient age
function calculateAge(dob) {

    const birthDate = new Date(dob + "T00:00:00");
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();

    const birthdayPassed =
        today.getMonth() > birthDate.getMonth() ||
        (today.getMonth() === birthDate.getMonth() &&
         today.getDate() >= birthDate.getDate());

    if (!birthdayPassed) {
        age--;
    }

    return age;
}


// Calculate Body Mass Index
function calculateBMI(height, weight) {

    // Convert height from centimetres to metres
    const heightMetres = height / 100;

    // BMI = weight / height squared
    const bmi = weight / (heightMetres * heightMetres);

    return Number(bmi.toFixed(1));
}


// Determine BMI category
function getBMICategory(bmi) {

    if (bmi < 18.5) {
        return "Underweight";
    }

    if (bmi < 25) {
        return "Normal";
    }

    if (bmi < 30) {
        return "Overweight";
    }

    return "Obese";
}
// Display all patient records
function displayPatients(patients = patientCollection) {

    const patientTable = document.getElementById("patientTable");

    // Clear previous results
    patientTable.innerHTML = "";

    // Show message if there are no patients
    if (patients.length === 0) {

        patientTable.textContent = "No patient records available.";
        return;
    }

    // Create a table
    const table = document.createElement("table");

    // Create table headings
    const headings = [
        "Patient ID",
        "First Name",
        "Last Name",
        "Date of Birth",
        "Age",
        "Sex",
        "Height (cm)",
        "Weight (kg)",
        "BMI",
        "BMI Category",
        "Mobile",
        "Email",
        "Health Information",
        "Actions"
    ];

    const headerRow = document.createElement("tr");

    headings.forEach(function(heading) {

        const th = document.createElement("th");
        th.textContent = heading;
        headerRow.appendChild(th);

    });

    const thead = document.createElement("thead");
    thead.appendChild(headerRow);
    table.appendChild(thead);

    // Create table body
    const tbody = document.createElement("tbody");

    patients.forEach(function(patient) {

        const row = document.createElement("tr");

        // Calculate current age and BMI
        const age = calculateAge(patient.dob);

        const bmi = calculateBMI(
            patient.height,
            patient.weight
        );

        const bmiCategory = getBMICategory(bmi);

        const patientData = [
            patient.id,
            patient.firstName,
            patient.lastName,
            patient.dob,
            age,
            patient.gender,
            patient.height,
            patient.weight,
            bmi.toFixed(1),
            bmiCategory,
            patient.phone,
            patient.email,
            patient.condition || "None"
        ];

        patientData.forEach(function(value) {

            const td = document.createElement("td");
            td.textContent = value;
            row.appendChild(td);

        });

        // Create an Edit button for this patient
const actionCell = document.createElement("td");

const editButton = document.createElement("button");

editButton.type = "button";
editButton.textContent = "Edit";

editButton.setAttribute(
    "aria-label",
    "Edit patient " + patient.firstName + " " + patient.lastName
);

editButton.addEventListener("click", function() {
    editPatient(patient.id);
});

actionCell.appendChild(editButton);
// Create a Delete button
const deleteButton = document.createElement("button");

deleteButton.type = "button";
deleteButton.textContent = "Delete";

deleteButton.setAttribute(
    "aria-label",
    "Delete patient " + patient.firstName + " " + patient.lastName
);

deleteButton.addEventListener("click", function() {
    deletePatient(patient.id);
});

actionCell.appendChild(deleteButton);

row.appendChild(actionCell);

        tbody.appendChild(row);

    });

    table.appendChild(tbody);
    patientTable.appendChild(table);

// Update statistics
displayStatistics();
}


// Display saved patients when the page loads
displayPatients();

// Search for patients by first or last name
function searchPatients() {

    const searchText = document
        .getElementById("searchBox")
        .value
        .trim()
        .toLowerCase();

    const patientTable = document.getElementById("patientTable");

    // Check if the search box is empty
    if (searchText === "") {

        patientTable.textContent =
            "Please enter a patient name to search.";

        return;
    }

    // Find matching patients
    const matchingPatients = patientCollection.filter(
        function(patient) {

            const firstName = patient.firstName.toLowerCase();
            const lastName = patient.lastName.toLowerCase();

            return firstName.includes(searchText) ||
                   lastName.includes(searchText);
        }
    );

    // Check if any patients were found
    if (matchingPatients.length === 0) {

        patientTable.textContent =
            "No matching patients found.";

        return;
    }

    // Display matching patient records
    displayPatients(matchingPatients);
}


// Display all patients
function showAllPatients() {

    document.getElementById("searchBox").value = "";

    displayPatients();
}

// Search button
document.getElementById("searchBtn")
    .addEventListener("click", searchPatients);


// Show all patients button
document.getElementById("showAllBtn")
    .addEventListener("click", showAllPatients);

    // Keep track of the patient being edited
let editingPatientId = null;


// Load a patient's details into the form
function editPatient(patientId) {

    const patient = patientCollection.find(function(p) {
        return p.id === patientId;
    });

    if (!patient) {
        document.getElementById("message").textContent =
            "Patient not found.";
        return;
    }

    // Remember which patient is being edited
    editingPatientId = patient.id;

    // Fill the form with existing patient details
    document.getElementById("firstName").value = patient.firstName;
    document.getElementById("lastName").value = patient.lastName;
    document.getElementById("dob").value = patient.dob;
    document.getElementById("gender").value = patient.gender;
    document.getElementById("height").value = patient.height;
    document.getElementById("weight").value = patient.weight;
    document.getElementById("phone").value = patient.phone;
    document.getElementById("email").value = patient.email;
    document.getElementById("condition").value = patient.condition || "";

    // Change button text
    document.getElementById("addPatientBtn").textContent =
        "Save Changes";

    // Show feedback
    document.getElementById("message").textContent =
        "Editing patient ID: " + patient.id;

    // Move to the form
    document.getElementById("firstName").focus();
}
// Delete a patient record
function deletePatient(patientId) {

    // Find the selected patient
    const patient = patientCollection.find(function(p) {
        return p.id === patientId;
    });

    if (!patient) {
        document.getElementById("message").textContent =
            "Patient not found.";
        return;
    }

    // Ask for confirmation
    const confirmed = confirm(
        "Are you sure you want to delete " +
        patient.firstName + " " + patient.lastName +
        " (Patient ID: " + patient.id + ")?"
    );

    // Stop if the user selects Cancel
    if (!confirmed) {
        document.getElementById("message").textContent =
            "Patient deletion cancelled.";
        return;
    }

    // Keep a copy in case saving fails
    const previousPatients = [...patientCollection];

    // Remove the selected patient
    patientCollection = patientCollection.filter(function(p) {
        return p.id !== patientId;
    });

    // Save the updated collection
    try {
        localStorage.setItem(
            "patients",
            JSON.stringify(patientCollection)
        );
    } catch (error) {
        patientCollection = previousPatients;

        document.getElementById("message").textContent =
            "Unable to delete patient. Please try again.";
        return;
    }

    // Clear edit mode if this patient was being edited
    if (editingPatientId === patientId) {
        editingPatientId = null;
        document.getElementById("addPatientBtn").textContent =
            "Add Patient";
    }

    // Update the display
    displayPatients();

    // Show confirmation
    document.getElementById("message").textContent =
        "Patient " + patient.firstName + " " +
        patient.lastName + " deleted successfully.";
}
// Calculate and display patient statistics
function displayStatistics() {

    const statistics = document.getElementById("statistics");

    // Clear previous statistics
    statistics.innerHTML = "";

    // Check if there are no patients
    if (patientCollection.length === 0) {
        statistics.textContent = "No patient statistics available.";
        return;
    }

    // Total number of patients
    const totalPatients = patientCollection.length;

    // Store BMI totals and counts by sex
    let maleBMITotal = 0;
    let femaleBMITotal = 0;

    let maleCount = 0;
    let femaleCount = 0;

    // Count patients in each BMI category
    let underweightCount = 0;
    let normalCount = 0;
    let overweightCount = 0;
    let obeseCount = 0;

    // Count female patients aged 50 or above
    let femalesOver50 = 0;

    // Process each patient
    patientCollection.forEach(function(patient) {

        const age = calculateAge(patient.dob);

        // Calculate BMI using height and weight
        const bmi = calculateBMI(
            patient.height,
            patient.weight
        );

        const category = getBMICategory(
            patient.weight /
            Math.pow(patient.height / 100, 2)
        );

        // Calculate BMI totals by sex
        if (patient.gender === "Male") {

            maleBMITotal += bmi;
            maleCount++;

        } else if (patient.gender === "Female") {

            femaleBMITotal += bmi;
            femaleCount++;

            // Check female patients aged 50+
            if (age >= 50) {
                femalesOver50++;
            }
        }

        // Count BMI categories
        if (category === "Underweight") {
            underweightCount++;

        } else if (category === "Normal") {
            normalCount++;

        } else if (category === "Overweight") {
            overweightCount++;

        } else if (category === "Obese") {
            obeseCount++;
        }

    });

    // Calculate average BMI
    const averageMaleBMI = maleCount > 0
        ? (maleBMITotal / maleCount).toFixed(1)
        : "N/A";

    const averageFemaleBMI = femaleCount > 0
        ? (femaleBMITotal / femaleCount).toFixed(1)
        : "N/A";

    // Create statistics display
    const results = [
        "Total Patients: " + totalPatients,
        "Average Male BMI: " + averageMaleBMI,
        "Average Female BMI: " + averageFemaleBMI,
        "Underweight: " + underweightCount,
        "Normal: " + normalCount,
        "Overweight: " + overweightCount,
        "Obese: " + obeseCount,
        "Female Patients Aged 50+: " + femalesOver50
    ];

    results.forEach(function(result) {

        const paragraph = document.createElement("p");
        paragraph.textContent = result;
        statistics.appendChild(paragraph);

    });
}
// Display statistics when the page loads
displayStatistics();

// Sort and filter patient records
function sortAndFilterPatients() {

    // Get selected sort and filter options
    const sortOption = document.getElementById("sortPatients").value;
    const filterOption = document.getElementById("filterPatients").value;

    // Make a copy of the patient collection
    let filteredPatients = [...patientCollection];

    // Filter patients by sex
    if (filterOption !== "All") {
        filteredPatients = filteredPatients.filter(function(patient) {
            return patient.gender === filterOption;
        });
    }

    // Sort patients
    if (sortOption === "lastName") {
        filteredPatients.sort(function(a, b) {
            return a.lastName.localeCompare(b.lastName);
        });
    } else if (sortOption === "age") {
        filteredPatients.sort(function(a, b) {
            return calculateAge(a.dob) - calculateAge(b.dob);
        });
    } else if (sortOption === "bmi") {
        filteredPatients.sort(function(a, b) {
            return calculateBMI(a.height, a.weight) -
                   calculateBMI(b.height, b.weight);
        });
    } else {
        filteredPatients.sort(function(a, b) {
            return a.id - b.id;
        });
    }

    // Display the sorted and filtered patients
    displayPatients(filteredPatients);
}

// Run when the sort option changes
document.getElementById("sortPatients")
    .addEventListener("change", sortAndFilterPatients);

// Run when the filter option changes
document.getElementById("filterPatients")
    .addEventListener("change", sortAndFilterPatients);