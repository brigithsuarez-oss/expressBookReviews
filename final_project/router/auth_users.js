const express = require('express');
const { scryptSync, randomBytes, timingSafeEqual } = require('node:crypto');
const books = require('./booksdb');
const authenticated = express.Router();
const users = [];
const isValid = username => typeof username === 'string' && /^[a-zA-Z0-9_-]{3,32}$/.test(username);
const registerUser = (username, password) => {
  if (!isValid(username) || typeof password !== 'string' || password.length < 8) return false;
  if (users.some(u => u.username === username)) return false;
  const salt = randomBytes(16).toString('hex');
  users.push({username, salt, hash: scryptSync(password, salt, 64)});
  return true;
};
const authenticatedUser = (username, password) => {
  const user = users.find(u => u.username === username);
  return !!user && typeof password === 'string' && timingSafeEqual(user.hash, scryptSync(password, user.salt, 64));
};
authenticated.post('/login', (req, res) => {
  const {username, password} = req.body || {};
  if (!authenticatedUser(username, password)) return res.status(401).json({message: 'Invalid credentials'});
  req.session.regenerate(err => {
    if (err) return res.status(500).json({message: 'Session error'});
    req.session.username = username;
    res.json({message: 'Login successful', username});
  });
});
authenticated.put('/auth/review/:isbn', (req, res) => {
  const book = books[req.params.isbn];
  if (!Object.hasOwn(books, req.params.isbn)) return res.status(404).json({message: 'Book not found'});
  const review = req.body?.review ?? req.query.review;
  if (typeof review !== 'string' || !review.trim()) return res.status(400).json({message: 'Review required'});
  Object.defineProperty(book.reviews, req.session.username, {value: review.trim(), enumerable:true, configurable:true, writable:true});
  res.json({message: 'Review added or updated successfully', reviews: book.reviews});
});
authenticated.delete('/auth/review/:isbn', (req,res) => {
  if (!Object.hasOwn(books, req.params.isbn)) return res.status(404).json({message: 'Book not found'});
  const reviews = books[req.params.isbn].reviews;
  if (!Object.hasOwn(reviews, req.session.username)) return res.status(404).json({message: 'Review not found'});
  delete reviews[req.session.username];
  res.json({message: 'Review deleted successfully', reviews});
});
module.exports = {authenticated, isValid, users, registerUser};
