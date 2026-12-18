import express from "express";
import path from "node:path";
import fs from "node:fs";
import { validateDinosaurUpdate } from "./middleware/dinosaurValidation.js";
import { validateDinosaur } from "./middleware/dinosaurValidation.js";
import { skip } from "node:test";
// import validateDinosaur from "./middleware/dinosaurValidation"

const EX = express();
const PORT = 3000;
const FILE_PATH = path.resolve("data", "dinosaurs.json");

function loadDinosaurInfo(){
    const contents = fs.readFileSync(FILE_PATH);
    return JSON.parse(contents);
}
function saveDinosaurInfo(dinosaurs){
    const json = JSON.stringify(dinosaurs, null, 4);
    fs.writeFileSync(FILE_PATH, json, "utf-8");
}

EX.use(express.json());

EX.get("/", (req, res)=>{
    res.status(200).send("Dinosaur API");
});

EX.get("/dinosaurs", (req, res)=>{
    const {name, period, diet, can_fly, min_length, max_length} = req.query;
    let dinosaurs = loadDinosaurInfo();
    if(name){
        dinosaurs = (dinosaurs.filter(d=>d.name.toLowerCase().includes(name.toLowerCase())));
    }
    if(period){
        dinosaurs = dinosaurs.filter(d=>d.period.toLowerCase() === period.toLowerCase());
    }
    if(diet){
        dinosaurs = dinosaurs.filter(d=>d.diet.toLowerCase() === diet.toLowerCase());
    }
    if(max_length){
        dinosaurs = dinosaurs.filter(d=>d.length_m <= max_length);
    }
    if(min_length){
        dinosaurs = dinosaurs.filter(d=>d.length_m >= min_length);
    }
    if(can_fly){
        let ba = can_fly
        if (ba === "false") {
            ba = 0;
        }if (ba === "true") {
            ba = 1;
        }
        dinosaurs = dinosaurs.filter(d=>d.can_fly === Boolean(ba));
    }
    if (
        typeof name === "string" ||
        typeof period === "string" || 
        typeof diet === "string" || 
        typeof max_length === "number" || 
        max_length > 0 || 
        typeof min_length === "number" || 
        min_length > 0 || 
        can_fly === "ture" || 
        can_fly === "false"||
        name === undefined ||
        period === undefined || 
        diet === undefined|| 
        max_length === undefined || 
        min_length === undefined || 
        can_fly === undefined

    ) {
        res.status(200).json(dinosaurs);
    }else{
        res.status(400).json({ error: "Invalid dinosaur information" });
    }
    });

EX.get("/dinosaurs/statistics", (req, res)=>{
    let dinosaurs = loadDinosaurInfo();
    let pd = [0, 0, 0]
    let dt = [0, 0, 0]
    let cf = 0
    let odw = 0
    let odwn = ""
    let odl = 0
    let odln = ""
    for (let index = 0; index < dinosaurs.length; index++) {
        const p = dinosaurs[index].period;
        const d = dinosaurs[index].diet;
        const f = dinosaurs[index].can_fly;
        const n = dinosaurs[index].name;
        const w = dinosaurs[index].weight_kg;
        const l = dinosaurs[index].length_m;
        let ndw = w
        let ndl = l
        if (p === "Triassic"){
            pd[0] +=1
        }if (p === "Jurassic"){
            pd[1] += 1
        }if (p === "Cretaceous"){
            pd[2] +=1
        }if (d === "Carnivore"){
            dt[0] += 1
        }if (d === "Herbivore"){
            dt[1] += 1
        }if (d === "Omnivore"){
            dt[2] += 1
        }if (f === true){
           cf += 1
        }if (ndw > odw) {
            odw = w
            odwn = n
        }if (ndl > odl) {
            odl = l
            odln = n
        }
    }
    res.status(200).json({
        "total_dinosaurs": dinosaurs.length,
        "period_counts" : {"Triassic": pd[0], "Jurassic": pd[1], "Cretaceous": pd[2]},
        "diet_counts" : {"Carnivore": dt[0], "Herbivore": dt[1], "Omnivore": dt[2]},
        "flying_dinosaurs": cf,
        "heaviest_dinosaur" : odwn,
        "longest_dinosaur" : odln
    });
});

