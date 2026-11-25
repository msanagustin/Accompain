export interface Medication  {
    record_id?: number,
    redcap_repeat_instrument?: string,
    redcap_repeat_instance?: number,
    
    fecha_med?: any,
    paracetamol500?: number,
    paracetamol650?: number,
    paracetamol1?: number,
    nolotil575?: number,
    ibuprofeno400?: number,
    ibuprofeno600?: number,
    fentanilo100?: number,
    fentanilo200?: number,
    fentanilo400?: number,
    fentanilo800?: number,
    unidades_otro?: number,
    nombre_otro?: string,
    
    medicamentos_complete?: number
}

