library.currentUser = users[0];

const state = {
  query: "",
  genre: "",
  sortKey: "",
  sortDir: 1
};

function createRow(book) {
  const tr = document.createElement("tr");
  tr.className = "book";
  tr.dataset.id = book.id;
  tr.dataset.genre = book.genre;
  tr.dataset.available = String(book.available);

  const tdTitle = document.createElement("td");
  tdTitle.className = "title";
  tdTitle.textContent = book.title;

  const tdAuthor = document.createElement("td");
  tdAuthor.className = "author";
  tdAuthor.textContent = book.author;

  const tdYear = document.createElement("td");
  tdYear.className = "year";
  tdYear.textContent = book.year;

  const tdGenre = document.createElement("td");
  tdGenre.className = "genre";
  tdGenre.textContent = book.genre;

  const tdRating = document.createElement("td");
  tdRating.className = "rating";
  tdRating.textContent = book.rating;

  const tdAction = document.createElement("td");
  const btn = document.createElement("button");
  btn.className = "take";
  btn.type = "button";
  btn.disabled = !book.available;
  btn.textContent = book.available ? "Взять" : "Выдана";

  btn.addEventListener("click", () => take(book.id));

  tdAction.append(btn);
  tr.append(tdTitle, tdAuthor, tdYear, tdGenre, tdRating, tdAction);
  return tr;
}

function renderCatalog(list) {
  const tbody = document.querySelector("#books tbody");
  tbody.replaceChildren(...list.map(createRow));
}

function renderMyBooks(userId) {
  const listEl = document.getElementById("my-list");
  if (!userId) {
    listEl.replaceChildren();
    return;
  }

  const activeLoans = library.getActiveLoans(userId);
  const items = activeLoans.map(loan => {
    const book = library.books.find(b => b.id === loan.bookId);
    const li = document.createElement("li");
    li.textContent = `${book ? book.title : "Неизвестная книга"} — взята ${loan.takenAt}`;
    return li;
  });

  listEl.replaceChildren(...items);
}

function take(bookId) {
  try {
    library.takeBook(bookId);
    refresh();
    renderMyBooks(library.currentUser.id);
  } catch (e) {
    alert(e.message);
  }
}

function refresh() {
  const filteredBooks = library.find(state);
  renderCatalog(filteredBooks);
}

const searchForm = document.getElementById("search-form");
const searchInput = searchForm.querySelector('input[name="q"]');
const genreSelect = searchForm.querySelector('select[name="genre"]');

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
});

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  refresh();
});

genreSelect.addEventListener("change", () => {
  state.genre = genreSelect.value;
  refresh();
});

document.querySelectorAll("#books th[data-sort]").forEach(th => {
  th.addEventListener("click", () => {
    const key = th.dataset.sort;
    if (state.sortKey === key) {
      state.sortDir *= -1;
    } else {
      state.sortKey = key;
      state.sortDir = 1;
    }
    refresh();
  });
});

refresh();
renderMyBooks(library.currentUser?.id);
