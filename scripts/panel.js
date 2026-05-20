const tableContainer = document.getElementById("table-container");
let tableRows = tableContainer.querySelectorAll(".table-row");

function rowEvent(row) {
  const col1 = row.querySelector("*:nth-child(1)");
  const col2 = row.querySelector("*:nth-child(2)");
  const col2Input = col2.querySelector("input");
  const removeButton = col2.querySelector(".table-remove-button");

  col1.addEventListener("keydown", (event) => {
    if (event.key === "Backspace" && col1.value === "" && col2Input.value === "") {
      event.preventDefault(); // stop form submission or other default
      const previousRow = row.previousElementSibling;
      if (previousRow) {
        previousRow.querySelector("div").querySelector("input").focus();
        previousRow.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      row.remove();
    }
  });

  col2.addEventListener("keydown", (event) => {
    if (event.key === "Backspace" && col2Input.value === "") {
      event.preventDefault(); // stop form submission or other default
      col1.focus();
    }
  });

  col2.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault(); // stop form submission or other default
      // your handler:

      const newRow = document.createElement("div");
      newRow.classList.add("table-row");
      newRow.innerHTML = `
          <input
          class="notepad transition-colors"
          placeholder="write word"
          spellcheck="false"
          required
          />
          <div>
          <input
          class="notepad transition-colors"
          placeholder="write hint"
          spellcheck="false"
          required
          />
          <i class="fa-solid fa-xmark table-remove-button"></i>
          </div>
          `;
      rowEvent(newRow);
      newRow.querySelector("input:nth-child(1)").focus();

      tableContainer.appendChild(newRow);
      newRow.scrollIntoView({ behavior: "smooth", block: "center" });
      newRow.querySelector("input:nth-child(1)").focus();
    }
  });

  removeButton.addEventListener("click", () => {
    console.log("clear");

    tableRows = tableContainer.querySelectorAll(".table-row");
    if (tableRows.length == 1) {
      col1.value = "";
      col2Input.value = "";
    } else {
      row.remove();
      console.log("row aclear");
    }
  });
}

tableRows.forEach((row) => {
  rowEvent(row);
});
