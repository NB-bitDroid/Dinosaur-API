export

function validateDinosaurUpdate(req, res, next){
    const {name, period, diet, length_m, weight_kg, discovery_year, can_fly} = req.body ?? {};
    if (
        typeof name !== "string" || 
        name.trim() === "" ||
        typeof period !== "string" || 
        period.trim() === "" ||
        typeof diet !== "string" || 
        diet.trim() === "" ||
        typeof length_m !== "integer" || 
        length_m <= 0 ||
        typeof weight_kg !== "integer" || 
        weight_kg <= 0 ||
        typeof discovery_year !== "integer" || 
        discovery_year <= 0 || 
        typeof can_fly !== "boolen" || 
        can_fly === "" 
    ) {
        return res.status(400).json({ error: "Invalid dinosaur information" });
    }
    next();
} 
export
function validateDinosaur(req, res, next){
    const id = Number(req.params.id);
    if(!Number.isInteger(id) || id < 1){
        return res.status(400).json({error: "Invalid Dinosaur entry" });
    }
    next();
}