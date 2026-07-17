const { faker } = require('@faker-js/faker');
const mysql = require('mysql2');
const express = require('express');
const app= express();
const path= require("path");
const methodOverride= require("method-override");

app.use(methodOverride("_method"));
app.use(express.urlencoded({extended:true}));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));

//create the connection to database
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  database: 'DELTA_APP',
  password:"anu2005mysql@",
});

//query of faker to get random data
let getRandomUser= () =>{
  return [
     faker.string.uuid(),
     faker.internet.username(),
     faker.internet.email(),
     faker.internet.password(),
  ];
};

//Inserting new data;
let q= "INSERT INTO user (id, username, email, password) VALUES ?";

let data=[];
for(let i=1;i<=100; i++){
  data.push(getRandomUser());//100 fake user data
}


//count route
app.get("/", (req,res) => {
  let q= 'Select count(*) from user';
   //to run qyery on databases
try{
  connection.query(q, (err, result) => {
    if(err) throw err;
    let count = result[0]["count(*)"];
    res.render("home.ejs",{count});
  });
}catch(err){
  console.log(err);
  res.send("some error in database")
}
});

//show route
app.get("/user", (req, res) => {
  let q='select * from user';
  try{
  connection.query(q, (err, users) => {
    if (err) throw err;
    
    res.render("showusers.ejs",{users});
  });
}catch(err){
  console.log(err);
  res.send("some error in DB")
}
});

//edit route
app.get("/user/:ID/edit", (req,res) =>{
  let {ID} = req.params;
  let q= `SELECT * FROM USER WHERE ID = '${ID}'`;
  
  try{
  connection.query(q, (err, result) => {
    if (err) throw err;
    let user= result[0];
    console.log(result);
    res.render("edit.ejs",{user});
  });
}catch(err){
  console.log(err);
  res.send("some error in DB")
}
})

//update db route
app.patch("/user/:ID", (req,res)=>{
  let {ID} = req.params;
  let { PASSWORD: formPass, USERNAME: newUsername} =req.body;
  let q= `SELECT * FROM USER WHERE ID= '${ID}'`;

   try{
  connection.query(q, (err, result) => {
    if (err) throw err;
    let user= result[0];
    if (formPass != user.PASSWORD){
      res.send("WRONG PASSWORD");
    }else{ //NESTED QUERY
      let q2= `UPDATE user SET USERNAME ='${newUsername}' where ID ='${ID}'`;
      connection.query(q2, (err,result)=>{
        if (err) throw err;
        res.redirect("/user");
      })
    }
  });
}catch(err){
  console.log(err);
  res.send("some error in DB")
}
})

//add new 
app.get("/user/add", (req, res) => {
    res.render("add.ejs");
});

//add new post route
app.post("/user", (req, res) => {
    let { ID, USERNAME, PASSWORD, EMAIL } = req.body;

    let q = ` INSERT INTO user (ID, USERNAME, PASSWORD, EMAIL) VALUES (?, ?, ?,?)`;
    try{
      connection.query(q, [ID, USERNAME, PASSWORD, EMAIL],(err,result)=>{
        if (err) throw err;
        res.redirect("/user")
      })
    } catch(err){
      res.send("some error in DB");
    }
  });
    
  app.delete("/user/:ID", (req,res)=>{
     let {ID} = req.params;
    let q= `DELETE FROM USER WHERE ID= '${ID}'`;
    try{
      connection.query(q,(err,result)=>{
        if (err) throw err;
        res.redirect("/user");
      })
    }catch(err){
      res.send("some err in DB");
    }
  });    
        
       


app.listen("8080", () => {
  console.log("server is listening to the port");
});