EX.get("/dinosaurs/:id", validateDinosaur, (req, res)=>{
    const id = Number(req.params.id);
    const dinosaurs = loadDinosaurInfo();
    const dinosaur = dinosaurs.find((s) => s.dinosaur_id == id);
    if(!dinosaur){
        return res.status(404).json({error: "Dinosaur entry not found."})
    } 
    res.status(200).json(dinosaur);
});

EX.post("/dinosaurs", validateDinosaurUpdate, (req, res)=>{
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
        discovery_year,
        can_fly
    }
    dinosaurs.push(newDinousar);
    saveDinosaurInfo(dinosaurs);
    res.status(201).json(newDinousar);
});

EX.patch("/dinosaurs/:id", validateDinosaur, (req, res)=>{
    const id = Number(req.params.id);
    const dinosaurs = loadDinosaurInfo();
    const dinosaur = dinosaurs.find(s => s.dinosaur_id === id);
    if (!dinosaur) {
        return res.status(404).json({ error: "Dinosaur entry not found." });
    }
    const {name, period, diet, length_m, weight_kg, discovery_year, can_fly} = req.body ?? {};
    if (name === undefined && period === undefined && diet === undefined && length_m === undefined && weight_kg === undefined && discovery_year === undefined && can_fly === undefined) {
        return res.status(400).json({ error: "No valid fields provided." });
    }
    if (name !== undefined && (typeof name !== "string" || name.trim() === "")) {
        return res.status(400).json({ error: "Invalid entry Dinsour Name" });
    }
    if (period !== undefined && (typeof period !== "string" || period.trim() === "")) {
        return res.status(400).json({ error: "Invalid entry Period" });
    }
    if (diet !== undefined && (typeof diet !== "string" || diet.trim() === "")) {
        return res.status(400).json({ error: "Invalid entry Diet" });
    }
    if (length_m !== undefined && (!Number.isInteger(length_m) || length_m < 0)) {
        return res.status(400).json({ error: "Invalid entry Length" });
    }
    if (weight_kg !== undefined && (!Number.isInteger(weight_kg) || weight_kg < 0)) {
        return res.status(400).json({ error: "Invalid entry Wehight" });
    }
    if (discovery_year !== undefined && (!Number.isInteger(discovery_year) || discovery_year < 0)) {
        return res.status(400).json({ error: "Invalid entry Year of Discouvery" });
    }
    if (can_fly !== undefined && (typeof can_fly !== "boolen")) {
        return res.status(400).json({ error: "Invalid enty can fly" });
    }
    if (name !== undefined) dinosaur.name = name.trim();
    if (period !== undefined) dinosaur.period = period.trim();
    if (diet !== undefined) dinosaur.diet = diet.trim();
    if (length_m !== undefined) dinosaur.length_m = length_m;
    if (weight_kg !== undefined) dinosaur.weight_kg = weight_kg;
    if (discovery_year !== undefined) dinosaur.discovery_year = discovery_year;
    if (can_fly !== undefined) dinosaur.can_fly = can_fly;
    saveDinosaurInfo(dinosaurs);
    res.status(200).json(dinosaur);
})

EX.delete("/dinosaurs/:id", validateDinosaur, (req, res)=>{
    const id = Number(req.params.id);
    const dinosaurs = loadDinosaurInfo();
    const index = dinosaurs.findIndex(d=> d.dinosaur_id === id);
    if(index === -1){
        return res.status(404).json({error: "Dinosaur entry not found"});
    }
    const deletedDinosaur = dinosaurs.splice(index, 1)[0];
    saveDinosaurInfo(dinosaurs);
    res.status(200).json({
        message: "Dinosaur entrty deleted successfully",
        dinosaur: deletedDinosaur,
    });
});

EX.listen(PORT, ()=>{
    console.log(`Server running at http://localhost:${PORT}`);
});
