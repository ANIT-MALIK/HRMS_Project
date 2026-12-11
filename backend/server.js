import express from 'express';
const app = express();
const port = 4000;

app.use(express.json());

app.get('/employee', (req, res) => {
  res.send('Employee management system');
});

app.post('/employee', (req, res) => {
  console.log(req.body);
  res.send('Employee added successfully!');
}); 

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});