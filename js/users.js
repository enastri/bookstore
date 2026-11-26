const storageKey = "bookstoreUsers";
const tableBody = document.getElementById("users_table_body");
const emptyMessage = document.getElementById("empty_message");

const users = JSON.parse(localStorage.getItem(storageKey) || "[]");

if (users.length === 0) {
    emptyMessage.hidden = false;
} else {
    users.forEach(function (user) {
        const row = document.createElement("tr");

        addCell(row, user.email);
        addCell(row, user.firstName);
        addCell(row, user.lastName);
        addCell(row, user.role);

        tableBody.appendChild(row);
    });
}

function addCell(row, value) {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.appendChild(cell);
}

function userSearch() {
    input = document.getElementById("user_search");
    table = document.getElementById("users_table");
    var filter = input.value.toUpperCase();
    var tr = table.getElementsByTagName("tr");

    var searchCriterionSelect = document.getElementById("search_criterion");
    var criterion = searchCriterionSelect.value;
    var column;
    
    switch (criterion) {
        case "fname":
            column = 1;
            break;
        case "lname":
            column = 2;
            break;
        case "email":
            column = 0;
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
  table = document.getElementById("users_table");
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