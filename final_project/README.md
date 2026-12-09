# Express Book Reviews
IBM Node.js and Express final project: a REST API to list and search books, register and authenticate users, and manage their own reviews.

## Run
```bash
npm ci
npm start
# In another terminal, on a fresh server:
bash test-api.sh
```
The server listens on port 5000 by default. The original course catalog uses numeric ISBN identifiers (1–10). Users, sessions and reviews are held in memory for this educational example, not production use.

## Endpoints
- GET /, /isbn/:isbn, /author/:author, /title/:title, /review/:isbn
- POST /register and /customer/login (JSON username and password)
- PUT /customer/auth/review/:isbn (JSON review)
- DELETE /customer/auth/review/:isbn

Login sets a session cookie. Only authenticated users can modify or delete their own reviews. See router/general.js for Axios callbacks, promises and async/await examples. Evidence contains real terminal results; the test account and password are disposable.
