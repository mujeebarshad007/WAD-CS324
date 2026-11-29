//Prevneting the form submission
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("worker-form");
  const nameInput = document.getElementById("full-name");
  const nameError = document.getElementById("name-error");

  const emailInput = document.getElementById("email");
  const emailError = document.getElementById("email-error");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const phoneInput = document.getElementById("phone");
  const phoneError = document.getElementById("phone-error");
  const phonePattern = /^03[0-9]{9}$/;

  const experienceInput = document.getElementById("experience");
  const experienceError = document.getElementById("experience-error");

  const serviceInput = document.getElementById("service");
  const serviceError = document.getElementById("service-error");

  const availabilityFieldset = document.getElementById("availability-fieldset");
  const availabilityError = document.getElementById("availability-error");

  //FUCNTIONS
  //Validate name Function

  function ValidateName() {
    if (nameInput.value.trim() === "") {
      nameError.textContent = "Please enter your full name";
      nameInput.classList.add("invalid");
      nameInput.classList.remove("valid");
      return false;
    } else {
      nameError.textContent = "";
      nameInput.classList.remove("invalid");
      nameInput.classList.add("valid");
      return true;
    }
  }

  //Verify Email

  function VerifyEmail() {
    const emailValue = emailInput.value.trim();

    if (emailValue === "") {
      emailError.textContent = "Please enter your email address";
      emailInput.classList.add("invalid");
      emailInput.classList.remove("valid");
      return false;
    } else if (!emailPattern.test(emailValue)) {
      emailError.textContent = "Please enter a valid email address";
      emailInput.classList.add("invalid");
      emailInput.classList.remove("valid");
      return false;
    } else {
      emailError.textContent = "";
      emailInput.classList.remove("invalid");
      emailInput.classList.add("valid");
      return true;
    }
  }

  //Verify Number

  function VerifyNumber() {
    const phoneValue = phoneInput.value.trim();

    if (phoneValue === "") {
      phoneError.textContent = "Please enter your phone Number";
      phoneInput.classList.remove("valid");
      phoneInput.classList.add("invalid");
      return false;
    } else if (!phonePattern.test(phoneValue)) {
      phoneError.textContent = "Please enter a valid phone Number";
      phoneInput.classList.add("invalid");
      phoneInput.classList.remove("valid");
      return false;
    } else {
      phoneError.textContent = "";
      phoneInput.classList.remove("invalid");
      phoneInput.classList.add("valid");
      return true;
    }
  }

  //VerifyExperience
  function VerifyExperience() {
    const experienceText = experienceInput.value.trim();

    if (experienceText === "") {
      experienceError.textContent = "Please enter your years of experience";
      experienceInput.classList.add("invalid");
      experienceInput.classList.remove("valid");
      return false;
    }

    const experienceValue = Number(experienceText);

    if (experienceValue < 0 || experienceValue > 60) {
      experienceError.textContent = "Experience must be between 0 and 60 years";
      experienceInput.classList.add("invalid");
      experienceInput.classList.remove("valid");
      return false;
    } else {
      experienceError.textContent = "";
      experienceInput.classList.remove("invalid");
      experienceInput.classList.add("valid");
      return true;
    }
  }

  //VerifyService
  function VerifyService() {
    if (serviceInput.value === "") {
      serviceError.textContent = "Please choose a service";
      serviceInput.classList.add("invalid");
      serviceInput.classList.remove("valid");
      return false;
    } else {
      serviceError.textContent = "";
      serviceInput.classList.remove("invalid");
      serviceInput.classList.add("valid");
      return true;
    }
  }

  //VerifyAvailablity

  function VerifyAvailability() {
    const selectedAvailability = form.querySelector(
      'input[name="availability"]:checked',
    );
    if (selectedAvailability === null) {
      availabilityError.textContent = "Please select yes or no";
      availabilityFieldset.classList.add("invalid");
      return false;
    } else {
      availabilityError.textContent = "";
      availabilityFieldset.classList.remove("invalid");
      return true;
    }
  }

  //Focus blur stuff

  nameInput.addEventListener("focus", () => {
    nameError.textContent = "";
  });
  nameInput.addEventListener("blur", ValidateName);

  emailInput.addEventListener("focus", () => {
    emailError.textContent = "";
  });
  emailInput.addEventListener("blur", VerifyEmail);

  phoneInput.addEventListener("focus", () => {
    phoneError.textContent = "";
  });
  phoneInput.addEventListener("blur", VerifyNumber);

  experienceInput.addEventListener("focus", () => {
    experienceError.textContent = "";
  });
  experienceInput.addEventListener("blur", VerifyExperience);
  experienceInput.addEventListener("change", VerifyExperience);

  serviceInput.addEventListener("focus", () => {
    serviceError.textContent = "";
  });

  serviceInput.addEventListener("blur", VerifyService);
  serviceInput.addEventListener("change", VerifyService);

  availabilityFieldset.addEventListener("change", VerifyAvailability);

  //Handling Submission

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const nameIsValid = ValidateName();
    const emailIsValid = VerifyEmail();
    const phoneIsValid = VerifyNumber();
    const experienceIsValid = VerifyExperience();
    const serviceIsValid = VerifyService();
    const availabilityIsValid = VerifyAvailability();

    if (
      nameIsValid &&
      emailIsValid &&
      phoneIsValid &&
      experienceIsValid &&
      serviceIsValid &&
      availabilityIsValid
    ) {
      alert("All Fields Are valid! You are good to go brooo!!!");
    } else {
      alert("Please enter valid fields and correct them");
    }
  });
});
