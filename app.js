const state = { query: "", genre: "", sortKey: "", sortDir: 1 };

// 4.3
const showMessage = (text = "") => {
  document.getElementById("message").textContent = text;
};

const act = (fn) => {
  try {
    showMessage("");
    fn();
    refresh();
  } catch (err) {
    showMessage(err.message);
  }
};

const renderAuth = () => {
  const p = document.getElementById("auth");
  const btn = document.createElement("button");
  btn.type = "button";
  if (library.currentUser) {
    btn.id = "logout-btn";
    btn.textContent = "Выйти";
    p.replaceChildren(`Вы вошли как ${library.currentUser.name}. `, btn);
  } else {
    btn.id = "login-btn";
    btn.textContent = "Войти";
    p.replaceChildren("Гость. ", btn);
  }
};

const createRow = (book) => {
  const tr = document.createElement("tr");
  tr.className = "book";
  tr.dataset.id = book.id;
  tr.classList.toggle("unavailable", !book.available);
  tr.innerHTML = `
    <td class="title">${book.title}</td>
    <td class="author">${book.author}</td>
    <td class="year">${book.year}</td>
    <td class="genre">${book.genre}</td>
    <td class="rating">${book.rating}</td>
    <td><button class="take" type="button" ${book.available ? "" : "disabled"}>${book.available ? "Взять" : "Выдана"}</button></td>
  `;
  return tr;
};

const renderMyBooks = (userId) => {
  const ul = document.getElementById("my-list");
  if (!userId) return ul.replaceChildren();

  ul.replaceChildren(...library.getActiveLoans(userId).map(loan => {
    const book = library.books.find(b => b.id === loan.bookId);
    const li = document.createElement("li");
    li.dataset.loanId = loan.id;
    li.innerHTML = `${book.title} — взята ${loan.takenAt} <button class="return" type="button">Вернуть</button>`;
    return li;
  }));
};

// 4.5
const renderHistory = (userId) => {
  const ul = document.getElementById("history-list");
  if (!userId) return ul.replaceChildren();

  const ratings = Array.from({ length: 5 }, (_, i) => i + 1);
  ul.replaceChildren(...library.getHistory(userId).map(loan => {
    const book = library.books.find(b => b.id === loan.bookId);
    const li = document.createElement("li");
    li.dataset.loanId = loan.id;
    const stars = loan.rating ? `<span class="star">${"★".repeat(loan.rating)}</span>` : "";
    li.innerHTML = `
      ${book.title} — возвращена ${loan.returnedAt} ${stars}
      <select class="rate">
        <option value="">Оценить</option>
        ${ratings.map(n => `<option value="${n}" ${loan.rating === n ? "selected" : ""}>${n} ★</option>`).join("")}
      </select>
    `;
    return li;
  }));
};

const refresh = () => {
  document.querySelector("#books tbody").replaceChildren(...library.find(state).map(createRow));
  renderAuth();
  renderMyBooks(library.currentUser?.id);
  renderHistory(library.currentUser?.id);
};

// 4.3
document.getElementById("auth").addEventListener("click", e => {
  if (e.target.id === "login-btn") {
    document.getElementById("login").classList.toggle("hidden");
  } else if (e.target.id === "logout-btn") {
    act(() => library.logout());
  }
});

document.getElementById("login-form").addEventListener("submit", e => {
  e.preventDefault();
  const form = e.target;
  const error = document.getElementById("login-error");
  try {
    const { login, password } = Object.fromEntries(new FormData(form));
    library.login(login, password);
    error.textContent = "";
    form.reset();
    document.getElementById("login").classList.add("hidden");
    showMessage("");
    refresh();
  } catch (err) {
    error.textContent = err.message;
  }
});

document.getElementById("search-form").addEventListener("submit", e => e.preventDefault());
document.querySelector('#search-form input[name="q"]').addEventListener("input", e => {
  state.query = e.target.value;
  refresh();
});
document.querySelector('#search-form select[name="genre"]').addEventListener("change", e => {
  state.genre = e.target.value;
  refresh();
});

// 4.2
document.querySelector("#books thead").addEventListener("click", e => {
  const th = e.target.closest("th[data-sort]");
  if (!th) return;
  const key = th.dataset.sort;
  state.sortDir = state.sortKey === key ? -state.sortDir : 1;
  state.sortKey = key;
  refresh();
});

document.querySelector("#books tbody").addEventListener("click", e => {
  const btn = e.target.closest("button.take");
  if (!btn || btn.disabled) return;
  act(() => library.takeBook(Number(btn.closest("tr").dataset.id)));
});

// 4.4
document.getElementById("add-form").addEventListener("submit", e => {
  e.preventDefault();
  const form = e.target;
  const error = document.getElementById("add-error");
  try {
    const data = Object.fromEntries(new FormData(form));
    data.available = form.elements.available.checked;
    library.addBook(data);
    error.textContent = "";
    form.reset();
    refresh();
  } catch (err) {
    error.innerHTML = err.message;
  }
});

// 4.5
document.getElementById("my-list").addEventListener("click", e => {
  const btn = e.target.closest("button.return");
  if (!btn) return;
  act(() => library.returnBook(Number(btn.closest("li").dataset.loanId)));
});

document.getElementById("history-list").addEventListener("change", e => {
  if (!e.target.matches("select.rate") || !e.target.value) return;
  act(() => library.rateLoan(Number(e.target.closest("li").dataset.loanId), e.target.value));
});

refresh();
