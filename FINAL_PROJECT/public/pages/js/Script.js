// Ass part 1 start

// Final project: workers now come from MongoDB through our Express API
// (GET /api/workers) instead of being written here by hand.
// "let" because we fill this list after the data arrives.
// The bonus planner (034_Mujeeb_bonus.js) also reads this list.
let workers = [];

// Asks the server for all workers. Returns an array (empty if it failed).
async function loadWorkersFromServer() {
  try {
    const response = await fetch("/api/workers");
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Request failed");
    }
    return data.workers;
  } catch (error) {
    console.error("Could not load workers:", error);
    return [];
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const workerList = document.getElementById("worker-list");
  if (!workerList) {
    return;
  }

  const serviceSelect = document.getElementById("service");
  const areaSelect = document.getElementById("area");
  //sorting part 2 ka variable hai
  const sortSelect = document.getElementById("sort-workers");
  //filtering wala variable
  const searchForm = document.querySelector(".worker-search-box");
  const workerTableBody = document.getElementById("worker-table-body");
  const shortlistSummary = document.getElementById("shortlist-summary");
  let shortlistedWorkers = [];

  function renderWorkerCards(workersToShow) {
    workerList.textContent = "";

    if (workersToShow.length === 0) {
      const message = document.createElement("p");
      message.textContent = "No workers match this service.";
      workerList.appendChild(message);
      return;
    }

    workersToShow.forEach((worker) => {
      const card = document.createElement("article");
      card.className = "content-card worker-content-card";
      card.id = worker.id;

      //Worker_summary
      const summary = document.createElement("div");
      summary.className = "worker-summary";

      const photo = document.createElement("img");
      photo.className = "worker-photo";
      photo.dataset.src = worker.image;
      photo.alt = worker.name + ", " + worker.service;
      photo.width = 64;
      photo.height = 64;

      const workerDetails = document.createElement("div");

      const name = document.createElement("h3");
      name.textContent = worker.name;

      const service = document.createElement("p");
      service.textContent = worker.service;

      workerDetails.appendChild(name);
      workerDetails.appendChild(service);

      summary.appendChild(photo);
      summary.appendChild(workerDetails);
      card.appendChild(summary);

      //area
      const area = document.createElement("p");
      area.textContent = worker.area;
      card.appendChild(area);
      //worker_facts
      const facts = document.createElement("div");
      facts.className = "worker-facts";

      const experience = document.createElement("p");
      const experienceLabel = document.createElement("span");
      experienceLabel.textContent = "Experience";
      const experienceValue = document.createElement("strong");
      experienceValue.textContent = worker.experience + " years";
      experience.appendChild(experienceLabel);
      experience.appendChild(experienceValue);

      const languages = document.createElement("p");
      const languagesLabel = document.createElement("span");
      languagesLabel.textContent = "Languages";

      const languagesValue = document.createElement("strong");
      languagesValue.textContent = worker.languages.join(", ");

      languages.appendChild(languagesLabel);
      languages.appendChild(languagesValue);

      facts.appendChild(experience);
      facts.appendChild(languages);

      card.appendChild(facts);

      //skill label
      const skill_label = document.createElement("span");
      skill_label.className = "skill-label";
      skill_label.textContent = "Verified";

      card.appendChild(skill_label);

      //details
      const details = document.createElement("details");

      const summary_d = document.createElement("summary");
      summary_d.textContent = "Skills and services";

      const ul = document.createElement("ul");
      ul.className = "points-list";

      worker.skills.forEach((skill) => {
        const li = document.createElement("li");
        li.textContent = skill;
        ul.appendChild(li);
      });

      details.appendChild(summary_d);
      details.appendChild(ul);
      card.appendChild(details);

      //phone number
      const phone_number = document.createElement("p");
      phone_number.className = "phone-number";
      phone_number.textContent = worker.phone;
      card.appendChild(phone_number);

      let isShortlisted = false;
      shortlistedWorkers.forEach((shortlistedWorker) => {
        if (shortlistedWorker.id === worker.id) {
          isShortlisted = true;
        }
      });

      const shortlistButton = document.createElement("button");
      shortlistButton.type = "button";
      shortlistButton.className = "action-button";
      shortlistButton.dataset.workerId = worker.id;
      if (isShortlisted) {
        shortlistButton.textContent = "Remove from shortlist";
      } else {
        shortlistButton.textContent = "Add to shortlist";
      }
      card.appendChild(shortlistButton);

      workerList.appendChild(card);
    });
  }

  function renderWorkerTable(workersToShow) {
    if (workerTableBody) {
      workerTableBody.textContent = "";
      workersToShow.forEach((worker) => {
        const row = document.createElement("tr");

        const name = document.createElement("th");
        name.scope = "row";
        name.textContent = worker.name;

        const service = document.createElement("td");
        service.textContent = worker.service;

        const area = document.createElement("td");
        area.textContent = worker.area;

        row.appendChild(name);
        row.appendChild(service);
        row.appendChild(area);
        workerTableBody.appendChild(row);
      });
    }
  }

  //Part 2 of assiignment  Filter one
  function filterWorkers() {
    const selectedService = serviceSelect.value;
    const selectedArea = areaSelect.value;
    const matchingWorkers = workers.filter((worker) => {
      let matchesService = true;
      let matchesArea = true;

      if (selectedService !== "all") {
        matchesService = worker.serviceCategory === selectedService;
      }

      if (selectedArea !== "all") {
        matchesArea = worker.areaCategory === selectedArea;
      }

      return matchesService && matchesArea;
    });

    if (sortSelect.value === "name") {
      matchingWorkers.sort((workerA, workerB) => {
        if (workerA.name < workerB.name) {
          return -1;
        } else if (workerA.name > workerB.name) {
          return 1;
        } else {
          return 0;
        }
      });
    } else if (sortSelect.value === "experience-low") {
      matchingWorkers.sort((workerA, workerB) => {
        return workerA.experience - workerB.experience;
      });
    } else if (sortSelect.value === "experience-high") {
      matchingWorkers.sort((workerA, workerB) => {
        return workerB.experience - workerA.experience;
      });
    }

    renderWorkerCards(matchingWorkers);
    renderWorkerTable(matchingWorkers);
    if (window.loadVisibleImages) {
      window.loadVisibleImages();
    }
  }

  function updateShortlistSummary() {
    const shortlistCount = shortlistedWorkers.reduce((total, worker) => {
      return total + 1;
    }, 0);
    if (shortlistCount === 1) {
      shortlistSummary.textContent = "1 worker shortlisted";
    } else {
      shortlistSummary.textContent = shortlistCount + " workers shortlisted";
    }
  }

  workerList.addEventListener("click", (event) => {
    if (event.target.tagName !== "BUTTON") {
      return;
    }

    const workerId = event.target.dataset.workerId;
    if (!workerId) {
      return;
    }

    const clickedWorker = workers.find((worker) => worker.id === workerId);
    if (!clickedWorker) {
      return;
    }

    const alreadyShortlisted = shortlistedWorkers.find((worker) => {
      return worker.id === workerId;
    });

    if (alreadyShortlisted) {
      shortlistedWorkers = shortlistedWorkers.filter((worker) => {
        return worker.id !== workerId;
      });
      event.target.textContent = "Add to shortlist";
    } else {
      shortlistedWorkers.push(clickedWorker);
      event.target.textContent = "Remove from shortlist";
    }

    updateShortlistSummary();
  });

  serviceSelect.addEventListener("change", filterWorkers);
  areaSelect.addEventListener("change", filterWorkers);
  sortSelect.addEventListener("change", filterWorkers);
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    filterWorkers();
  });

  // Show a loading message, get the workers from the database, then draw them
  workerList.textContent = "Loading workers...";
  workers = await loadWorkersFromServer();
  if (workers.length === 0) {
    workerList.textContent = "Could not load workers right now. Please refresh the page.";
    return;
  }
  filterWorkers();
});
