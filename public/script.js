const API_URL = "http://localhost:3000/Tasks";

document.addEventListener("DOMContentLoaded", () => {
    loadTasks();
});

document.getElementById("task-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const Title = document.getElementById("Title").value.trim();
    const Description = document.getElementById("Description").value.trim();

    if (!Title || !Description) {
        alert("Please fill in all Task details.");
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ Title, Description })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || result.error || 'Unknown error');
            return;
        }

        alert(result.message);
        e.target.reset();
        loadTasks();
    } catch {
        alert("A network error occurred.");
    }
});

async function loadTasks() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            const errorData = await response.json();
            alert(errorData.message || errorData.error || 'Unknown error');
            return;
        }

        const Tasks = await response.json();

        const tbody = document.getElementById("task_table_body");
        tbody.innerHTML = "";

        if (Tasks.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5">No Tasks found.</td></tr>';
            return;
        }

        Tasks.forEach(Task => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${Task.ID}</td>
                <td><input type="text" value="${Task.Title}" data-original="${Task.Title}"/></td>
                <td><input type="text" value="${Task.Description}" data-original="${Task.Description}"/></td>
                <td>
                    <button class="update" onclick="updateTask(${Task.ID}, this)">Update</button>
                    <button class="delete" onclick="deleteTask(${Task.ID})">Delete</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    } catch {
        alert("Error loading students.");
    }
}

async function updateTask(id, btn) {
    const row = btn.closest("tr");

    const Title_input = row.children[1].children[0];
    const Description_input = row.children[2].children[0];

    const Title = Title_input.value.trim();
    const Description = Description_input.value.trim();

    if (Title === Title_input.dataset.original &&
        Description === Description_input.dataset.original) {
        alert("No changes detected.");
        return;
    }
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ Title, Description })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || result.error || 'Unknown error');
            return;
        }

        alert(result.message);
        loadTasks();
    } catch {
        alert("Update error.");
    }
}

async function deleteTask(id) {
    if (!confirm(`Delete Task ${id}?`)) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || result.error);
            return;
        }

        alert(result.message);
        loadTasks();
    } catch {
        alert("Delete error.");
    }
}