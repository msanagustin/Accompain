export interface Treatment {
    record_id?: number;
    redcap_repeat_instrument?: string;
    redcap_repeat_instance?: number;
    
    fecha_tratamiento?: any;
    tratamiento?: string;
    // regiones_tratamiento: any;
    // indicaciones_tratamiento: string;
    // indicaciones_med: string;

    tratamiento_complete?: number;
}
