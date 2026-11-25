export interface Symptoms {
    record_id?: number,
    redcap_repeat_instrument?: string,
    redcap_repeat_instance?: number,
    
    fecha_sintomas?:any,
    cansancio_sintoma?: number,
    frec_cansancio?: number,
    intensidad_cansancio?: number,
    cefalea_sintoma?: number,
    frec_cefalea?: number,
    intensidad_cefalea?: number,
    mareo_sintoma?: number,
    frec_mareo?: number,
    intensidad_mareo?: number,
    nauseas_sintoma?: number, //
    frec_nauseas?: number,
    consecuencias_nauseas?: number,
    vomito_sintoma?: number,
    frec_vomito?: number,
    intensidad_vomito?: number,
    estrenimiento_sintoma?: number, //
    frec_estrenimiento?: number,
    diarrea_sintoma?: number, //
    intensidad_diarrea?: number,
    otros_sintomas?: number,
    nuevos_sintomas?: string,
    
    // Desde aquí no vamos a rellenar nada
    total_sintomas?: any,
    frec227_uuid?: any,
    frec227_startdate?: any,
    frec227_enddate?: any,
    frec227_scheduledate?: any,
    frec227_status?: any,
    frec227_supplementaldata?: any,
    frec227_serializedresult?: any,
    
    sintomas_ctcae_complete?: number
}