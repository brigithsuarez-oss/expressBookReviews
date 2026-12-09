const express = require('express');
const axios = require('axios');
const books = require('./booksdb');
const {registerUser} = require('./auth_users');
const general = express.Router();
general.post('/register', (req,res) => {
  const {username,password} = req.body || {};
  if (!registerUser(username,password)) return res.status(400).json({message:'Invalid or duplicate registration'});
  res.status(201).json({message:'User registered successfully',username});
});
general.get('/', (req,res) => res.json(books));
general.get('/isbn/:isbn', (req,res) => {
  if (!Object.hasOwn(books,req.params.isbn)) return res.status(404).json({message:'Book not found'});
  res.json(books[req.params.isbn]);
});
const search = (field,value) => Object.fromEntries(Object.entries(books).filter(([,b]) => b[field].toLowerCase() === value.toLowerCase()));
general.get('/author/:author', (req,res) => res.json(search('author',req.params.author)));
general.get('/title/:title', (req,res) => res.json(search('title',req.params.title)));
general.get('/review/:isbn', (req,res) => {
  if (!Object.hasOwn(books,req.params.isbn)) return res.status(404).json({message:'Book not found'});
  res.json(books[req.params.isbn].reviews);
});
// Asynchronous Axios API client: callback, Promise, and async/await examples.
const api = axios.create({baseURL: process.env.BOOK_API_URL || 'http://127.0.0.1:5000', proxy:false});
async function getAllBooks(callback) {
  try {
    const {data} = await api.get('/');
    if (callback) callback(null,data);
    return data;
  } catch(error) {
    if (callback) return callback(error);
    throw error;
  }
}
function getBooksByISBN(isbn) {
  return api.get('/isbn/' + encodeURIComponent(isbn)).then(response => response.data);
}
async function getBooksByAuthor(author) {
  const {data} = await api.get('/author/' + encodeURIComponent(author));
  return data;
}
async function getBooksByTitle(title) {
  const {data} = await api.get('/title/' + encodeURIComponent(title));
  return data;
}
module.exports = {general,getAllBooks,getBooksByISBN,getBooksByAuthor,getBooksByTitle};
