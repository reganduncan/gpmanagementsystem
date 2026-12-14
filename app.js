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

    // Create a patient object
    let patient = {
        id: nextPatientId,
        firstName: firstName,
        lastName: lastName,
        dob: dob,
        gender: gender,
        height: Number(height),
        weight: Number(weight),
        phone: phone,
        email: email,
        condition: condition
    };

    // Add patient to the array
    patientCollection.push(patient);

    // Save patients to Local Storage
    try {
        localStorage.setItem(
            "patients",
            JSON.stringify(patientCollection)
        );

        localStorage.setItem(
            "nextPatientId",
            String(nextPatientId + 1)
        );
    } catch (error) {
        patientCollection.pop();
        message.textContent = "Unable to save patient. Please try again.";
        return;
    }

    nextPatientId++;

    // Show confirmation message
    message.textContent =
        "Patient " + firstName + " " + lastName +
        " saved successfully. Patient ID: " + patient.id;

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