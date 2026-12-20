document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("repair-planner-form");
  const serviceSelect = document.getElementById("repair-service");
  const areaSelect = document.getElementById("repair-area");
  const issueInput = document.getElementById("repair-issue");
  const result = document.getElementById("repair-result");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const selectedService = serviceSelect.value;
    const selectedArea = areaSelect.value;
    const issue = issueInput.value.trim();

    if (selectedService === "" || selectedArea === "" || issue === "") {
      result.textContent =
        "Choose a service and area, then describe the repair.";
      return;
    }

    const matchingWorker = workers.find(function (worker) {
      return (
        worker.serviceCategory === selectedService &&
        worker.areaCategory === selectedArea
      );
    });

    if (matchingWorker === undefined) {
      result.textContent = "Sorry, no worker matches that service and area.";
      return;
    }

    result.textContent =
      "Call " +
      matchingWorker.name +
      " at " +
      matchingWorker.phone +
      " about: " +
      issue;
  });
});
