import { useState, useEffect, useRef } from 'react';

const API = 'http://localhost:3000/todos';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

// Date ko YYYY-MM-DD (apne local time ke hisaab se) banata hai
const dateKey = (d) => new Date(d).toLocaleDateString('en-CA');
const todayKey = () => dateKey(new Date());

const prettyDate = (key) =>
  new Date(key + 'T00:00:00').toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

function dayLabel(key) {
  const yesterday = dateKey(Date.now() - 24 * 60 * 60 * 1000);
  if (key === todayKey()) return `Today · ${prettyDate(key)}`;
  if (key === yesterday) return `Yesterday · ${prettyDate(key)}`;
  return prettyDate(key);
}

const taskDate = (todo) => todo.date || dateKey(todo.createdAt);

// open = today, not done | missed = day passed, not done
// done = ticked on its day | late = ticked after its day
function taskState(todo) {
  if (todo.status === 'done') {
    const late = todo.completedAt && dateKey(todo.completedAt) > taskDate(todo);
    return late ? 'late' : 'done';
  }
  return taskDate(todo) < todayKey() ? 'missed' : 'open';
}

const notes = {
  missed: 'Missed, you can still complete it',
  late: 'Late work',
};

const FILTERS = [
  ['all', 'All'],
  ['open', 'Pending'],
  ['missed', 'Missed'],
  ['done', 'Done'],
];

const inFilter = (state, f) =>
  f === 'all' || (f === 'done' ? state === 'done' || state === 'late' : state === f);

function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayKey());
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const skipBlur = useRef(false);
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved
      ? saved === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Theme ko page par lagao aur yaad rakho
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  const loadTodos = async () => {
    try {
      const res = await fetch(API);
      setTodos(await res.json());
      setError('');
    } catch {
      setError('Could not connect to the server. Is the backend running?');
    }
  };

  useEffect(() => {
    loadTodos();
  }, []);

  const addTodo = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await fetch(API, {
      method: 'POST',
      headers: JSON_HEADERS,
      body: JSON.stringify({ title, date: date || todayKey() }),
    });
    setTitle('');
    loadTodos();
  };

  const toggleStatus = async (todo) => {
    const status = todo.status === 'done' ? 'pending' : 'done';
    await fetch(`${API}/${todo._id}`, {
      method: 'PUT',
      headers: JSON_HEADERS,
      body: JSON.stringify({ status }),
    });
    loadTodos();
  };

  const deleteTodo = async (id) => {
    await fetch(`${API}/${id}`, { method: 'DELETE' });
    loadTodos();
  };

  // ---- Edit ----
  const startEdit = (todo) => {
    skipBlur.current = false;
    setEditingId(todo._id);
    setEditText(todo.title);
  };

  const saveEdit = async (todo) => {
    const text = editText.trim();
    setEditingId(null);
    if (!text || text === todo.title) return;
    await fetch(`${API}/${todo._id}`, {
      method: 'PUT',
      headers: JSON_HEADERS,
      body: JSON.stringify({ title: text }),
    });
    loadTodos();
  };

  // ---- Filter + search ----
  const q = search.trim().toLowerCase();
  const count = (f) => todos.filter((t) => inFilter(taskState(t), f)).length;
  const visible = todos.filter(
    (t) => inFilter(taskState(t), filter) && t.title.toLowerCase().includes(q)
  );

  // Din ke hisaab se group karo
  const today = todayKey();
  const groups = {};
  visible.forEach((t) => {
    const key = taskDate(t);
    if (!groups[key]) groups[key] = [];
    groups[key].push(t);
  });
  const showEmptyToday = filter === 'all' && !q;
  if (showEmptyToday && !groups[today]) groups[today] = [];
  const days = Object.keys(groups).sort().reverse();

  // Har din ka progress poore tasks se nikalta hai (filter se nahi)
  const dayStats = {};
  todos.forEach((t) => {
    const key = taskDate(t);
    if (!dayStats[key]) dayStats[key] = { total: 0, done: 0 };
    dayStats[key].total++;
    if (t.status === 'done') dayStats[key].done++;
  });

  return (
    <div className="app">
      <div className="top">
        <div>
          <h1>My To-Do List</h1>
          <p className="sub">Your tasks, day by day</p>
        </div>
        <button
          className="theme-btn"
          onClick={() => setDark(!dark)}
          title="Toggle dark mode"
        >
          {dark ? '☀️' : '🌙'}
        </button>
      </div>

      <form onSubmit={addTodo} className="add-form">
        <input
          className="title-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a new task..."
        />
        <input
          type="date"
          value={date}
          max={today}
          onChange={(e) => setDate(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>
      <p className="hint">Tip: double-click a task (or tap ✎) to edit it.</p>

      <div className="toolbar">
        <div className="tabs">
          {FILTERS.map(([key, label]) => (
            <button
              key={key}
              className={`tab ${filter === key ? 'active' : ''}`}
              onClick={() => setFilter(key)}
            >
              {label} <span>{count(key)}</span>
            </button>
          ))}
        </div>
        <input
          className="search"
          type="search"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="legend">
        <span><i className="dot" /> Pending</span>
        <span><i className="dot done" /> Done</span>
        <span><i className="dot missed" /> Missed</span>
      </div>

      {error && <p className="error">{error}</p>}
      {days.length === 0 && !error && (
        <p className="empty">No tasks match your filter or search.</p>
      )}

      {days.map((day) => {
        const list = groups[day];
        const st = dayStats[day] || { total: 0, done: 0 };
        return (
          <section key={day} className="day">
            <h2>
              {dayLabel(day)}
              {st.total > 0 && (
                <span className="count">{st.done}/{st.total} done</span>
              )}
            </h2>
            {st.total > 0 && (
              <div className="progress">
                <div style={{ width: `${(st.done / st.total) * 100}%` }} />
              </div>
            )}
            {list.length === 0 && (
              <p className="empty">No tasks for today. Add one above!</p>
            )}
            <ul>
              {list.map((todo) => {
                const state = taskState(todo);
                const ticked = state === 'done' || state === 'late';
                return (
                  <li key={todo._id} className={`item ${state}`}>
                    <button
                      className={`check ${state}`}
                      onClick={() => toggleStatus(todo)}
                      title={ticked ? 'Mark as pending' : 'Mark as done'}
                    >
                      {ticked ? '✓' : ''}
                    </button>
                    <div className="info">
                      {editingId === todo._id ? (
                        <input
                          className="edit-input"
                          autoFocus
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          onBlur={() => {
                            if (skipBlur.current) {
                              skipBlur.current = false;
                              return;
                            }
                            saveEdit(todo);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') e.currentTarget.blur();
                            if (e.key === 'Escape') {
                              skipBlur.current = true;
                              setEditingId(null);
                            }
                          }}
                        />
                      ) : (
                        <span
                          className="title"
                          onDoubleClick={() => startEdit(todo)}
                        >
                          {todo.title}
                        </span>
                      )}
                      {notes[state] && <small>{notes[state]}</small>}
                    </div>
                    <button
                      className="edit"
                      onClick={() => startEdit(todo)}
                      title="Edit"
                    >
                      ✎
                    </button>
                    <button
                      className="del"
                      onClick={() => deleteTodo(todo._id)}
                      title="Delete"
                    >
                      ✕
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export default App;
