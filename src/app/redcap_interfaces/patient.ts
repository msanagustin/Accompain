export interface Patient {
    record_id?: number;
    redcap_repeat_instrument?: string;
    redcap_repeat_instance?: number;    
    
    nhc?: number;
    nombre?: string;
    apellidos?: string;
    sexo?: string;
    nacimiento?: any;
    email?: string;
    telefono?: number;
    tipo_primario?: number;
//lo ponemos string porque se selecciona en redcap
// lo de tipo primario lo cambio yo


    
    paciente_complete?: number;
}
