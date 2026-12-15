import express from "express";
import path from "node:path";
import fs from "node:fs";

const EX = express();
const PORT = 3000;
const FILE_PATH = path.resolve("data", "dinosaurs.json");

function loadDinosaurInfo(){
    const contents = fs.readFileSync(FILE_PATH);
    return JSON.parse(contents);
}
function saveDinosaurInfo(){
    const json = JSON.stringify(students, null, 4);
    fs.writeFileSync(FILE_PATH, json, "utf-8");
}

EX.use(express.json());

EX.get("/", (req, res)=>{
    res.send("Dinosaur API");
});

EX.get("/dinosaurs", (req, res)=>{
    const {name, period} = req.query;
    let dinosaurs = loadDinosaurInfo();
    if(name){
        dinosaurs = dinosaurs.filter(d=>d.name.toLowerCase() === name.toLowerCase());
    }
    if(period){
        dinosaurs = dinosaurs.filter(d=>d.period.toLowerCase() === period.toLowerCase());
    }
});

EX.get("/dinosaurs/statistics", (req, res)=>{
    const {name, period, diet, length_m, weight_kg, can_fly} = req.query;
    let dinosaurs = loadDinosaurInfo();
    if(name){
        dinosaurs = dinosaurs.filter(d=>d.name.toLowerCase() === name.toLowerCase());
    }
    if(period){
        dinosaurs = dinosaurs.filter(d=>d.period.toLowerCase() === period.toLowerCase());
    }
    if(diet){
        dinosaurs = dinosaurs.filter(d=>d.diet.toLowerCase() === diet.toLowerCase());
    }
    if(length_m){
        dinosaurs = dinosaurs.filter(d=>d.length_m === length_m);
    }
    if(weight_kg){
        dinosaurs = dinosaurs.filter(d=>d.weight_kg === weight_kg);
    }
    if(can_fly){
        dinosaurs = dinosaurs.filter(d=>d.can_fly === can_fly);
    }
});

EX.get("/dinosaurs/:id", (req, res)=>{
    const id = Number(req.params.id);
    const dinosaurs = loadDinosaurInfo();
    const dinosaur = dinosaurs.find((s) => s.dinosaur_id == id);
    if(!dinosaur){
        return res.status(404).json({error: "Dinosaur not found. D:"})
    } 
    res.json(dinosaur)
});

EX.post("/dinosaurs", (req, res)=>{
    const {name, period, diet, length_m, weight_kg, discovery_year, can_fly} = req.body?? {};
    const dinosaurs = loadDinosaurInfo();
    const dinosaurIds = dinosaurs.map(s=>s.dinosaur_id);
    const nextId = Math.max(...dinosaurIds) + 1;
    const newDinousar = {
        dinosaur_id: nextId,
        name: name.trim(),
        period: period.trim(),
        diet: diet.trim(),
        length_m,
        weight_kg,
        discovery_year: discovery_year.trim(),
        can_fly
    }
    dinosaurs.push(newDinousar);
    saveDinosaurInfo(dinosaurs);
    res.status(201).json(newStudent);
});

EX.patch("/dinosaurs/:id", (req, res)=>{
    const id = Number(req.params.id);
    const dinosaurs = loadDinosaurInfo();
    const dinosaur = dinosaurs.find(s => s.dinosaur_id === id);
    if (!dinosaur) {
        return res.status(404).json({ error: "Dinosaur not found" });
    }
    const {name, period, diet, length_m, weight_kg, discovery_year, can_fly} = req.body ?? {};
    if (name === undefined && period === undefined && diet === undefined && length_m === undefined && weight_kg === undefined && discovery_year === undefined && can_fly === undefined) {
        return res.status(400).json({ error: "No valid fields provided" });
    }
    if (name !== undefined && (typeof name !== "string" || name.trim() === "")) {
        return res.status(400).json({ error: "Invalid Dinsour Name" });
    }
    if (period !== undefined && (typeof period !== "string" || period.trim() === "")) {
        return res.status(400).json({ error: "Invalid Period" });
    }
    if (diet !== undefined && (typeof diet !== "string" || diet.trim() === "")) {
        return res.status(400).json({ error: "Invalid Diet" });
    }
    if (length_m !== undefined && (!Number.isInteger(length_m) || length_m < 0)) {
        return res.status(400).json({ error: "Invalid Length" });
    }
    if (weight_kg !== undefined && (!Number.isInteger(weight_kg) || weight_kg < 0)) {
        return res.status(400).json({ error: "Invalid Wehight" });
    }
    if (discovery_year !== undefined && (typeof discovery_year !== "string" || discovery_year.trim() === "")) {
        return res.status(400).json({ error: "Invalid Year of Discouvery" });
    }
    if (can_fly !== undefined && (typeof can_fly !== "boolen")) {
        return res.status(400).json({ error: "Invalid can fly" });
    }
    if (name !== undefined) dinosaur.name = name.trim();
    if (period !== undefined) dinosaur.period = period.trim();
    if (diet !== undefined) dinosaur.diet = diet.trim();
    saveDinosaurInfo(dinosaurs);
    res.json(dinosaur);
})
