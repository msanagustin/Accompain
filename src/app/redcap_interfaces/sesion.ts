export interface Sesion  { 
    record_id?: number, 
    redcap_repeat_instrument?: string,
    redcap_repeat_instance?: number,

    registro_accion: number,
    fecha_inicio_sesion: string,
    fecha_cerrar_sesion: string,
    seguimiento_inicio_de_sesin_complete: number
}
