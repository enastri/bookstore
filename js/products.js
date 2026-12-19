
const storageKey = "products";
const tableBody = document.getElementById("products_table_body");
const emptyMessage = document.getElementById("empty_message");
const productForm = document.getElementById("product_form");

const products = JSON.parse(localStorage.getItem(storageKey) || "[]");

if (!localStorage.getItem("products")) {
    loadFromJSON();
}

function loadFromJSON() {
    fetch("../data/books.json")
        .then(response => response.json())
        .then(books => {
            localStorage.setItem("products", JSON.stringify(books));
            location.reload();
        });
}

function renderProducts() {
    tableBody.innerHTML = "";
    emptyMessage.hidden = products.length !== 0;

    products.forEach(function (product, index) {
        const row = document.createElement("tr");

        addCell(row, product.title);
        addCell(row, product.genre);
        addCell(row, product.price);
        addCell(row, product.availability);

        const actionsCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";editButton.onclick = function () { editProduct(index, row); };

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.onclick = function () { deleteProduct(index); };

        actionsCell.appendChild(editButton);
        actionsCell.appendChild(deleteButton);
        row.appendChild(actionsCell);

        tableBody.appendChild(row);
    });
}

renderProducts();

productForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!productForm.checkValidity()) {
        productForm.reportValidity();
        return;
    }

    const formData = new FormData(productForm);
    products.push({
        title: formData.get("title").trim(),
        genre: formData.get("genre").trim(),
        price: Number(formData.get("price")),
        availability: formData.get("availability") === "true"
    });

    localStorage.setItem(storageKey, JSON.stringify(products));
    productForm.reset();
    renderProducts();
});

function addCell(row, value) {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.appendChild(cell);
}

function deleteProduct(index) {
    if (confirm("Να διαγραφεί αυτό το προϊόν;")) {
        products.splice(index, 1);
        localStorage.setItem(storageKey, JSON.stringify(products));
        location.reload();
    }
}

function editProduct(index, row) {
    const product = products[index];
    const fields = ["title", "genre", "price", "availability"];
    const inputs = [];

    row.innerHTML = "";
    
    fields.forEach(function (field) {
        const cell = document.createElement("td");
        const input = document.createElement("input");
        input.value = product[field];
        cell.appendChild(input);
        row.appendChild(cell);
        inputs.push(input);
    });

    const actionsCell = document.createElement("td");

    const saveButton = document.createElement("button");
    saveButton.textContent = "Save";
    saveButton.onclick = function () {
        fields.forEach(function (field, i) {
            product[field] = inputs[i].value;
        });
        localStorage.setItem(storageKey, JSON.stringify(products));
        location.reload();
    };

    const cancelButton = document.createElement("button");
    cancelButton.textContent = "Cancel";
    cancelButton.onclick = function () { location.reload(); };

    actionsCell.appendChild(saveButton);
    actionsCell.appendChild(cancelButton);
    row.appendChild(actionsCell);
}

function productSearch() {
    input = document.getElementById("product_search");
    table = document.getElementById("products_table");
    var filter = input.value.toUpperCase();
    var tr = table.getElementsByTagName("tr");

    var searchCriterionSelect = document.getElementById("search_criterion");
    var criterion = searchCriterionSelect.value;
    var column;
    
    switch (criterion) {
        case "title":
            column = 0;
            break;
        case "genre":
            column = 1;
            break;
        case "price":
            column = 2;
            break;
        case "availability":
            column = 3;
            break;
    }

    for (i = 0; i < tr.length; i++) {
        td = tr[i].getElementsByTagName("td")[column];
        if (td) {
            var txtValue = td.textContent || td.innerText;
            if (txtValue.toUpperCase().indexOf(filter) > -1) {
                tr[i].style.display = "";
            } else {
                tr[i].style.display = "none";
            }
        }
    }
}

function sortTable(n) {
  var table, rows, switching, i, x, y, shouldSwitch, dir, switchcount = 0;
  table = document.getElementById("products_table");
  switching = true;
  
  dir = "asc"; //sorting direction, "asc"ending or "desc"ending

  /* Make a loop that will continue until
  no switching has been done: */
  while (switching) {
    switching = false;
    rows = table.rows;
    /* Loop through all table rows (except the
    first, which contains table headers): */
    for (i = 1; i < (rows.length - 1); i++) {
      // Start by saying there should be no switching:
      shouldSwitch = false;
      /* Get the two elements you want to compare,
      one from current row and one from the next: */
      x = rows[i].getElementsByTagName("TD")[n];
      y = rows[i + 1].getElementsByTagName("TD")[n];
      
      if (dir == "asc") {
        if (x.innerHTML.toLowerCase() > y.innerHTML.toLowerCase()) {
          shouldSwitch = true;
          break;
        }
      } else if (dir == "desc") {
        if (x.innerHTML.toLowerCase() < y.innerHTML.toLowerCase()) {
          shouldSwitch = true;
          break;
        }
      }
    }
    if (shouldSwitch) {
      rows[i].parentNode.insertBefore(rows[i + 1], rows[i]);
      switching = true;
      switchcount ++;
    } else {
      /* If no switching has been done AND the direction is "asc",
      set the direction to "desc" and run the while loop again. */
      if (switchcount == 0 && dir == "asc") {
        dir = "desc";
        switching = true;
      }
    }
  }
}