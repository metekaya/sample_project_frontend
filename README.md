# Sample Project — Frontend

Vanilla JS frontend for the [sample_project](../sample_project) Flask API.
No build step — open `index.html` directly in a browser or serve with any static server.

## Structure

```
index.html   Main page — all UI
style.css    Dark-theme styles
app.js       API calls via fetch(), DOM updates
```

## Usage

```bash
# Start backend first (from sample_project/)
pip install -r requirements.txt
python main.py   # listens on http://localhost:5000

# Then open frontend
open index.html         # macOS
# OR serve statically:
python3 -m http.server 8080
```

## Known Issues

- Median and Mode buttons show a "not implemented" warning (backend returns 501)
- Those badges in the UI still say "not implemented" even once backend is fixed

## API_BASE

The backend URL is hardcoded in `app.js` line 2:
```js
const API_BASE = 'http://localhost:5000';
```
Change this if your backend runs on a different host/port.
